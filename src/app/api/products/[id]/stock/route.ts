import { db } from "@/lib/db";

export const dynamic = "force-dynamic"; // stock must not be cached

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const product = await db.product.findUnique({
    where: { id },
    select: { id: true, stock: true, status: true },
  });
  if (!product) return Response.json({ error: "Not found" }, { status: 404 });
  return Response.json({ id: product.id, stock: product.stock, status: product.status });
}
