import Link from "next/link";
import { requireRole } from "@/lib/auth";
import { db } from "@/lib/db";
import { notFound } from "next/navigation";
import { formatPrice, formatDate, statusBadgeClasses } from "@/lib/format";
import { ArrowLeft } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function OrderDetailPage({
  params,
}: {
  params: Promise<{ orderId: string }>;
}) {
  const session = await requireRole(["BUYER", "VENDOR", "ADMIN"]);
  const { orderId } = await params;
  const order = await db.order.findUnique({
    where: { id: orderId },
    include: {
      items: { include: { product: { include: { images: { take: 1 } } } } },
      buyer: true,
      vendor: true,
    },
  });

  if (!order || (session.role !== "ADMIN" && order.buyerId !== session.userId)) {
    notFound();
  }

  return (
    <div className="space-y-6 max-w-3xl">
      <Link
        href="/account/orders"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-campus hover:underline"
      >
        <ArrowLeft className="h-4 w-4" /> Back to orders
      </Link>

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Order #{order.id.startsWith("ord_") ? order.id.slice(-6) : order.id.slice(0, 8)}</h1>
          <p className="text-sm text-muted-foreground mt-1">Placed on {formatDate(order.createdAt)}</p>
        </div>
        <span className={`px-3 py-1 rounded-full text-xs font-semibold ${statusBadgeClasses(order.status)}`}>
          {order.status}
        </span>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div>
          <p className="text-xs font-medium text-slate-400 uppercase">Buyer</p>
          <p className="font-semibold text-slate-900 mt-1">{order.buyer.name}</p>
        </div>
        <div>
          <p className="text-xs font-medium text-slate-400 uppercase">Vendor</p>
          <p className="font-semibold text-slate-900 mt-1">{order.vendor?.name || "CampusMart"}</p>
        </div>
        <div>
          <p className="text-xs font-medium text-slate-400 uppercase">Total</p>
          <p className="text-xl font-bold text-campus mt-0.5">{formatPrice(order.totalCents)}</p>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
        <h2 className="text-lg font-bold text-slate-900">Order items</h2>
        <ul className="divide-y divide-slate-100">
          {order.items.map((item) => (
            <li key={item.id} className="flex items-center justify-between gap-4 py-3 first:pt-0 last:pb-0">
              <div className="flex items-center gap-3 min-w-0">
                <div className="h-14 w-14 shrink-0 rounded-xl bg-slate-100 overflow-hidden">
                  {item.product.images[0]?.url && (
                    <img
                      src={item.product.images[0].url}
                      alt={item.product.title}
                      className="h-full w-full object-cover"
                    />
                  )}
                </div>
                <div className="min-w-0">
                  <Link
                    href={`/products/${item.productId}`}
                    className="font-semibold text-slate-900 hover:text-campus truncate block"
                  >
                    {item.product.title}
                  </Link>
                  <p className="text-xs text-slate-500">Qty: {item.quantity}</p>
                </div>
              </div>
              <p className="font-semibold text-slate-900 whitespace-nowrap">
                {formatPrice(item.unitPriceCents * item.quantity)}
              </p>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
