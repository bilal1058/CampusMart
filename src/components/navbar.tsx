"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export function Navbar() {
  const pathname = usePathname();
  const links = [
    { href: "/", label: "Home" },
    { href: "/products", label: "Catalogue" },
    { href: "/vendors", label: "Vendors" },
    { href: "/help", label: "Help Centre" },
  ];

  return (
    <nav className="border-b border-border bg-background sticky top-0 z-20">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex flex-col lg:flex-row justify-between items-center py-4 gap-4">
          <Link href="/" className="flex items-center gap-2 font-bold text-xl text-campus">
            Campus<span className="text-muted-foreground">Mart</span>
          </Link>
          <div className="flex items-center gap-2">
            {links.map((l) => {
              const active = pathname === l.href;
              return (
                <Link
                  key={l.href}
                  href={l.href}
                  className={`text-sm font-medium transition-colors ${
                    active ? "text-campus" : "text-muted-foreground hover:text-foreground"
                  } px-3 py-2 border-b-2 ${active ? "border-campus" : "border-transparent"}`}
                  aria-current={active ? "page" : undefined}
                >
                  {l.label}
                </Link>
              );
            })}
            <a href="/login" className="text-sm font-medium text-muted-foreground hover:text-foreground">
              Log in
            </a>
          </div>
        </div>
      </div>
    </nav>
  );
}
