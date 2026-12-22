import { PrismaClient } from "@prisma/client";
const db = new PrismaClient();
async function main() {
  console.log("users        :", await db.user.count());
  console.log("vendors      :", await db.vendor.count());
  console.log("categories   :", await db.category.count());
  console.log("products     :", await db.product.count());
  console.log("productImages:", await db.productImage.count());
  console.log("orders       :", await db.order.count());
  console.log("orderItems   :", await db.orderItem.count());
  console.log("reviews      :", await db.review.count());
  console.log("wishlistItems:", await db.wishlistItem.count());
  await db.$disconnect();
}
main();
