"use server";

import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { reviewSchema } from "@/lib/validations";
import { revalidatePath } from "next/cache";

export async function reserveProductAction(productId: string) {
  const session = await getSession();
  if (!session) {
    return { requireAuth: true, error: "Please log in to reserve this product." };
  }

  const product = await db.product.findUnique({ where: { id: productId } });
  if (!product || product.status !== "PUBLISHED") {
    return { error: "Product not found or no longer available." };
  }

  const result = await db.$executeRawUnsafe(
    "UPDATE products SET stock = stock - 1 WHERE id = ? AND stock > 0",
    productId
  );

  if (Number(result) === 0) {
    return { error: "Out of stock — this item is no longer available." };
  }

  const order = await db.order.create({
    data: {
      buyerId: session.userId,
      vendorId: product.vendorId,
      status: "RESERVED",
      totalCents: product.priceCents,
      items: {
        create: {
          productId,
          quantity: 1,
          unitPriceCents: product.priceCents,
        },
      },
    },
  });

  revalidatePath(`/products/${productId}`);
  revalidatePath("/products");
  revalidatePath("/account/orders");
  revalidatePath("/vendor/dashboard");
  revalidatePath("/vendor/orders");

  return { orderId: order.id, newStock: Math.max(product.stock - 1, 0) };
}

export async function toggleWishlistAction(productId: string) {
  const session = await getSession();
  if (!session) {
    return { requireAuth: true, error: "Please log in to save items to your wishlist." };
  }

  const existing = await db.wishlistItem.findUnique({
    where: { userId_productId: { userId: session.userId, productId } },
  });

  let wishlisted: boolean;
  if (existing) {
    await db.wishlistItem.delete({
      where: { userId_productId: { userId: session.userId, productId } },
    });
    wishlisted = false;
  } else {
    const product = await db.product.findUnique({ where: { id: productId }, select: { id: true } });
    if (!product) return { error: "Product not found." };
    await db.wishlistItem.create({
      data: { userId: session.userId, productId },
    });
    wishlisted = true;
  }

  revalidatePath(`/products/${productId}`);
  revalidatePath("/account/wishlist");
  revalidatePath("/", "layout");

  return { wishlisted };
}

export async function submitReviewAction(
  productId: string,
  rating: number,
  body: string
) {
  const session = await getSession();
  if (!session) {
    return { requireAuth: true, error: "Please log in to leave a review." };
  }

  const parsed = reviewSchema.safeParse({ rating, body: body.trim() });
  if (!parsed.success) {
    const fieldErr = Object.values(parsed.error.flatten().fieldErrors).flat()[0];
    return { error: fieldErr || "Invalid review." };
  }

  const product = await db.product.findUnique({ where: { id: productId }, select: { id: true } });
  if (!product) return { error: "Product not found." };

  await db.review.upsert({
    where: { reviews_product_user_unique: { productId, userId: session.userId } },
    update: { rating: parsed.data.rating, body: parsed.data.body },
    create: {
      productId,
      userId: session.userId,
      rating: parsed.data.rating,
      body: parsed.data.body,
    },
  });

  revalidatePath(`/products/${productId}`);
  return { ok: true };
}
