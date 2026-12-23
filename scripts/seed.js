/**
 * Seed script for CampusMart.
 * Generates vendors, users, categories, products, orders, order items, reviews and wishlist items.
 */
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const db = new PrismaClient();

const CATEGORIES = [
  "books", "electronics", "clothing", "stationery", "food", "furniture", "sports", "accessories",
];
const SUBCATEGORIES = {
  books: ["engineering", "medical", "literature", "computing"],
  electronics: ["phones", "laptops", "headphones", "chargers"],
  clothing: ["tshirts", "hoodies", "jeans", "caps"],
  stationery: ["notebooks", "pens", "binders"],
  food: ["snacks", "beverages", "baked"],
  furniture: ["chairs", "desks", "shelves"],
  sports: ["balls", "rackets", "mats"],
  accessories: ["bags", "watches", "belts"],
};
const FIRST = ["Ali", "Sara", "Ahmed", "Fatima", "Usman", "Ayesha", "Bilal", "Zara", "Hamza", "Hina"];
const LAST = ["Khan", "Malik", "Raza", "Syed", "Butt", "Sheikh", "Awan", "Mirza", "Qureshi", "Chaudhry"];

function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
function slugify(s) { return s.toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, ""); }

// Real product photos from Unsplash (next.config.ts already allows images.unsplash.com).
const REAL_IMAGE_URLS = [
  "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400&q=80&fit=crop",
  "https://images.unsplash.com/photo-1517841905240-472988babdf9?w=400&q=80&fit=crop",
  "https://images.unsplash.com/photo-1523381210434-271e8be1f52b?w=400&q=80&fit=crop",
  "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400&q=80&fit=crop",
  "https://images.unsplash.com/photo-1516483638261-f4dbaf036963?w=400&q=80&fit=crop",
  "https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?w=400&q=80&fit=crop",
  "https://images.unsplash.com/photo-1503023345310-bd7c1de61c7d?w=400&q=80&fit=crop",
  "https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=400&q=80&fit=crop",
  "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=400&q=80&fit=crop",
  "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=400&q=80&fit=crop",
  "https://images.unsplash.com/photo-1515378791036-0648a3ef77b2?w=400&q=80&fit=crop",
  "https://images.unsplash.com/photo-1519389950473-47ba0277781c?w=400&q=80&fit=crop",
  "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=400&q=80&fit=crop",
  "https://images.unsplash.com/photo-1529626455594-4ff0802cfb7e?w=400&q=80&fit=crop",
];

