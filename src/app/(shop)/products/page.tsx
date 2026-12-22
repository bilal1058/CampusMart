import { db } from "@/lib/db";
import Link from "next/link";

export const revalidate = 60; // ISR: revalidate every 60 seconds

interface CataloguePageProps {
  searchParams: Promise<{ q?: string; category?: string; min?: string; max?: string; sort?: string; page?: string }>;
}

export default async function CataloguePage({ searchParams }: CataloguePageProps) {
  const { q, category, min, max, sort, page } = await searchParams;
  const pageNum = Math.max(parseInt(page || "1", 10), 1);
  const pageSize = 12;
  const skip = (pageNum - 1) * pageSize;

  const minPrice = min ? parseInt(min, 10) : undefined;
  const maxPrice = max ? parseInt(max, 10) : undefined;

  const orderBy: Record<string, string> = {
    "price-asc": "priceCents asc",
    "price-desc": "priceCents desc",
    "newest": "createdAt desc",
  };
  const order = orderBy[sort || ""] || "createdAt desc";

  const [products, total] = await Promise.all([
    db.product.findMany({
      where: {
        status: "PUBLISHED",
        ...(q ? {
          OR: [
            { title: { contains: q, mode: "insensitive" } },
            { description: { contains: q, mode: "insensitive" } },
            { vendor: { name: { contains: q, mode: "insensitive" } } },
          ],
        } : {}),
        ...(category ? { categoryId: category } : {}),
        ...(minPrice !== undefined || maxPrice !== undefined ? {
          priceCents: {
            ...(minPrice !== undefined ? { gte: minPrice } : {}),
            ...(maxPrice !== undefined ? { lte: maxPrice } : {}),
          },
        } : {}),
      },
      include: {
        vendor: { select: { name: true, slug: true } },
        category: { select: { name: true } },
        images: { take: 1, orderBy: { position: "asc" } },
      },
      orderBy: { [order.split(" ")[0]]: order.split(" ")[1] as "asc" | "desc" },
      skip,
      take: pageSize,
    }),
    db.product.count({
      where: {
        status: "PUBLISHED",
        ...(q ? {
          OR: [
            { title: { contains: q, mode: "insensitive" } },
            { description: { contains: q, mode: "insensitive" } },
            { vendor: { name: { contains: q, mode: "insensitive" } } },
          ],
        } : {}),
        ...(category ? { categoryId: category } : {}),
        ...(minPrice !== undefined || maxPrice !== undefined ? {
          priceCents: {
            ...(minPrice !== undefined ? { gte: minPrice } : {}),
            ...(maxPrice !== undefined ? { lte: maxPrice } : {}),
          },
        } : {}),
      },
    }),
  ]);

  const totalPages = Math.ceil(total / pageSize);
  const categories = await db.category.findMany({ where: { parentId: null }, take: 20 });

  return (
    <section className="py-8 px-4">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col lg:flex-row gap-6 items-end mb-8">
          <div>
            <h1 className="text-3xl font-bold">Catalogue</h1>
            <p className="text-muted-foreground">{total} products found</p>
          </div>
          <div className="flex gap-2 w-full lg:w-auto">
            <input
              placeholder="Search products…"
              defaultValue={q || ""}
              className="flex-1 border border-input rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-campus"
            />
            <select
              defaultValue={sort || ""}
              className="border border-input rounded-lg px-4 py-2 text-sm bg-background focus:outline-none focus:ring-2 focus:ring-campus"
            >
              <option value="">Featured</option>
              <option value="price-asc">Price: low to high</option>
              <option value="price-desc">Price: high to low</option>
              <option value="newest">Newest first</option>
            </select>
            <Link href="/products" className="px-4 py-2 border border-input rounded-lg text-sm bg-background hover:bg-muted">
              Clear filters
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {products.map((p) => (
            <Link
              key={p.id}
              href={`/products/${p.id}`}
              className="group block"
            >
              <div className="rounded-xl border border-border p-4 hover:border-campus transition-colors flex flex-col h-full">
                <div className="aspect-square bg-muted rounded-lg mb-3 flex items-center justify-center overflow-hidden">
                  {p.images.length > 0 ? (
                    <img src={p.images[0].url} alt={p.title} className="h-full w-full object-cover" />
                  ) : (
                    <span className="text-muted-foreground text-xs">No image</span>
                  )}
                </div>
                <h3 className="font-semibold line-clamp-1">{p.title}</h3>
                <p className="text-xs text-muted-foreground">{p.vendor.name}</p>
                <p className="text-campus font-bold mt-1">Rs. {(p.priceCents / 100).toFixed(2)}</p>
              </div>
            </Link>
          ))}
          {products.length === 0 && (
            <div className="col-span-full text-center py-20 text-muted-foreground">
              No products match your filters.
            </div>
          )}
        </div>

        {totalPages > 1 && (
          <div className="mt-10 flex items-center justify-between">
            {pageNum > 1 && (
              <Link
                href={createUrl({ page: String(pageNum - 1), q, category, min, max, sort })}
                className="px-4 py-2 border border-input rounded-lg text-sm hover:bg-muted"
                aria-label="Previous page"
              >
                Previous
              </Link>
            )}
            <span className="text-sm text-muted-foreground px-4">
              Page {pageNum} of {totalPages}
            </span>
            {pageNum < totalPages && (
              <Link
                href={createUrl({ page: String(pageNum + 1), q, category, min, max, sort })}
                className="px-4 py-2 border border-input rounded-lg text-sm hover:bg-muted"
                aria-label="Next page"
              >
                Next
              </Link>
            )}
          </div>
        )}
      </div>
    </section>
  );
}

function createUrl(params: Record<string, string | undefined>) {
  const search = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== "") search.set(k, v);
  });
  return `/products?${search.toString()}`;
}
