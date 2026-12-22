"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export default function VendorLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const links = [
    { href: "/vendor/dashboard", label: "Dashboard" },
    { href: "/vendor/products", label: "Products" },
    { href: "/vendor/products/new", label: "Add product" },
    { href: "/vendor/orders", label: "Orders" },
  ];

  return (
    <div className="flex flex-col lg:flex-row h-full">
      <aside className="hidden lg:flex lg:w-64 flex-col border-r border-border p-4">
        <div className="font-bold text-campus mb-6 text-lg">Vendor</div>
        <nav className="space-y-1">
          {links.map((l) => {
            const active = pathname === l.href;
            return (
              <Link
                key={l.href}
                href={l.href}
                className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                  active ? "bg-campus/10 text-campus border border-campus/20" : "text-muted-foreground hover:bg-muted hover:text-foreground"
                }`}
                aria-current={active ? "page" : undefined}
              >
                {l.label}
              </Link>
            );
          })}
        </nav>
      </aside>
      <div className="flex-1 p-8 lg:pl-0">{children}</div>
    </div>
  );
}
