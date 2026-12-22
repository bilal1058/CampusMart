import { PrismaClient } from "@prisma/client";
const db = new PrismaClient();
try {
  const count = await db.user.count();
  console.log("USER COUNT:", count);
  const vendors = await db.vendor.count();
  console.log("VENDOR COUNT:", vendors);
  const products = await db.product.count();
  console.log("PRODUCT COUNT:", products);
} catch (e) {
  console.error("CONNECTION FAILED:", e.message);
  process.exit(1);
} finally {
  await db.$disconnect();
}
