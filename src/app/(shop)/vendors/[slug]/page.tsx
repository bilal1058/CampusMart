import { db } from "@/lib/db";
import { notFound } from "next/navigation";

export const revalidate = 60; // ISR

export default async function VendorStorePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const vendor = await db.vendor.findUnique({
    where: { slug },
    include: {
      products: { where: { status: "PUBLISHED" }, take: 20, include: { images: { take: 1 } } },
    },
  });

  if (!vendor || vendor.status !== "APPROVED") {
    notFound();
  }

  return (
    <section className="py-8 px-4">
      <div className="max-w-7xl mx-auto">
        <div className="flex items-start gap-6 mb-8">
          <div className="flex-shrink-0">
            <div className="w-24 h-24 bg-campus rounded-full flex items-center justify-center text-white text-2xl font-bold">
              {vendor.name.charAt(0)}
            </div>
          </div>
          <div>
            <h1 className="text-3xl font-bold">{vendor.name}</h1>
            <p className="text-muted-foreground">{vendor.description || "Student vendor on CampusMart"}</p>
          </div>
        </div>
        <h2 className="text-xl font-bold mb-4">Products</h2>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {vendor.products.map((p) => (
            <a
              key={p.id}
              href={`/products/${p.id}`}
              className="block"
            >
              <div className="rounded-xl border border-border p-4 flex flex-col h-full">
                <div className="aspect-square bg-muted rounded-lg mb-3 flex items-center justify-center overflow-hidden">
                  {p.images.length > 0 ? (
                    <img src={p.images[0].url} alt={p.title} className="h-full w-full object-cover" />
                  ) : (
                    <span className="text-muted-foreground text-xs">No image</span>
                  )}
                </div>
                <h3 className="font-semibold line-clamp-1">{p.title}</h3>
                <p className="text-campus font-bold mt-1">Rs. {(p.priceCents / 100).toFixed(2)}</p>
              </div>
            </a>
          ))}
          {vendor.products.length === 0 && <p className="text-muted-foreground mt-8">No products listed yet.</p>}
        </div>
      </div>
    </section>
  );
}
