import Link from "next/link";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";

const SHOP_NAV = [
  { href: "/products", label: "Catalogue" },
  { href: "/categories", label: "Categories" },
  { href: "/vendors", label: "Vendors" },
];

export default function ShopLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col min-h-sw">
      <Navbar />
      <div className="max-w-7xl mx-auto px-4 py-8">
        <nav className="flex flex-wrap gap-2 mb-6 text-sm font-medium">
          {SHOP_NAV.map((n) => (
            <Link
              key={n.href}
              href={n.href}
              className="rounded-md border border-transparent px-3 py-1.5 hover:border-border transition-colors"
              aria-label={n.label}
            >
              {n.label}
            </Link>
          ))}
        </nav>
        {children}
      </div>
      <Footer />
    </div>
  );
}
