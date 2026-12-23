import Link from "next/link";
import { db } from "@/lib/db";
import { capitalize } from "@/lib/format";
import {
  BookOpen,
  Cpu,
  Shirt,
  PenTool,
  Coffee,
  Lamp,
  Dumbbell,
  ShoppingBag,
  ArrowRight,
} from "lucide-react";

export const dynamic = "force-dynamic";
export const metadata = { title: "Categories" };

const CATEGORY_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  books: BookOpen,
  electronics: Cpu,
  clothing: Shirt,
  stationery: PenTool,
  food: Coffee,
  furniture: Lamp,
  sports: Dumbbell,
  accessories: ShoppingBag,
};

export default async function CategoriesIndexPage() {
  const categories = await db.category.findMany({
    where: { parentId: null },
    include: {
      children: { orderBy: { name: "asc" } },
      _count: { select: { products: { where: { status: "PUBLISHED" } } } },
    },
    orderBy: { name: "asc" },
  });

  return (
    <section className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-slate-900">Categories</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Explore products organized by campus department and interest
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {categories.map((cat) => {
          const Icon = CATEGORY_ICONS[cat.slug] || ShoppingBag;
          return (
            <div
              key={cat.id}
              className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm hover:border-campus/40 hover:shadow-md transition-all flex flex-col"
            >
              <Link href={`/categories/${cat.path}`} className="group flex items-center gap-3 mb-4">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-campus/10 text-campus group-hover:bg-campus group-hover:text-white transition-colors">
                  <Icon className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="font-bold text-slate-900 group-hover:text-campus transition-colors">
                    {capitalize(cat.name)}
                  </h2>
                  <p className="text-xs text-slate-500">{cat._count.products} products</p>
                </div>
              </Link>

              {cat.children.length > 0 && (
                <div className="flex flex-wrap gap-1.5 mb-4">
                  {cat.children.map((sub) => (
                    <Link
                      key={sub.id}
                      href={`/categories/${sub.path}`}
                      className="rounded-full bg-slate-100 px-2.5 py-1 text-xs text-slate-600 hover:bg-campus/10 hover:text-campus transition-colors"
                    >
                      {capitalize(sub.name)}
                    </Link>
                  ))}
                </div>
              )}

              <Link
                href={`/categories/${cat.path}`}
                className="mt-auto inline-flex items-center gap-1 text-xs font-semibold text-campus hover:underline"
              >
                Browse {capitalize(cat.name)} <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          );
        })}
      </div>
    </section>
  );
}
