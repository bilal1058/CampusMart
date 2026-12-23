"use client";

import { useEffect, useState, useTransition } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Search, SlidersHorizontal, X, Loader2 } from "lucide-react";
import { capitalize } from "@/lib/format";

interface CategoryOption {
  id: string;
  name: string;
}

export function CatalogueFilters({
  categories,
  initialQ = "",
  initialCategory = "",
  initialSort = "",
  initialMin = "",
  initialMax = "",
}: {
  categories: CategoryOption[];
  initialQ?: string;
  initialCategory?: string;
  initialSort?: string;
  initialMin?: string;
  initialMax?: string;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();

  const [q, setQ] = useState(initialQ);
  const [category, setCategory] = useState(initialCategory);
  const [sort, setSort] = useState(initialSort);
  const [min, setMin] = useState(initialMin);
  const [max, setMax] = useState(initialMax);

  useEffect(() => {
    setQ(searchParams.get("q") || "");
    setCategory(searchParams.get("category") || "");
    setSort(searchParams.get("sort") || "");
    setMin(searchParams.get("min") || "");
    setMax(searchParams.get("max") || "");
  }, [searchParams]);

  const applyFilters = (overrides: Record<string, string>) => {
    const next = {
      q: overrides.q ?? q,
      category: overrides.category ?? category,
      sort: overrides.sort ?? sort,
      min: overrides.min ?? min,
      max: overrides.max ?? max,
    };
    const params = new URLSearchParams();
    if (next.q.trim()) params.set("q", next.q.trim());
    if (next.category) params.set("category", next.category);
    if (next.sort) params.set("sort", next.sort);
    if (next.min.trim()) params.set("min", next.min.trim());
    if (next.max.trim()) params.set("max", next.max.trim());
    const qs = params.toString();
    startTransition(() => {
      router.push(qs ? `/products?${qs}` : "/products");
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    applyFilters({ q, min, max });
  };

  const clearAll = () => {
    setQ("");
    setCategory("");
    setSort("");
    setMin("");
    setMax("");
    startTransition(() => {
      router.push("/products");
    });
  };

  const hasFilters = Boolean(q || category || sort || min || max);

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm mb-8 space-y-4">
      <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-12 gap-3">
        {/* Search */}
        <div className="relative md:col-span-5">
          <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search textbooks, hoodies, mouse..."
            aria-label="Search products"
            className="w-full rounded-xl border border-slate-200 bg-slate-50 pl-9 pr-3 py-2 text-sm text-slate-900 focus:bg-white focus:border-campus focus:outline-none focus:ring-2 focus:ring-campus/20"
          />
        </div>

        {/* Category */}
        <select
          value={category}
          onChange={(e) => {
            setCategory(e.target.value);
            applyFilters({ category: e.target.value });
          }}
          aria-label="Filter by category"
          className="md:col-span-3 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:bg-white focus:border-campus focus:outline-none focus:ring-2 focus:ring-campus/20"
        >
          <option value="">All categories</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {capitalize(c.name)}
            </option>
          ))}
        </select>

        {/* Sort */}
        <select
          value={sort}
          onChange={(e) => {
            setSort(e.target.value);
            applyFilters({ sort: e.target.value });
          }}
          aria-label="Sort products"
          className="md:col-span-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:bg-white focus:border-campus focus:outline-none focus:ring-2 focus:ring-campus/20"
        >
          <option value="">Featured</option>
          <option value="price-asc">Price: Low to High</option>
          <option value="price-desc">Price: High to Low</option>
          <option value="newest">Newest first</option>
        </select>

        {/* Apply */}
        <button
          type="submit"
          disabled={isPending}
          className="md:col-span-2 inline-flex items-center justify-center gap-2 rounded-xl bg-campus px-4 py-2 text-sm font-medium text-white hover:bg-campus-dark disabled:opacity-60 transition-colors"
        >
          {isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <SlidersHorizontal className="h-4 w-4" />}
          Apply
        </button>
      </form>

      {/* Price range & clear */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100">
        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600">
          <span className="font-medium">Price (Rs.):</span>
          <input
            type="number"
            min="0"
            value={min}
            onChange={(e) => setMin(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && applyFilters({ min })}
            placeholder="Min"
            className="w-24 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs focus:bg-white focus:border-campus focus:outline-none"
          />
          <span>to</span>
          <input
            type="number"
            min="0"
            value={max}
            onChange={(e) => setMax(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && applyFilters({ max })}
            placeholder="Max"
            className="w-24 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs focus:bg-white focus:border-campus focus:outline-none"
          />
          <button
            type="button"
            onClick={() => applyFilters({ min, max })}
            className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100"
          >
            Go
          </button>
        </div>

        {hasFilters && (
          <button
            type="button"
            onClick={clearAll}
            className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium text-rose-600 hover:bg-rose-50 transition-colors"
          >
            <X className="h-3.5 w-3.5" />
            Clear filters
          </button>
        )}
      </div>
    </div>
  );
}
