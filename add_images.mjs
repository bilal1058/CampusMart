import { PrismaClient } from "@prisma/client";
const db = new PrismaClient();
async function main() {
  const allProducts = await db.product.findMany({ select: { id: true } });
  const productImages = allProducts.map((p, idx) => ({
    id: `img_${String(idx).padStart(7, "0")}`,
    productId: p.id,
    url: `https://via.placeholder.com/400x400.png?text=Product+${idx + 1}`,
    position: 0,
  }));
  await db.productImage.createMany({ data: productImages });
  console.log("Added", productImages.length, "product images.");
  await db.$disconnect();
}
main();
