export const articles = [
  { slug: "orders/refunds", title: "Refunds and returns", body: "You can request a refund within 7 days of delivery..." },
  { slug: "orders/shipping", title: "Shipping and delivery", body: "Orders are shipped within 2 business days..." },
  { slug: "account/password", title: "Reset your password", body: "Use the Forgot password link on the login page..." },
  { slug: "general/about", title: "About CampusMart", body: "CampusMart is the campus marketplace..." },
];

export async function generateStaticParams() {
  return articles.map((a) => ({ slug: a.slug.split("/") }));
}

export default async function HelpArticlePage({ params, article }: { params: Promise<{ slug: string[] }>; article: any }) {
  const { slug } = await params;
  const path = slug.join("/");
  const a = articles.find((x) => x.slug === path);

  if (!a) {
    return <div className="py-12 px-4 max-w-3xl mx-auto text-center"><h1 className="text-3xl font-bold">Article not found</h1></div>;
  }

  return (
    <section className="py-12 px-4 max-w-3xl mx-auto">
      <nav className="text-sm text-muted-foreground mb-6">
        <a href="/help">Help centre</a>
        <span className="text-muted-foreground mx-1">/</span>
        <span>{a.title}</span>
      </nav>
      <h1 className="text-3xl font-bold mb-6">{a.title}</h1>
      <div className="prose text-muted-foreground max-w-none whitespace-pre-wrap">{a.body}</div>
    </section>
  );
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string[] }> }) {
  const { slug } = await params;
  const a = articles.find((x) => x.slug === slug.join("/"));
  return { title: a ? `${a.title} - Help Centre` : "Help article", description: a ? a.body.slice(0, 160) : undefined };
}
