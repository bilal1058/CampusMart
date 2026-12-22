import { requireRole } from "@/lib/auth";
import { db } from "@/lib/db";

export default async function WishlistPage() {
  const session = await requireRole(["BUYER", "VENDOR", "ADMIN"]);
  const wishlist = await db.wishlistItem.findMany({
    where: { userId: session.userId },
    include: { product: { include: { images: { take: 1 } } } },
  });

  return (
    <div className="max-w-4xl">
      <h1 className="text-3xl font-bold mb-6">Wishlist</h1>
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
        {wishlist.map((w) => (
          <a key={w.productId} href={`/products/${w.product.id}`} className="block">
            <div className="rounded-xl border border-border p-4 flex flex-col h-full">
              <div className="aspect-square bg-muted rounded-lg mb-3 flex items-center justify-center overflow-hidden">
                {w.product.images.length > 0 ? (
                  <img src={w.product.images[0].url} alt={w.product.title} className="h-full w-full object-cover" />
                ) : (
                  <span className="text-muted-foreground text-xs">No image</span>
                )}
              </div>
              <h3 className="font-semibold line-clamp-1">{w.product.title}</h3>
              <p className="text-campus font-bold mt-1">Rs. {(w.product.priceCents / 100).toFixed(2)}</p>
            </div>
          </a>
        ))}
        {wishlist.length === 0 && <p className="mt-8 text-muted-foreground">Your wishlist is empty.</p>}
      </div>
    </div>
  );
}
