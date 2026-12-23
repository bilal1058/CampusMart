import Link from "next/link";
import { formatPrice, capitalize } from "@/lib/format";

export interface ProductCardData {
  id: string;
  title: string;
  priceCents: number;
  stock: number;
  vendorName?: string;
  categoryName?: string | null;
  imageUrl?: string | null;
}

export function ProductCard({ product }: { product: ProductCardData }) {
  const outOfStock = product.stock <= 0;
  const lowStock = !outOfStock && product.stock <= 3;

  return (
    <Link
      href={`/products/${product.id}`}
      className="group flex flex-col h-full rounded-2xl border border-slate-200/80 bg-white overflow-hidden shadow-sm hover:shadow-md hover:border-campus/40 transition-all duration-200"
    >
      <div className="relative aspect-square bg-slate-100 overflow-hidden">
        {product.imageUrl ? (
          <img
            src={product.imageUrl}
            alt={product.title}
            loading="lazy"
            className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
        ) : (
          <div className="h-full w-full flex items-center justify-center text-slate-400 text-xs">
            No image
          </div>
        )}

        {product.categoryName && (
          <span className="absolute top-2.5 left-2.5 rounded-full bg-white/90 backdrop-blur px-2.5 py-0.5 text-[11px] font-medium text-slate-700 shadow-sm">
            {capitalize(product.categoryName)}
          </span>
        )}

        {outOfStock && (
          <span className="absolute top-2.5 right-2.5 rounded-full bg-rose-600 px-2.5 py-0.5 text-[11px] font-semibold text-white shadow-sm">
            Out of stock
          </span>
        )}
        {lowStock && (
          <span className="absolute top-2.5 right-2.5 rounded-full bg-amber-500 px-2.5 py-0.5 text-[11px] font-semibold text-white shadow-sm">
            Only {product.stock} left
          </span>
        )}
      </div>

      <div className="flex flex-col flex-1 p-4">
        <h3 className="font-semibold text-slate-900 line-clamp-1 group-hover:text-campus transition-colors">
          {product.title}
        </h3>
        {product.vendorName && (
          <p className="text-xs text-slate-500 mt-0.5 line-clamp-1">{product.vendorName}</p>
        )}
        <div className="mt-auto pt-3 flex items-center justify-between gap-2">
          <span className="text-base font-bold text-campus">{formatPrice(product.priceCents)}</span>
          <span className={`text-[11px] font-medium ${outOfStock ? "text-rose-500" : "text-emerald-600"}`}>
            {outOfStock ? "Sold out" : `${product.stock} in stock`}
          </span>
        </div>
      </div>
    </Link>
  );
}
