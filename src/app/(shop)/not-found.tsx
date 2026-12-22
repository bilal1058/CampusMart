import Link from "next/link";

export default function ShopNotFound() {
  return (
    <div className="py-12 px-4 max-w-3xl mx-auto text-center">
      <h1 className="text-3xl font-bold mb-4">Page not found</h1>
      <p className="text-muted-foreground mb-6">The page you are looking for does not exist.</p>
      <Link href="/" className="bg-campus text-white px-6 py-3 rounded-lg font-medium">Go home</Link>
    </div>
  );
}
