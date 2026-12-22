"use server";

import { db } from "@/lib/db";
import { requireRole } from "@/lib/auth";
import { revalidateTag, revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

export async function reserveProductAction(productId: string) {
  const session = await requireRole(["BUYER", "VENDOR", "ADMIN"]);

  // Atomic conditional update: only decrement if stock > 0.
  // SQLite uses '?' placeholders (not Postgres '$1'); 'now()' is not a
  // SQLite function, so updated_at is left to Prisma's @updatedAt handling.
  const result = await db.$executeRawUnsafe(
    "UPDATE products SET stock = stock - 1 WHERE id = ? AND stock > 0",
    productId
  );

  if ((result as number) === 0) {
    return { error: "Out of stock - this item is no longer available." };
  }

  const product = await db.product.findUnique({ where: { id: productId } });
  const order = await db.order.create({
    data: {
      buyerId: session.userId,
      vendorId: product?.vendorId || "",
      status: "RESERVED",
      totalCents: product?.priceCents || 0,
      items: {
        create: { productId, quantity: 1, unitPriceCents: product?.priceCents || 0 },
      },
    },
  });

  revalidateTag("products");
  revalidatePath(`/products/${productId}`);

  return { orderId: order.id };
}

export async function createOrderFromWishlist() {
  return { error: "Not implemented" };
}
