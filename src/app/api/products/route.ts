import { db } from "@/lib/db";
import { z } from "zod";

const querySchema = z.object({
  q: z.string().optional(),
  category: z.string().optional(),
  cursor: z.string().optional(),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const parsed = querySchema.safeParse(Object.fromEntries(searchParams.entries()));
  if (!parsed.success) return Response.json({ error: "Invalid query" }, { status: 400 });

  const { q, category, cursor, limit } = parsed.data;

  const products = await db.product.findMany({
    where: {
      status: "PUBLISHED",
      ...(q ? { OR: [{ title: { contains: q, mode: "insensitive" } }, { description: { contains: q, mode: "insensitive" } }] } : {}),
      ...(category ? { categoryId: category } : {}),
      ...(cursor ? { id: { gt: cursor } } : {}),
    },
    orderBy: { id: "asc" },
    take: limit + 1,
    select: { id: true, title: true, priceCents: true, stock: true, status: true },
  });

  let nextCursor: string | null = null;
  const results = products.slice(0, limit);
  if (products.length > limit) {
    nextCursor = results[results.length - 1].id;
  }

  return Response.json({ products, nextCursor });
}
