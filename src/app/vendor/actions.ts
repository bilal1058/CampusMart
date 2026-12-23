"use server";

import { db } from "@/lib/db";
import { requireRole } from "@/lib/auth";
import { orderStatusSchema } from "@/lib/validations";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

export async function createVendorProductAction(formData: FormData) {
  const session = await requireRole(["VENDOR", "ADMIN"]);
  const vendor = await db.vendor.findUnique({ where: { ownerId: session.userId } });
  if (!vendor) redirect("/vendor/dashboard");

  const title = String(formData.get("title") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim() || null;
  const priceRs = Number(formData.get("priceRs") ?? 0);
  const stock = Math.max(0, Math.floor(Number(formData.get("stock") ?? 0)));
  const categoryId = String(formData.get("categoryId") ?? "").trim() || null;
  const status = String(formData.get("status") ?? "DRAFT") === "PUBLISHED" ? "PUBLISHED" : "DRAFT";
  const imageUrl = String(formData.get("imageUrl") ?? "").trim();

  if (title.length < 2 || !Number.isFinite(priceRs) || priceRs < 0) {
    redirect("/vendor/products/new?error=invalid");
  }

  const product = await db.product.create({
    data: {
      title,
      description,
      priceCents: Math.round(priceRs * 100),
      stock,
      status,
      categoryId,
      vendorId: vendor.id,
      ...(imageUrl
        ? { images: { create: { url: imageUrl, position: 0 } } }
        : {}),
    },
  });

  revalidatePath("/vendor/products");
  revalidatePath("/vendor/dashboard");
  revalidatePath("/products");
  revalidatePath(`/products/${product.id}`);
  redirect("/vendor/products");
}

export async function updateVendorProductAction(id: string, formData: FormData) {
  const session = await requireRole(["VENDOR", "ADMIN"]);
  const vendor = await db.vendor.findUnique({ where: { ownerId: session.userId } });
  if (!vendor) redirect("/vendor/dashboard");

  const existing = await db.product.findUnique({ where: { id } });
  if (!existing || (session.role !== "ADMIN" && existing.vendorId !== vendor.id)) {
    redirect("/vendor/products");
  }

  const title = String(formData.get("title") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim() || null;
  const priceRs = Number(formData.get("priceRs") ?? 0);
  const stock = Math.max(0, Math.floor(Number(formData.get("stock") ?? 0)));
  const categoryId = String(formData.get("categoryId") ?? "").trim() || null;
  const status = String(formData.get("status") ?? "DRAFT") === "PUBLISHED" ? "PUBLISHED" : "DRAFT";
  const imageUrl = String(formData.get("imageUrl") ?? "").trim();

  if (title.length < 2 || !Number.isFinite(priceRs) || priceRs < 0) {
    redirect(`/vendor/products/${id}/edit?error=invalid`);
  }

  await db.product.update({
    where: { id },
    data: {
      title,
      description,
      priceCents: Math.round(priceRs * 100),
      stock,
      status,
      categoryId,
    },
  });

  if (imageUrl) {
    const firstImg = await db.productImage.findFirst({
      where: { productId: id },
      orderBy: { position: "asc" },
    });
    if (firstImg) {
      await db.productImage.update({ where: { id: firstImg.id }, data: { url: imageUrl } });
    } else {
      await db.productImage.create({ data: { productId: id, url: imageUrl, position: 0 } });
    }
  }

  revalidatePath("/vendor/products");
  revalidatePath(`/products/${id}`);
  revalidatePath("/products");
  redirect("/vendor/products");
}

export async function deleteVendorProductAction(id: string) {
  const session = await requireRole(["VENDOR", "ADMIN"]);
  const vendor = await db.vendor.findUnique({ where: { ownerId: session.userId } });
  if (!vendor && session.role !== "ADMIN") return;

  const existing = await db.product.findUnique({ where: { id } });
  if (!existing) return;
  if (session.role !== "ADMIN" && existing.vendorId !== vendor?.id) return;

  const orderRefs = await db.orderItem.count({ where: { productId: id } });
  if (orderRefs > 0) {
    // Archive as DRAFT instead of violating FK on historical orders
    await db.product.update({ where: { id }, data: { status: "DRAFT", stock: 0 } });
  } else {
    await db.product.delete({ where: { id } });
  }

  revalidatePath("/vendor/products");
  revalidatePath("/vendor/dashboard");
  revalidatePath("/products");
}

export async function updateVendorOrderStatusAction(formData: FormData) {
  const session = await requireRole(["VENDOR", "ADMIN"]);
  const vendor = await db.vendor.findUnique({ where: { ownerId: session.userId } });

  const orderId = String(formData.get("orderId") ?? "");
  const parsed = orderStatusSchema.safeParse({ status: formData.get("status") });
  if (!parsed.success || !orderId) return;

  const order = await db.order.findUnique({ where: { id: orderId } });
  if (!order) return;
  if (session.role !== "ADMIN" && order.vendorId !== vendor?.id) return;

  await db.order.update({
    where: { id: orderId },
    data: { status: parsed.data.status },
  });

  revalidatePath("/vendor/orders");
  revalidatePath("/vendor/dashboard");
  revalidatePath("/account/orders");
  revalidatePath(`/account/orders/${orderId}`);
}
