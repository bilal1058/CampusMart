import { db } from "@/lib/db";

export const revalidate = 60; // ISR

export default async function VendorsPage() {
  const vendors = await db.vendor.findMany({
    where: { status: "APPROVED" },
    include: { _count: { select: { products: true } } },
    take: 40,
  });

  return (
    <section className="py-8 px-4">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-3xl font-bold mb-6">Vendors</h1>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {vendors.map((v) => (
            <a
              key={v.id}
              href={`/vendors/${v.slug}`}
              className="block"
            >
              <div className="rounded-xl border border-border p-6 flex flex-col h-full hover:border-campus transition-colors">
                <h3 className="text-xl font-bold mb-2">{v.name}</h3>
                <p className="text-muted-foreground text-sm flex-1">{v.description || "Campus vendor"}</p>
                <p className="text-xs text-muted-foreground mt-auto">{v._count.products} products</p>
              </div>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