async function main() {
  await db.$connect();

  // ---- 1. Categories (top-level + children) ----
  const categoryMap = new Map();
  for (const cat of CATEGORIES) {
    const parent = await db.category.create({ data: { slug: cat, name: cat, path: cat } });
    categoryMap.set(cat, parent);
    for (const sub of (SUBCATEGORIES[cat] || [])) {
      const child = await db.category.create({
        data: { slug: sub, name: sub, path: `${cat}/${sub}`, parentId: parent.id },
      });
      categoryMap.set(`${cat}/${sub}`, child);
    }
  }

  // ---- 2. Users: 1 admin + 50 vendors + 449 buyers = 500 ----
  const adminPassword = await bcrypt.hash("admin123", 10);
  const admin = await db.user.create({
    data: { email: "admin@campusmart.edu", name: "Admin User", passwordHash: adminPassword, role: "ADMIN" },
  });

  const vendors = [];
  for (let i = 0; i < 50; i++) {
    const email = `vendor${i + 1}@campusmart.edu`;
    const passwordHash = await bcrypt.hash("vendor123", 10);
    const name = `${pick(FIRST)} ${pick(LAST)}`;
    const user = await db.user.create({ data: { email, name, passwordHash, role: "VENDOR" } });
    const status = i < 5 ? "PENDING" : (i < 45 ? "APPROVED" : "SUSPENDED");
    const vendor = await db.vendor.create({
      data: { ownerId: user.id, slug: `vendor-${i + 1}`, name: `${name}'s Shop`, description: "Student-run campus shop.", status },
    });
    vendors.push(vendor);
  }

  for (let i = 0; i < 449; i++) {
    const email = `buyer${i + 1}@campusmart.edu`;
    const passwordHash = await bcrypt.hash("buyer123", 10);
    const name = `${pick(FIRST)} ${pick(LAST)}`;
    await db.user.create({ data: { email, name, passwordHash, role: "BUYER" } });
  }

  // ---- 3. Products: 2000 across approved vendors ----
  const approvedVendors = vendors.filter((v) => v.status === "APPROVED");
  const productTitles = ["Calculus Textbook", "Wireless Mouse", "Notebook Set", "Desk Lamp", "Hoodie", "Cap", "Snack Pack", "Water Bottle", "Laptop Stand", "Headphones"];
  for (let i = 0; i < 2000; i++) {
    const vendor = pick(approvedVendors);
    const cat = pick(CATEGORIES);
    const priceCents = Math.floor(Math.random() * 5000) + 200; // Rs. 2 - 52
    const stock = Math.floor(Math.random() * 20);
    const status = Math.random() > 0.15 ? "PUBLISHED" : "DRAFT";
    await db.product.create({
      data: {
        title: `${pick(productTitles)} #${i + 1}`,
        description: "A quality student-listed product on CampusMart.",
        priceCents,
        stock,
        status,
        vendorId: vendor.id,
        categoryId: categoryMap.get(cat)?.id,
      },
    });
  }

  // ---- 4. Orders: 5000 + order items ----
  console.log("Seeding 5000 orders with items...");
  const buyers = await db.user.findMany({ where: { role: "BUYER" }, select: { id: true } });
  const vendorsWithProducts = await db.vendor.findMany({
    where: { status: "APPROVED" },
    include: { products: { where: { status: "PUBLISHED", stock: { gt: 0 } } } },
  });
  const statuses = ["RESERVED", "CONFIRMED", "COMPLETED", "CANCELLED"];

  const orderPlans = [];
  let oiCounter = 0;
  for (let i = 0; i < 5000; i++) {
    const buyer = pick(buyers);
    const vendor = pick(vendorsWithProducts);
    const products = vendor.products;
    if (products.length === 0) continue;
    const itemCount = Math.min(Math.floor(Math.random() * 3) + 1, products.length);
    const shuffled = [...products].sort(() => 0.5 - Math.random()).slice(0, itemCount);
    let totalCents = 0;
    const items = shuffled.map((p) => {
      const qty = Math.floor(Math.random() * 3) + 1;
      totalCents += p.priceCents * qty;
      oiCounter++;
      return { id: `oi_${String(oiCounter).padStart(7, "0")}`, productId: p.id, quantity: qty, unitPriceCents: p.priceCents };
    });
    orderPlans.push({
      id: `ord_${String(i).padStart(6, "0")}`,
      buyerId: buyer.id,
      vendorId: vendor.id,
      status: pick(statuses),
      totalCents,
      items,
    });
  }

  const BATCH = 500;
  for (let i = 0; i < orderPlans.length; i += BATCH) {
    const batch = orderPlans.slice(i, i + BATCH);
    await db.order.createMany({
      data: batch.map(({ id, buyerId, vendorId, status, totalCents }) => ({ id, buyerId, vendorId, status, totalCents })),
    });
    const flatItems = batch.flatMap(({ id, items }) => items.map((it) => ({ ...it, orderId: id })));
    await db.orderItem.createMany({ data: flatItems });
    if ((i + BATCH) % 1000 === 0 || i + BATCH >= orderPlans.length) {
      console.log(`  orders seeded: ${Math.min(i + BATCH, orderPlans.length)} / ${orderPlans.length}`);
    }
  }

  // ---- 5. Reviews (~2000), unique (productId, userId) ----
  console.log("Seeding reviews...");
  const products = await db.product.findMany({ where: { status: "PUBLISHED" }, select: { id: true } });
  const allBuyers = await db.user.findMany({ where: { role: "BUYER" }, select: { id: true } });
  const reviewSeen = new Set();
  const reviews = [];
  while (reviews.length < 2000) {
    const p = pick(products);
    const u = pick(allBuyers);
    const key = `${p.id}|${u.id}`;
    if (reviewSeen.has(key)) continue;
    reviewSeen.add(key);
    reviews.push({
      id: `rvw_${String(reviews.length).padStart(7, "0")}`,
      productId: p.id,
      userId: u.id,
      rating: Math.floor(Math.random() * 5) + 1,
      body: "Great product, would recommend to fellow students.",
    });
  }
  await db.review.createMany({ data: reviews });

  // ---- 6. Wishlist items (~1500), unique (userId, productId) ----
  console.log("Seeding wishlist items...");
  const wishSeen = new Set();
  const wishlist = [];
  while (wishlist.length < 1500) {
    const u = pick(allBuyers);
    const p = pick(products);
    const key = `${u.id}|${p.id}`;
    if (wishSeen.has(key)) continue;
    wishSeen.add(key);
    wishlist.push({ userId: u.id, productId: p.id });
  }
  await db.wishlistItem.createMany({ data: wishlist });

  // ---- 7. Product images: one real photo per product (Unsplash) ----
  console.log("Seeding product images...");
  await db.productImage.deleteMany();
  const allProducts = await db.product.findMany({ select: { id: true, title: true } });
  const titleImgMap = [
    ["calculus textbook", "/images/products/calculus-textbook.jpg"],
    ["wireless mouse", "/images/products/wireless-mouse.jpg"],
    ["notebook set", "/images/products/notebook-set.jpg"],
    ["desk lamp", "/images/products/desk-lamp.jpg"],
    ["hoodie", "/images/products/hoodie.jpg"],
    ["cap", "/images/products/cap.jpg"],
    ["snack pack", "/images/products/snack-pack.jpg"],
    ["water bottle", "/images/products/water-bottle.jpg"],
    ["laptop stand", "/images/products/laptop-stand.jpg"],
    ["headphones", "/images/products/headphones.jpg"],
  ];
  const productImages = allProducts.map((p, idx) => {
    const lower = p.title.toLowerCase();
    const match = titleImgMap.find(([key]) => lower.includes(key));
    return {
      id: `img_${String(idx).padStart(7, "0")}`,
      productId: p.id,
      url: match ? match[1] : "/images/products/notebook-set.jpg",
      position: 0,
    };
  });
  await db.productImage.createMany({ data: productImages });

  const orderItemsTotal = orderPlans.reduce((sum, p) => sum + p.items.length, 0);

  console.log(`Seed complete: users, vendors, categories, products, ${orderPlans.length} orders, ${orderItemsTotal} order items, ${reviews.length} reviews, ${wishlist.length} wishlist items, ${productImages.length} product images.`);
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(async () => { await db.$disconnect(); });
