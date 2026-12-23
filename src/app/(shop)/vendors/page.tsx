import Link from "next/link";
import { db } from "@/lib/db";
import { Store, Package } from "lucide-react";

export const dynamic = "force-dynamic";
export const metadata = { title: "Vendors" };

export default async function VendorsPage() {
  const vendors = await db.vendor.findMany({
    where: { status: "APPROVED" },
    include: { _count: { select: { products: { where: { status: "PUBLISHED" } } } } },
    orderBy: { name: "asc" },
    take: 50,
  });

  return (
    <section className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-slate-900">Campus Vendors</h1>
        <p className="text-sm text-muted-foreground mt-1">
          {vendors.length} verified student shops on CampusMart
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {vendors.map((v) => (
          <Link
            key={v.id}
            href={`/vendors/${v.slug}`}
            className="group rounded-2xl border border-slate-200 bg-white p-5 flex flex-col h-full shadow-sm hover:border-campus/40 hover:shadow-md transition-all"
          >
            <div className="flex items-center gap-3 mb-3">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-campus text-white font-bold text-lg shadow-sm group-hover:scale-105 transition-transform">
                {v.name.charAt(0).toUpperCase()}
              </div>
              <div className="min-w-0">
                <h2 className="font-semibold text-slate-900 truncate group-hover:text-campus transition-colors">
                  {v.name}
                </h2>
                <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-700">
                  <Store className="h-3 w-3" /> Verified
                </span>
              </div>
            </div>
            <p className="text-sm text-muted-foreground flex-1 line-clamp-2">
              {v.description || "Student-run campus shop."}
            </p>
            <div className="mt-4 pt-3 border-t border-slate-100 flex items-center gap-1.5 text-xs font-medium text-slate-600">
              <Package className="h-3.5 w-3.5 text-campus" />
              {v._count.products} published items
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
