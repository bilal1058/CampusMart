import { db } from "@/lib/db";
import Link from "next/link";
import { Suspense } from "react";
import { ProductCard } from "@/components/product-card";
import { CatalogueFilters } from "@/components/catalogue-filters";
import { ChevronLeft, ChevronRight, PackageSearch } from "lucide-react";

export const dynamic = "force-dynamic";
export const metadata = { title: "Catalogue" };

interface CataloguePageProps {
  searchParams: Promise<{
    q?: string;
    category?: string;
    min?: string;
    max?: string;
    sort?: string;
    page?: string;
  }>;
}

export default async function CataloguePage({ searchParams }: CataloguePageProps) {
  const { q, category, min, max, sort, page } = await searchParams;
  const parsedPage = parseInt(page || "1", 10);
  const pageNum = Number.isFinite(parsedPage) && parsedPage > 0 ? parsedPage : 1;
  const pageSize = 12;
  const skip = (pageNum - 1) * pageSize;

  // User enters prices in Rs., DB stores paisa/cents
  const minRs = min ? parseInt(min, 10) : NaN;
  const maxRs = max ? parseInt(max, 10) : NaN;
  const minCents = Number.isFinite(minRs) ? minRs * 100 : undefined;
  const maxCents = Number.isFinite(maxRs) ? maxRs * 100 : undefined;

  const orderBy =
    sort === "price-asc"
      ? { priceCents: "asc" as const }
      : sort === "price-desc"
      ? { priceCents: "desc" as const }
      : { createdAt: "desc" as const };

  const where = {
    status: "PUBLISHED",
    ...(q
      ? {
          OR: [
            { title: { contains: q } },
            { description: { contains: q } },
            { vendor: { name: { contains: q } } },
          ],
        }
      : {}),
    ...(category ? { categoryId: category } : {}),
    ...(minCents !== undefined || maxCents !== undefined
      ? {
          priceCents: {
            ...(minCents !== undefined ? { gte: minCents } : {}),
            ...(maxCents !== undefined ? { lte: maxCents } : {}),
          },
        }
      : {}),
  };

  const [products, total, categories] = await Promise.all([
    db.product.findMany({
      where,
      include: {
        vendor: { select: { name: true, slug: true } },
        category: { select: { name: true } },
        images: { take: 1, orderBy: { position: "asc" } },
      },
      orderBy,
      skip,
      take: pageSize,
    }),
    db.product.count({ where }),
    db.category.findMany({
      where: { parentId: null },
      orderBy: { name: "asc" },
      select: { id: true, name: true },
    }),
  ]);

  const totalPages = Math.ceil(total / pageSize);

  // Build compact page window
  const windowPages: number[] = [];
  for (let i = Math.max(1, pageNum - 2); i <= Math.min(totalPages, pageNum + 2); i++) {
    windowPages.push(i);
  }

  return (
    <section>
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-slate-900">Catalogue</h1>
        <p className="text-sm text-muted-foreground mt-1">
          {total.toLocaleString("en-US")} {total === 1 ? "product" : "products"} available
          {q ? ` matching "${q}"` : ""}
        </p>
      </div>

      <Suspense fallback={null}>
        <CatalogueFilters
          categories={categories}
          initialQ={q || ""}
          initialCategory={category || ""}
          initialSort={sort || ""}
          initialMin={min || ""}
          initialMax={max || ""}
        />
      </Suspense>

      {products.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
          {products.map((p) => (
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
      ) : (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white py-20 px-4 text-center">
          <PackageSearch className="h-10 w-10 text-slate-400 mx-auto mb-3" />
          <h2 className="text-lg font-semibold text-slate-800">No products found</h2>
          <p className="text-sm text-muted-foreground mt-1">
            Try adjusting your search or clearing active filters.
          </p>
          <Link
            href="/products"
            className="mt-5 inline-flex items-center rounded-xl bg-campus px-5 py-2.5 text-sm font-medium text-white hover:bg-campus-dark transition-colors"
          >
            Reset filters
          </Link>
        </div>
      )}

      {totalPages > 1 && (
        <nav
          className="mt-10 flex flex-wrap items-center justify-center gap-2"
          aria-label="Pagination"
        >
          {pageNum > 1 ? (
            <Link
              href={createUrl({ page: String(pageNum - 1), q, category, min, max, sort })}
              className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors"
            >
              <ChevronLeft className="h-4 w-4" /> Prev
            </Link>
          ) : (
            <span className="inline-flex items-center gap-1 rounded-xl border border-slate-100 bg-slate-50 px-3.5 py-2 text-sm font-medium text-slate-400">
              <ChevronLeft className="h-4 w-4" /> Prev
            </span>
          )}

          {windowPages.map((n) => (
            <Link
              key={n}
              href={createUrl({ page: String(n), q, category, min, max, sort })}
              className={`rounded-xl px-3.5 py-2 text-sm font-medium transition-colors ${
                n === pageNum
                  ? "bg-campus text-white shadow-sm"
                  : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
              }`}
              aria-current={n === pageNum ? "page" : undefined}
            >
              {n}
            </Link>
          ))}

          <span className="px-2 text-xs text-slate-500">
            of {totalPages}
          </span>

          {pageNum < totalPages ? (
            <Link
              href={createUrl({ page: String(pageNum + 1), q, category, min, max, sort })}
              className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors"
            >
              Next <ChevronRight className="h-4 w-4" />
            </Link>
          ) : (
            <span className="inline-flex items-center gap-1 rounded-xl border border-slate-100 bg-slate-50 px-3.5 py-2 text-sm font-medium text-slate-400">
              Next <ChevronRight className="h-4 w-4" />
            </span>
          )}
        </nav>
      )}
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
