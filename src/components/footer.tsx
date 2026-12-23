import Link from "next/link";
import { ShoppingBag } from "lucide-react";

export function Footer() {
  return (
    <footer className="border-t border-border bg-white mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          <div className="space-y-3">
            <Link href="/" className="flex items-center gap-2 font-bold text-lg text-campus">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-campus text-white">
                <ShoppingBag className="h-4 w-4" />
              </span>
              <span>
                Campus<span className="text-slate-700">Mart</span>
              </span>
            </Link>
            <p className="text-sm text-muted-foreground leading-relaxed">
              The student-run marketplace to discover, reserve, and review campus essentials from verified vendors.
            </p>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-slate-900 mb-3">Shop</h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><Link href="/products" className="hover:text-campus transition-colors">All Products</Link></li>
              <li><Link href="/categories" className="hover:text-campus transition-colors">Categories</Link></li>
              <li><Link href="/vendors" className="hover:text-campus transition-colors">Campus Vendors</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-slate-900 mb-3">Account</h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><Link href="/account" className="hover:text-campus transition-colors">My Profile</Link></li>
              <li><Link href="/account/orders" className="hover:text-campus transition-colors">Orders</Link></li>
              <li><Link href="/account/wishlist" className="hover:text-campus transition-colors">Wishlist</Link></li>
              <li><Link href="/login" className="hover:text-campus transition-colors">Sign In</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-slate-900 mb-3">Support</h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><Link href="/help" className="hover:text-campus transition-colors">Help Centre</Link></li>
              <li><Link href="/help/orders/shipping" className="hover:text-campus transition-colors">Campus Pickup</Link></li>
              <li><Link href="/help/orders/refunds" className="hover:text-campus transition-colors">Refunds &amp; Returns</Link></li>
              <li><Link href="/help/general/about" className="hover:text-campus transition-colors">About CampusMart</Link></li>
            </ul>
          </div>
        </div>

        <div className="mt-8 pt-6 border-t border-border text-center text-xs text-muted-foreground">
          CampusMart • Campus Marketplace — Advanced Web Technologies Lab Project
        </div>
      </div>
    </footer>
  );
}
