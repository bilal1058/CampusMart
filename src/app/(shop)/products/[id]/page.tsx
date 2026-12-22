import Link from "next/link";
import { db } from "@/lib/db";
import { notFound } from "next/navigation";

export const revalidate = 60; // ISR: revalidate every 60 seconds

export default async function ProductDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const product = await db.product.findUnique({
    where: { id },
    include: {
      vendor: true,
      category: true,
      images: { orderBy: { position: "asc" } },
      reviews: { include: { user: true }, orderBy: { createdAt: "desc" }, take: 6 },
    },
  });

  if (!product || product.status !== "PUBLISHED") {
    notFound();
  }

  return (
    <section className="py-8 px-4">
      <div className="max-w-7xl mx-auto">
        <nav className="text-sm text-muted-foreground mb-6">
          <Link href="/products">Catalogue</Link>
          <span className="text-muted-foreground mx-1">/</span>
          <span>{product.title}</span>
        </nav>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-7 space-y-6">
            <div className="relative rounded-xl border border-border overflow-hidden aspect-square bg-muted">
              {product.images.length > 0 ? (
                <img
                  src={product.images[0].url}
                  alt={product.title}
                  className="h-full w-full object-cover"
                  loading="eager"
                  width={600}
                  height={600}
                />
              ) : (
                <div className="h-full w-full flex items-center justify-center text-muted-foreground">
                  No image
                </div>
              )}
            </div>
          </div>
          <div className="lg:col-span-5 space-y-6">
            <div>
              <h1 className="text-3xl font-bold">{product.title}</h1>
              <p className="text-muted-foreground">by {product.vendor.name}</p>
              <p className="text-muted-foreground text-sm">{product.category?.name || "Uncategorized"}</p>
            </div>
            <div className="bg-card p-6 rounded-xl border border-border">
              <p className="text-2xl font-bold text-campus">Rs. {(product.priceCents / 100).toFixed(2)}</p>
              <p className="text-muted-foreground text-sm mb-4">
                {product.stock > 0 ? `${product.stock} in stock` : "Out of stock"}
              </p>
              <div className="flex gap-3">
                <button className="flex-1 bg-campus text-white px-6 py-3 rounded-lg font-medium disabled:opacity-50" disabled={product.stock <= 0}>
                  Reserve
                </button>
                <button className="px-6 py-3 rounded-lg border border-border hover:bg-muted font-medium">
                  Wishlist
                </button>
              </div>
            </div>
            {product.description && (
              <div className="prose text-muted-foreground max-w-none">{product.description}</div>
            )}
          </div>
        </div>
        <div className="mt-12">
          <h2 className="text-xl font-bold mb-4">Customer reviews</h2>
          <div className="space-y-4">
            {product.reviews.map((r) => (
              <div key={r.id} className="border-b border-border pb-4 last:border-0">
                <div className="flex justify-between items-baseline mb-1">
                  <span className="font-semibold">{r.user.name}</span>
                  <span className="text-muted-foreground text-sm">{new Date(r.createdAt).toLocaleDateString()}</span>
                </div>
                <div className="text-yellow-500 font-bold text-lg">{r.rating}/5</div>
                <p className="text-sm text-muted-foreground mt-1">{r.body}</p>
              </div>
            ))}
            {product.reviews.length === 0 && <p className="text-muted-foreground">No reviews yet.</p>}
          </div>
        </div>
      </div>
    </section>
  );
}
