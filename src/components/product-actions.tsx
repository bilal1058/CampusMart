"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Heart, ShoppingBag, Loader2, CheckCircle2, AlertCircle } from "lucide-react";
import { reserveProductAction, toggleWishlistAction } from "@/app/(shop)/actions";

export function ProductActions({
  productId,
  initialStock,
  initialWishlisted,
  isAuthenticated,
}: {
  productId: string;
  initialStock: number;
  initialWishlisted: boolean;
  isAuthenticated: boolean;
}) {
  const router = useRouter();
  const [stock, setStock] = useState(initialStock);
  const [wishlisted, setWishlisted] = useState(initialWishlisted);
  const [orderId, setOrderId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [reserving, startReserve] = useTransition();
  const [wishing, startWish] = useTransition();

  const handleReserve = () => {
    setError(null);
    if (!isAuthenticated) {
      router.push(`/login?next=${encodeURIComponent(`/products/${productId}`)}`);
      return;
    }
    startReserve(async () => {
      const res = await reserveProductAction(productId);
      if (res.requireAuth) {
        router.push(`/login?next=${encodeURIComponent(`/products/${productId}`)}`);
        return;
      }
      if (res.error) {
        setError(res.error);
        return;
      }
      if (typeof res.newStock === "number") setStock(res.newStock);
      if (res.orderId) setOrderId(res.orderId);
      router.refresh();
    });
  };

  const handleWishlist = () => {
    setError(null);
    if (!isAuthenticated) {
      router.push(`/login?next=${encodeURIComponent(`/products/${productId}`)}`);
      return;
    }
    startWish(async () => {
      const res = await toggleWishlistAction(productId);
      if (res.requireAuth) {
        router.push(`/login?next=${encodeURIComponent(`/products/${productId}`)}`);
        return;
      }
      if (res.error) {
        setError(res.error);
        return;
      }
      if (typeof res.wishlisted === "boolean") setWishlisted(res.wishlisted);
      router.refresh();
    });
  };

  return (
    <div className="space-y-4">
      <p className="text-sm font-medium flex items-center gap-2">
        <span
          className={`inline-block h-2 w-2 rounded-full ${
            stock > 0 ? "bg-emerald-500" : "bg-rose-500"
          }`}
        />
        <span className={stock > 0 ? "text-emerald-700" : "text-rose-600"}>
          {stock > 0 ? `${stock} in stock — ready for campus pickup` : "Out of stock"}
        </span>
      </p>

      <div className="flex gap-3">
        <button
          type="button"
          onClick={handleReserve}
          disabled={stock <= 0 || reserving}
          className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-campus px-6 py-3 text-sm font-semibold text-white shadow-sm hover:bg-campus-dark disabled:opacity-50 transition-colors"
        >
          {reserving ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <ShoppingBag className="h-4 w-4" />
          )}
          {reserving ? "Reserving..." : stock > 0 ? "Reserve item" : "Out of stock"}
        </button>

        <button
          type="button"
          onClick={handleWishlist}
          disabled={wishing}
          aria-label={wishlisted ? "Remove from wishlist" : "Add to wishlist"}
          className={`inline-flex items-center justify-center gap-2 rounded-xl border px-5 py-3 text-sm font-medium transition-colors ${
            wishlisted
              ? "border-rose-200 bg-rose-50 text-rose-600 hover:bg-rose-100"
              : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
          }`}
        >
          {wishing ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Heart className={`h-4 w-4 ${wishlisted ? "fill-rose-500 text-rose-500" : ""}`} />
          )}
          <span>{wishlisted ? "Saved" : "Wishlist"}</span>
        </button>
      </div>

      {orderId && (
        <div className="flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 text-sm text-emerald-800">
          <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold">Item reserved successfully!</p>
            <p className="text-xs mt-0.5 text-emerald-700">
              Order #{orderId.slice(0, 8)} created.{" "}
              <Link href={`/account/orders/${orderId}`} className="underline font-semibold">
                View order details
              </Link>
            </p>
          </div>
        </div>
      )}

      {error && (
        <div className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {!isAuthenticated && (
        <p className="text-xs text-muted-foreground">
          You&apos;ll be asked to{" "}
          <Link href={`/login?next=${encodeURIComponent(`/products/${productId}`)}`} className="text-campus underline">
            sign in
          </Link>{" "}
          to reserve items or save to your wishlist.
        </p>
      )}
    </div>
  );
}
