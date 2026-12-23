import { requireRole } from "@/lib/auth";
import { db } from "@/lib/db";
import { statusBadgeClasses } from "@/lib/format";
import { updateVendorStatusAction } from "@/app/admin/actions";

export const dynamic = "force-dynamic";

export default async function AdminVendorsPage() {
  await requireRole(["ADMIN"]);
  const vendors = await db.vendor.findMany({
    include: { owner: { select: { name: true, email: true } }, _count: { select: { products: true } } },
    orderBy: [{ status: "asc" }, { createdAt: "desc" }],
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-slate-900">Vendor moderation</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Approve new student shops or suspend inactive accounts
        </p>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50/70">
              <th className="py-3.5 px-5 text-xs font-semibold uppercase tracking-wider text-slate-500">Vendor</th>
              <th className="py-3.5 px-5 text-xs font-semibold uppercase tracking-wider text-slate-500">Owner</th>
              <th className="py-3.5 px-5 text-xs font-semibold uppercase tracking-wider text-slate-500 text-center">Products</th>
              <th className="py-3.5 px-5 text-xs font-semibold uppercase tracking-wider text-slate-500">Status</th>
              <th className="py-3.5 px-5 text-xs font-semibold uppercase tracking-wider text-slate-500 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {vendors.map((v) => (
              <tr key={v.id} className="hover:bg-slate-50/60 transition-colors">
                <td className="py-3.5 px-5 font-semibold text-slate-900">{v.name}</td>
                <td className="py-3.5 px-5 text-sm text-slate-600">
                  <div>{v.owner.name}</div>
                  <div className="text-xs text-slate-400">{v.owner.email}</div>
                </td>
                <td className="py-3.5 px-5 text-center text-sm text-slate-700">{v._count.products}</td>
                <td className="py-3.5 px-5">
                  <span className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-medium ${statusBadgeClasses(v.status)}`}>
                    {v.status}
                  </span>
                </td>
                <td className="py-3.5 px-5">
                  <div className="flex items-center justify-end gap-2">
                    {v.status !== "APPROVED" && (
                      <form action={updateVendorStatusAction}>
                        <input type="hidden" name="vendorId" value={v.id} />
                        <input type="hidden" name="status" value="APPROVED" />
                        <button
                          type="submit"
                          className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-emerald-700"
                        >
                          Approve
                        </button>
                      </form>
                    )}
                    {v.status !== "SUSPENDED" && (
                      <form action={updateVendorStatusAction}>
                        <input type="hidden" name="vendorId" value={v.id} />
                        <input type="hidden" name="status" value="SUSPENDED" />
                        <button
                          type="submit"
                          className="rounded-lg border border-rose-200 px-3 py-1.5 text-xs font-medium text-rose-600 hover:bg-rose-50"
                        >
                          Suspend
                        </button>
                      </form>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
