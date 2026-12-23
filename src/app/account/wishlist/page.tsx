import Link from "next/link";
import { requireRole } from "@/lib/auth";
import { db } from "@/lib/db";
import { ProductCard } from "@/components/product-card";
import { Heart } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function WishlistPage() {
  const session = await requireRole(["BUYER", "VENDOR", "ADMIN"]);
  const wishlist = await db.wishlistItem.findMany({
    where: { userId: session.userId },
    include: {
      product: {
        include: {
          vendor: { select: { name: true } },
          category: { select: { name: true } },
          images: { take: 1, orderBy: { position: "asc" } },
        },
      },
    },
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-slate-900">Wishlist</h1>
        <p className="text-sm text-muted-foreground mt-1">
          {wishlist.length} saved {wishlist.length === 1 ? "item" : "items"}
        </p>
      </div>

      {wishlist.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
          {wishlist.map((w) => (
            <ProductCard
              key={w.productId}
              product={{
                id: w.product.id,
                title: w.product.title,
                priceCents: w.product.priceCents,
                stock: w.product.stock,
                vendorName: w.product.vendor.name,
                categoryName: w.product.category?.name,
                imageUrl: w.product.images[0]?.url,
              }}
            />
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center space-y-3">
          <Heart className="h-10 w-10 text-slate-300 mx-auto" />
          <p className="font-semibold text-slate-800">Your wishlist is empty</p>
          <p className="text-sm text-muted-foreground">
            Tap the Wishlist button on any product to save it here for later.
          </p>
          <Link
            href="/products"
            className="inline-flex rounded-xl bg-campus px-5 py-2.5 text-sm font-medium text-white hover:bg-campus-dark"
          >
            Explore products
          </Link>
        </div>
      )}
    </div>
  );
}
