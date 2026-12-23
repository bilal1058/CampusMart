import Link from "next/link";
import { db } from "@/lib/db";
import { notFound } from "next/navigation";
import { ProductCard } from "@/components/product-card";
import { ChevronRight, ShieldCheck } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function VendorStorePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const vendor = await db.vendor.findUnique({
    where: { slug },
    include: {
      products: {
        where: { status: "PUBLISHED" },
        take: 40,
        include: {
          category: { select: { name: true } },
          images: { take: 1, orderBy: { position: "asc" } },
        },
        orderBy: { createdAt: "desc" },
      },
    },
  });

  if (!vendor || vendor.status !== "APPROVED") {
    notFound();
  }

  return (
    <section className="space-y-8">
      <nav className="flex items-center gap-1.5 text-sm text-muted-foreground">
        <Link href="/vendors" className="hover:text-campus">Vendors</Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <span className="font-medium text-slate-900">{vendor.name}</span>
      </nav>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm flex flex-col sm:flex-row items-start sm:items-center gap-6">
        <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl bg-campus text-white text-3xl font-bold shadow-sm">
          {vendor.name.charAt(0).toUpperCase()}
        </div>
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-3xl font-bold text-slate-900">{vendor.name}</h1>
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-xs font-medium text-emerald-700">
              <ShieldCheck className="h-3.5 w-3.5" /> Verified vendor
            </span>
          </div>
          <p className="text-sm text-muted-foreground">
            {vendor.description || "Student vendor on CampusMart"}
          </p>
          <p className="text-xs font-medium text-slate-500">
            {vendor.products.length} published products
          </p>
        </div>
      </div>

      <div>
        <h2 className="text-xl font-bold text-slate-900 mb-5">Products</h2>
        {vendor.products.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
            {vendor.products.map((p) => (
              <ProductCard
                key={p.id}
                product={{
                  id: p.id,
                  title: p.title,
                  priceCents: p.priceCents,
                  stock: p.stock,
                  vendorName: vendor.name,
                  categoryName: p.category?.name,
                  imageUrl: p.images[0]?.url,
                }}
              />
            ))}
          </div>
        ) : (
          <p className="text-muted-foreground">No products listed yet.</p>
        )}
      </div>
    </section>
  );
}
