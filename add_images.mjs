import { PrismaClient } from "@prisma/client";
const db = new PrismaClient();

const TITLE_IMAGE_MAP = [
  { match: "calculus textbook", url: "/images/products/calculus-textbook.jpg" },
  { match: "wireless mouse",    url: "/images/products/wireless-mouse.jpg" },
  { match: "notebook set",      url: "/images/products/notebook-set.jpg" },
  { match: "desk lamp",         url: "/images/products/desk-lamp.jpg" },
  { match: "hoodie",            url: "/images/products/hoodie.jpg" },
  { match: "cap",               url: "/images/products/cap.jpg" },
  { match: "snack pack",        url: "/images/products/snack-pack.jpg" },
  { match: "water bottle",      url: "/images/products/water-bottle.jpg" },
  { match: "laptop stand",      url: "/images/products/laptop-stand.jpg" },
  { match: "headphones",        url: "/images/products/headphones.jpg" },
];

async function main() {
  await db.$connect();
  const products = await db.product.findMany({
    select: { id: true, title: true },
    orderBy: { createdAt: "asc" },
  });

  await db.productImage.deleteMany();

  const productImages = products.map((p, idx) => {
    const lower = p.title.toLowerCase();
    const match = TITLE_IMAGE_MAP.find((m) => lower.includes(m.match));
    return {
      id: `img_${String(idx).padStart(7, "0")}`,
      productId: p.id,
      url: match ? match.url : TITLE_IMAGE_MAP[idx % TITLE_IMAGE_MAP.length].url,
      position: 0,
    };
  });

  await db.productImage.createMany({ data: productImages });
  console.log(`Updated ${productImages.length} matching local product images for ${products.length} products.`);
  await db.$disconnect();
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await db.$disconnect();
  });
