"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, Package, PlusCircle, ShoppingCart, LogOut } from "lucide-react";
import { logoutAction } from "@/app/(auth)/actions";

const LINKS = [
  { href: "/vendor/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/vendor/products", label: "Products", icon: Package },
  { href: "/vendor/products/new", label: "Add product", icon: PlusCircle },
  { href: "/vendor/orders", label: "Orders", icon: ShoppingCart },
];

export function VendorSidebar() {
  const pathname = usePathname();

  return (
    <>
      <nav className="flex lg:hidden gap-2 overflow-x-auto pb-4 mb-6 border-b border-border">
        {LINKS.map((l) => {
          const active = pathname === l.href;
          const Icon = l.icon;
          return (
            <Link
              key={l.href}
              href={l.href}
              className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-xl px-3.5 py-2 text-sm font-medium ${
                active ? "bg-campus text-white" : "bg-white border border-slate-200 text-slate-600"
              }`}
            >
              <Icon className="h-4 w-4" />
              {l.label}
            </Link>
          );
        })}
      </nav>

      <aside className="hidden lg:flex lg:w-60 shrink-0 flex-col rounded-2xl border border-slate-200 bg-white p-4 h-fit shadow-sm">
        <div className="px-3 py-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
          Vendor Studio
        </div>
        <nav className="space-y-1 mt-1">
          {LINKS.map((l) => {
            const active = pathname === l.href;
            const Icon = l.icon;
            return (
              <Link
                key={l.href}
                href={l.href}
                className={`flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                  active
                    ? "bg-campus/10 text-campus"
                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                }`}
                aria-current={active ? "page" : undefined}
              >
                <Icon className="h-4 w-4" />
                {l.label}
              </Link>
            );
          })}
        </nav>
        <div className="mt-4 pt-4 border-t border-slate-100">
          <form action={logoutAction}>
            <button
              type="submit"
              className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium text-rose-600 hover:bg-rose-50 transition-colors"
            >
              <LogOut className="h-4 w-4" />
              Sign out
            </button>
          </form>
        </div>
      </aside>
    </>
  );
}
