import Link from "next/link";
import { articles } from "../articles";
import { BookOpen, ChevronRight, ArrowLeft } from "lucide-react";

export async function generateStaticParams() {
  return [{ slug: [] }, ...articles.map((a) => ({ slug: a.slug.split("/") }))];
}

export default async function HelpArticlePage({
  params,
}: {
  params: Promise<{ slug?: string[] }>;
}) {
  const { slug } = await params;

  // Help Centre Index (/help)
  if (!slug || slug.length === 0) {
    return (
      <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
        <div className="text-center max-w-2xl mx-auto">
          <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-campus/10 text-campus mb-4">
            <BookOpen className="h-6 w-6" />
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold text-slate-900">Help Centre</h1>
          <p className="text-muted-foreground mt-2">
            Guides and answers for buying, reserving, and selling on CampusMart.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {articles.map((a) => (
            <Link
              key={a.slug}
              href={`/help/${a.slug}`}
              className="group rounded-2xl border border-slate-200 bg-white p-6 shadow-sm hover:border-campus/40 hover:shadow-md transition-all"
            >
              <span className="inline-block rounded-full bg-campus/10 px-2.5 py-0.5 text-[11px] font-semibold text-campus mb-2">
                {a.category}
              </span>
              <h2 className="text-lg font-bold text-slate-900 group-hover:text-campus transition-colors">
                {a.title}
              </h2>
              <p className="text-sm text-muted-foreground mt-1.5 line-clamp-2">{a.body}</p>
              <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-campus">
                Read article <ChevronRight className="h-3.5 w-3.5" />
              </span>
            </Link>
          ))}
        </div>
      </section>
    );
  }

  const path = slug.join("/");
  const article = articles.find((x) => x.slug === path);

  if (!article) {
    return (
      <section className="py-16 px-4 max-w-3xl mx-auto text-center space-y-4">
        <h1 className="text-3xl font-bold text-slate-900">Article not found</h1>
        <p className="text-muted-foreground">We couldn&apos;t find the help article you requested.</p>
        <Link
          href="/help"
          className="inline-flex items-center gap-2 rounded-xl bg-campus px-5 py-2.5 text-sm font-medium text-white hover:bg-campus-dark"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Help Centre
        </Link>
      </section>
    );
  }

  return (
    <section className="py-12 px-4 sm:px-6 max-w-3xl mx-auto space-y-6">
      <nav className="flex items-center gap-1.5 text-sm text-muted-foreground">
        <Link href="/help" className="hover:text-campus">Help Centre</Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <span className="text-slate-900 font-medium">{article.title}</span>
      </nav>

      <article className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm space-y-5">
        <span className="inline-block rounded-full bg-campus/10 px-3 py-1 text-xs font-semibold text-campus">
          {article.category}
        </span>
        <h1 className="text-3xl font-bold text-slate-900">{article.title}</h1>
        <div className="text-slate-600 leading-relaxed whitespace-pre-line">{article.body}</div>
      </article>

      <Link
        href="/help"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-campus hover:underline"
      >
        <ArrowLeft className="h-4 w-4" /> All help articles
      </Link>
    </section>
  );
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug?: string[] }>;
}) {
  const { slug } = await params;
  if (!slug || slug.length === 0) {
    return { title: "Help Centre" };
  }
  const a = articles.find((x) => x.slug === slug.join("/"));
  return {
    title: a ? a.title : "Help article",
    description: a ? a.body.slice(0, 160) : undefined,
  };
}
