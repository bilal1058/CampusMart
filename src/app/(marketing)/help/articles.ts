export interface HelpArticle {
  slug: string;
  category: string;
  title: string;
  body: string;
}

export const articles: HelpArticle[] = [
  {
    slug: "orders/shipping",
    category: "Orders",
    title: "Campus pickup & delivery",
    body: "When you reserve an item on CampusMart, stock is held for you immediately and an order is created with status RESERVED.\n\nThe student vendor will confirm your order and coordinate a convenient campus pickup spot (such as the library lawn, café, or department lobby). Pay directly upon inspection during pickup.",
  },
  {
    slug: "orders/refunds",
    category: "Orders",
    title: "Refunds and returns",
    body: "Because CampusMart connects students directly on campus, please inspect items carefully during pickup.\n\nIf an item arrives damaged or doesn't match the listing description, reach out to the vendor within 7 days of completing your order to arrange a return or replacement.",
  },
  {
    slug: "account/password",
    category: "Account",
    title: "Managing your account & password",
    body: "You can sign in with your registered campus email from the Log in page.\n\nDemo accounts are provided on the login screen for testing Buyer, Vendor, and Admin dashboards. Always sign out when using shared campus lab computers.",
  },
  {
    slug: "vendors/getting-started",
    category: "Vendors",
    title: "Selling on CampusMart",
    body: "Register a new account and choose the Vendor role. Your shop will be created in PENDING status until an administrator approves it.\n\nOnce approved, open the Vendor Dashboard to publish products with photos, prices in PKR, stock counts, and categories, and manage incoming reservations.",
  },
  {
    slug: "general/about",
    category: "General",
    title: "About CampusMart",
    body: "CampusMart is a multi-vendor campus marketplace built as an Advanced Web Technologies project using Next.js App Router, Prisma, SQLite, Tailwind CSS, and React Server Actions.\n\nIt supports buyers, student vendors, and platform administrators with real authentication, atomic stock reservations, wishlists, reviews, and full catalogue filtering.",
  },
];
