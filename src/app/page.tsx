import Link from "next/link";
import { db } from "@/lib/db";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import { ProductCard } from "@/components/product-card";
import { capitalize } from "@/lib/format";
import {
  ArrowRight,
  BookOpen,
  Cpu,
  Shirt,
  PenTool,
  Coffee,
  Lamp,
  Dumbbell,
  ShoppingBag,
  ShieldCheck,
  Zap,
  Users,
  Search,
  Store,
} from "lucide-react";

export const dynamic = "force-dynamic";

const CATEGORY_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  books: BookOpen,
  electronics: Cpu,
  clothing: Shirt,
  stationery: PenTool,
  food: Coffee,
  furniture: Lamp,
  sports: Dumbbell,
  accessories: ShoppingBag,
};

const HERO_IMAGES = [
  { src: "/images/products/headphones.jpg", alt: "Wireless Headphones" },
  { src: "/images/products/hoodie.jpg", alt: "Campus Hoodie" },
  { src: "/images/products/calculus-textbook.jpg", alt: "Textbooks" },
  { src: "/images/products/water-bottle.jpg", alt: "Insulated Bottle" },
];

export default async function HomePage() {
  const [productCount, vendorCount, orderCount, categories, candidateProducts, vendors] =
    await Promise.all([
      db.product.count({ where: { status: "PUBLISHED" } }),
      db.vendor.count({ where: { status: "APPROVED" } }),
      db.order.count(),
      db.category.findMany({
        where: { parentId: null },
        include: {
          _count: { select: { products: { where: { status: "PUBLISHED" } } } },
        },
        orderBy: { name: "asc" },
      }),
      db.product.findMany({
        where: { status: "PUBLISHED", stock: { gt: 0 } },
        include: {
          vendor: { select: { name: true } },
          category: { select: { name: true } },
          images: { take: 1, orderBy: { position: "asc" } },
        },
        orderBy: { createdAt: "desc" },
        take: 60,
      }),
      db.vendor.findMany({
        where: { status: "APPROVED" },
        include: { _count: { select: { products: { where: { status: "PUBLISHED" } } } } },
        take: 4,
      }),
    ]);

  // Pick 8 diverse featured products (one per image/type first)
  const seenImages = new Set<string>();
  const featured: typeof candidateProducts = [];
  for (const p of candidateProducts) {
    const img = p.images[0]?.url || p.title;
    if (!seenImages.has(img)) {
      seenImages.add(img);
      featured.push(p);
    }
    if (featured.length === 8) break;
  }
  if (featured.length < 8) {
    for (const p of candidateProducts) {
      if (!featured.find((f) => f.id === p.id)) featured.push(p);
      if (featured.length === 8) break;
    }
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />

      <main className="flex-1">
        {/* Hero */}
        <section className="relative overflow-hidden bg-gradient-to-br from-campus via-[#0c596b] to-[#083540] text-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
              <div className="lg:col-span-7 space-y-6">
                <span className="inline-flex items-center gap-2 rounded-full bg-white/10 backdrop-blur px-3.5 py-1 text-xs font-medium text-teal-100 border border-white/15">
                  <Zap className="h-3.5 w-3.5 text-amber-300" />
                  Trusted student marketplace on campus
                </span>

                <h1 className="text-4xl sm:text-5xl font-bold tracking-tight leading-tight">
                  Everything you need for campus life, all in one place.
                </h1>

                <p className="text-base sm:text-lg text-teal-100/90 max-w-xl leading-relaxed">
                  Discover textbooks, tech gadgets, hoodies, stationery, and study snacks from
                  student societies and verified campus vendors. Reserve online, pick up on campus.
                </p>

                {/* Hero search bar */}
                <form
                  action="/products"
                  method="get"
                  className="flex flex-col sm:flex-row gap-2.5 max-w-xl pt-1"
                >
                  <div className="relative flex-1">
                    <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      name="q"
                      type="search"
                      placeholder="Search Calculus textbook, hoodie, headphones..."
                      className="w-full rounded-xl bg-white pl-10 pr-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 shadow-lg focus:outline-none focus:ring-2 focus:ring-amber-300"
                    />
                  </div>
                  <button
                    type="submit"
                    className="rounded-xl bg-amber-400 px-6 py-3 text-sm font-semibold text-slate-900 shadow-lg hover:bg-amber-300 transition-colors shrink-0"
                  >
                    Search
                  </button>
                </form>

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <Link
                    href="/products"
                    className="inline-flex items-center gap-2 rounded-xl bg-white text-campus px-5 py-2.5 text-sm font-semibold hover:bg-teal-50 transition-colors"
                  >
                    Browse Catalogue
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                  <Link
                    href="/vendors"
                    className="inline-flex items-center gap-2 rounded-xl border border-white/30 bg-white/10 px-5 py-2.5 text-sm font-semibold text-white hover:bg-white/20 transition-colors"
                  >
                    <Store className="h-4 w-4" />
                    Explore Vendors
                  </Link>
                </div>

                {/* Live Stats */}
                <div className="grid grid-cols-3 gap-4 max-w-md pt-4 border-t border-white/15">
                  <div>
                    <p className="text-2xl font-bold">{productCount.toLocaleString("en-US")}</p>
                    <p className="text-xs text-teal-100/80">Products listed</p>
                  </div>
                  <div>
                    <p className="text-2xl font-bold">{vendorCount}</p>
                    <p className="text-xs text-teal-100/80">Verified vendors</p>
                  </div>
                  <div>
                    <p className="text-2xl font-bold">{orderCount.toLocaleString("en-US")}</p>
                    <p className="text-xs text-teal-100/80">Orders placed</p>
                  </div>
                </div>
              </div>

              {/* Hero visual product collage */}
              <div className="lg:col-span-5 hidden sm:grid grid-cols-2 gap-4">
                {HERO_IMAGES.map((img, i) => (
                  <Link
                    key={img.src}
                    href="/products"
                    className={`group relative overflow-hidden rounded-2xl border border-white/20 bg-white/10 shadow-xl aspect-square ${
                      i % 2 === 1 ? "translate-y-4" : ""
                    }`}
                  >
                    <img
                      src={img.src}
                      alt={img.alt}
                      className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/60 to-transparent p-3">
                      <span className="text-xs font-medium text-white">{img.alt}</span>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Categories */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
          <div className="flex items-end justify-between mb-7">
            <div>
              <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">Browse by category</h2>
              <p className="text-sm text-muted-foreground mt-1">
                Find exactly what you need for your semester
              </p>
            </div>
            <Link
              href="/categories"
              className="hidden sm:inline-flex items-center gap-1 text-sm font-semibold text-campus hover:underline"
            >
              View all <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
            {categories.map((cat) => {
              const Icon = CATEGORY_ICONS[cat.slug] || ShoppingBag;
              return (
                <Link
                  key={cat.id}
                  href={`/categories/${cat.path}`}
                  className="group flex flex-col items-center text-center rounded-2xl border border-slate-200 bg-white p-4 hover:border-campus/50 hover:shadow-md transition-all"
                >
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-campus/10 text-campus group-hover:bg-campus group-hover:text-white transition-colors mb-2.5">
                    <Icon className="h-5 w-5" />
                  </div>
                  <span className="text-sm font-semibold text-slate-800 group-hover:text-campus transition-colors">
                    {capitalize(cat.name)}
                  </span>
                  <span className="text-[11px] text-slate-500 mt-0.5">
                    {cat._count.products} items
                  </span>
                </Link>
              );
            })}
          </div>
        </section>

        {/* Featured Products */}
        <section className="bg-slate-50/80 border-y border-slate-200/70">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
            <div className="flex items-end justify-between mb-7">
              <div>
                <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">Featured picks</h2>
                <p className="text-sm text-muted-foreground mt-1">
                  Handpicked essentials across campus shops
                </p>
              </div>
              <Link
                href="/products"
                className="inline-flex items-center gap-1 text-sm font-semibold text-campus hover:underline"
              >
                See all <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {featured.map((p) => (
                <ProductCard
                  key={p.id}
                  product={{
                    id: p.id,
                    title: p.title,
                    priceCents: p.priceCents,
                    stock: p.stock,
                    vendorName: p.vendor.name,
                    categoryName: p.category?.name,
                    imageUrl: p.images[0]?.url,
                  }}
                />
              ))}
            </div>
          </div>
        </section>

        {/* Top Vendors */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
          <div className="flex items-end justify-between mb-7">
            <div>
              <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">
                Top student vendors
              </h2>
              <p className="text-sm text-muted-foreground mt-1">
                Support fellow students running shops on campus
              </p>
            </div>
            <Link
              href="/vendors"
              className="inline-flex items-center gap-1 text-sm font-semibold text-campus hover:underline"
            >
              All vendors <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {vendors.map((v) => (
              <Link
                key={v.id}
                href={`/vendors/${v.slug}`}
                className="group rounded-2xl border border-slate-200 bg-white p-5 hover:border-campus/40 hover:shadow-md transition-all flex items-center gap-4"
              >
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-campus text-white font-bold text-lg shadow-sm group-hover:scale-105 transition-transform">
                  {v.name.charAt(0).toUpperCase()}
                </div>
                <div className="min-w-0">
                  <h3 className="font-semibold text-slate-900 truncate group-hover:text-campus transition-colors">
                    {v.name}
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {v._count.products} published items
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* Trust strip */}
        <section className="bg-white border-t border-slate-200/80">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="flex items-start gap-4">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
                  <ShieldCheck className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="font-semibold text-slate-900">Verified campus sellers</h3>
                  <p className="text-sm text-muted-foreground mt-1">
                    Every vendor is reviewed by admins before listing products on CampusMart.
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-4">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-sky-50 text-sky-700">
                  <Zap className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="font-semibold text-slate-900">Instant stock reservation</h3>
                  <p className="text-sm text-muted-foreground mt-1">
                    Reserve items with one click — atomic stock updates prevent double-booking.
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-4">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-700">
                  <Users className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="font-semibold text-slate-900">Built for students</h3>
                  <p className="text-sm text-muted-foreground mt-1">
                    Save favorites to your wishlist, read student reviews, and pick up between classes.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
