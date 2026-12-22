import { requireRole } from "@/lib/auth";
import { db } from "@/lib/db";
import { notFound } from "next/navigation";

export default async function OrderDetailPage({
  params,
}: {
  params: Promise<{ orderId: string }>;
}) {
  const session = await requireRole(["BUYER", "VENDOR", "ADMIN"]);
  const { orderId } = await params;
  const order = await db.order.findUnique({
    where: { id: orderId },
    include: { items: { include: { product: true } }, buyer: true },
  });

  if (!order || (session.role !== "ADMIN" && order.buyerId !== session.userId)) {
    notFound();
  }

  return (
    <div className="max-w-3xl">
      <h1 className="text-3xl font-bold mb-6">Order #{order.id.slice(0, 8)}</h1>
      <div className="bg-card p-6 rounded-xl border border-border mb-6">
        <p className="text-sm text-muted-foreground">Buyer</p>
        <p className="text-lg font-semibold">{order.buyer.name}</p>
        <p className="text-sm text-muted-foreground">Status</p>
        <p className="text-lg font-semibold">{order.status}</p>
        <p className="text-sm text-muted-foreground">Total</p>
        <p className="text-lg font-bold text-campus">Rs. {(order.totalCents / 100).toFixed(2)}</p>
      </div>
      <h2 className="text-xl font-bold mb-4">Items</h2>
      <ul className="space-y-3">
        {order.items.map((item) => (
          <li key={item.id} className="flex justify-between items-center border-b pb-2">
            <div>
              <p className="font-medium">{item.product.title}</p>
              <p className="text-sm text-muted-foreground">x {item.quantity}</p>
            </div>
            <p className="font-medium">Rs. {(item.unitPriceCents * item.quantity / 100).toFixed(2)}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}
