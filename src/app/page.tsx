import Link from "next/link";

export default function HomePage() {
  return (
    <section className="py-16 px-4">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-4xl font-bold text-center text-campus mb-8">CampusMart</h1>
        <p className="text-center text-muted-foreground mb-12 max-w-2xl mx-auto text-lg">
          The campus marketplace where student societies, shops and sellers list products and
          services, and buyers browse, search, reserve and review them.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
            <a
              key={i}
              href="/products"
              className="group block"
              aria-label="Browse all products"
            >
              <div className="rounded-xl border border-border p-6 hover:border-primary transition-colors">
                <div className="bg-muted rounded-lg h-32 mb-4 flex items-center justify-center">
                  <span className="text-muted-foreground text-sm">Featured product {i}</span>
                </div>
                <h3 className="font-semibold">Product title {i}</h3>
                <p className="text-sm text-muted-foreground">Rs. 499</p>
              </div>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
