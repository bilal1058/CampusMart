import Link from "next/link";
import { requireRole } from "@/lib/auth";
import { db } from "@/lib/db";
import { ShoppingBag, Heart, Star, ArrowRight } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function AccountPage() {
  const session = await requireRole(["BUYER", "VENDOR", "ADMIN"]);

  const [ordersCount, wishlistCount, reviewsCount] = await Promise.all([
    db.order.count({ where: { buyerId: session.userId } }),
    db.wishlistItem.count({ where: { userId: session.userId } }),
    db.review.count({ where: { userId: session.userId } }),
  ]);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-slate-900">Hello, {session.name}</h1>
        <p className="text-sm text-muted-foreground mt-1">{session.email}</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        <Link
          href="/account/orders"
          className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm hover:border-campus/40 hover:shadow-md transition-all"
        >
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm font-medium text-muted-foreground">Orders</span>
            <ShoppingBag className="h-5 w-5 text-campus" />
          </div>
          <p className="text-3xl font-bold text-slate-900">{ordersCount}</p>
          <span className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-campus">
            View orders <ArrowRight className="h-3.5 w-3.5" />
          </span>
        </Link>

        <Link
          href="/account/wishlist"
          className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm hover:border-campus/40 hover:shadow-md transition-all"
        >
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm font-medium text-muted-foreground">Wishlist</span>
            <Heart className="h-5 w-5 text-rose-500" />
          </div>
          <p className="text-3xl font-bold text-slate-900">{wishlistCount}</p>
          <span className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-campus">
            View saved <ArrowRight className="h-3.5 w-3.5" />
          </span>
        </Link>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm font-medium text-muted-foreground">Reviews written</span>
            <Star className="h-5 w-5 text-amber-500" />
          </div>
          <p className="text-3xl font-bold text-slate-900">{reviewsCount}</p>
          <span className="mt-2 inline-block text-xs text-slate-500">
            Account role: <strong className="capitalize">{session.role.toLowerCase()}</strong>
          </span>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-bold text-slate-900">Ready to shop?</h2>
          <p className="text-sm text-muted-foreground mt-0.5">
            Discover new textbooks, electronics, and campus merch from student sellers.
          </p>
        </div>
        <div className="flex gap-3">
          {session.role === "VENDOR" && (
            <Link
              href="/vendor/dashboard"
              className="rounded-xl border border-campus/30 bg-campus/5 px-4 py-2 text-sm font-semibold text-campus hover:bg-campus/10"
            >
              Vendor Dashboard
            </Link>
          )}
          {session.role === "ADMIN" && (
            <Link
              href="/admin"
              className="rounded-xl border border-campus/30 bg-campus/5 px-4 py-2 text-sm font-semibold text-campus hover:bg-campus/10"
            >
              Admin Panel
            </Link>
          )}
          <Link
            href="/products"
            className="rounded-xl bg-campus px-5 py-2 text-sm font-semibold text-white hover:bg-campus-dark transition-colors"
          >
            Browse Catalogue
          </Link>
        </div>
      </div>
    </div>
  );
}
