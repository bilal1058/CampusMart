import Link from "next/link";
import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { notFound } from "next/navigation";
import { formatPrice, formatDate, capitalize } from "@/lib/format";
import { ProductActions } from "@/components/product-actions";
import { ReviewForm } from "@/components/review-form";
import { ProductCard } from "@/components/product-card";
import { Star, Store, ChevronRight } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function ProductDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const session = await getSession();

  const product = await db.product.findUnique({
    where: { id },
    include: {
      vendor: true,
      category: true,
      images: { orderBy: { position: "asc" } },
      reviews: {
        include: { user: { select: { name: true } } },
        orderBy: { createdAt: "desc" },
        take: 10,
      },
    },
  });

  if (!product || product.status !== "PUBLISHED") {
    notFound();
  }

  const [wishItem, related] = await Promise.all([
    session
      ? db.wishlistItem.findUnique({
          where: { userId_productId: { userId: session.userId, productId: product.id } },
        })
      : Promise.resolve(null),
    db.product.findMany({
      where: {
        status: "PUBLISHED",
        id: { not: product.id },
        ...(product.categoryId ? { categoryId: product.categoryId } : {}),
      },
      include: {
        vendor: { select: { name: true } },
        category: { select: { name: true } },
        images: { take: 1, orderBy: { position: "asc" } },
      },
      take: 4,
    }),
  ]);

  const avgRating =
    product.reviews.length > 0
      ? product.reviews.reduce((sum, r) => sum + r.rating, 0) / product.reviews.length
      : 0;

  return (
    <section className="space-y-12">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-1.5 text-sm text-muted-foreground">
        <Link href="/" className="hover:text-campus">Home</Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <Link href="/products" className="hover:text-campus">Catalogue</Link>
        {product.category && (
          <>
            <ChevronRight className="h-3.5 w-3.5" />
            <Link href={`/categories/${product.category.path}`} className="hover:text-campus">
              {capitalize(product.category.name)}
            </Link>
          </>
        )}
        <ChevronRight className="h-3.5 w-3.5" />
        <span className="text-slate-900 font-medium truncate">{product.title}</span>
      </nav>

      {/* Main grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
        <div className="lg:col-span-6">
          <div className="relative rounded-2xl border border-slate-200 overflow-hidden aspect-square bg-slate-100 shadow-sm">
            {product.images.length > 0 ? (
              <img
                src={product.images[0].url}
                alt={product.title}
                className="h-full w-full object-cover"
                loading="eager"
              />
            ) : (
              <div className="h-full w-full flex items-center justify-center text-muted-foreground">
                No image available
              </div>
            )}
          </div>
        </div>

        <div className="lg:col-span-6 space-y-6">
          <div className="space-y-2">
            {product.category && (
              <Link
                href={`/categories/${product.category.path}`}
                className="inline-block rounded-full bg-campus/10 px-3 py-1 text-xs font-semibold text-campus hover:bg-campus/20 transition-colors"
              >
                {capitalize(product.category.name)}
              </Link>
            )}
            <h1 className="text-3xl font-bold text-slate-900">{product.title}</h1>

            <div className="flex flex-wrap items-center gap-4 text-sm">
              <Link
                href={`/vendors/${product.vendor.slug}`}
                className="inline-flex items-center gap-1.5 text-slate-600 hover:text-campus transition-colors"
              >
                <Store className="h-4 w-4" />
                <span>Sold by <strong>{product.vendor.name}</strong></span>
              </Link>

              {product.reviews.length > 0 && (
                <div className="inline-flex items-center gap-1 text-amber-600 font-medium">
                  <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                  <span>{avgRating.toFixed(1)}</span>
                  <span className="text-slate-400 font-normal">
                    ({product.reviews.length} {product.reviews.length === 1 ? "review" : "reviews"})
                  </span>
                </div>
              )}
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-5">
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-slate-400">Price</p>
              <p className="text-3xl font-bold text-campus mt-0.5">
                {formatPrice(product.priceCents)}
              </p>
            </div>

            <ProductActions
              productId={product.id}
              initialStock={product.stock}
              initialWishlisted={Boolean(wishItem)}
              isAuthenticated={Boolean(session)}
            />
          </div>

          {product.description && (
            <div className="space-y-2">
              <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-500">
                Description
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed">{product.description}</p>
            </div>
          )}
        </div>
      </div>

      {/* Reviews */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pt-6 border-t border-slate-200">
        <div className="lg:col-span-5 space-y-4">
          <h2 className="text-2xl font-bold text-slate-900">Customer reviews</h2>
          <ReviewForm productId={product.id} isAuthenticated={Boolean(session)} />
        </div>

        <div className="lg:col-span-7 space-y-4">
          {product.reviews.length > 0 ? (
            product.reviews.map((r) => (
              <div
                key={r.id}
                className="rounded-2xl border border-slate-200 bg-white p-5 space-y-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-slate-900">{r.user.name}</span>
                  <span className="text-xs text-slate-400">{formatDate(r.createdAt)}</span>
                </div>
                <div className="flex items-center gap-0.5">
                  {[1, 2, 3, 4, 5].map((s) => (
                    <Star
                      key={s}
                      className={`h-4 w-4 ${
                        s <= r.rating ? "fill-amber-400 text-amber-400" : "text-slate-200"
                      }`}
                    />
                  ))}
                </div>
                <p className="text-sm text-slate-600 leading-relaxed">{r.body}</p>
              </div>
            ))
          ) : (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-muted-foreground">
              No reviews yet. Be the first student to review this product!
            </div>
          )}
        </div>
      </div>

      {/* Related products */}
      {related.length > 0 && (
        <div className="pt-6 border-t border-slate-200">
          <h2 className="text-2xl font-bold text-slate-900 mb-6">You might also like</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {related.map((p) => (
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
      )}
    </section>
  );
}
