import { requireRole } from "@/lib/auth";
import { db } from "@/lib/db";

export default async function AdminVendorsPage() {
  await requireRole(["ADMIN"]);
  const vendors = await db.vendor.findMany({ include: { owner: true } });

  return (
    <div>
      <h1 className="text-3xl font-bold mb-6">Vendor moderation</h1>
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-border">
              <th className="pb-3 text-sm font-medium text-muted-foreground">Vendor</th>
              <th className="pb-3 text-sm font-medium text-muted-foreground">Owner</th>
              <th className="pb-3 text-sm font-medium text-muted-foreground">Status</th>
            </tr>
          </thead>
          <tbody>
            {vendors.map((v) => (
              <tr key={v.id} className="border-b border-border last:border-0">
                <td className="py-4 font-medium">{v.name}</td>
                <td className="py-4 text-muted-foreground">{v.owner.name}</td>
                <td className="py-4">{v.status}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
