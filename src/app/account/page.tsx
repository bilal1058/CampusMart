import { requireRole } from "@/lib/auth";
import { Role } from "@prisma/client";

export default async function AccountPage() {
  const session = await requireRole(["BUYER", "VENDOR", "ADMIN"]);

  return (
    <div className="max-w-4xl">
      <h1 className="text-3xl font-bold mb-6">Account overview</h1>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-card p-6 rounded-xl border border-border">
          <p className="text-sm text-muted-foreground">Name</p>
          <p className="text-xl font-semibold mt-1">{session.name}</p>
        </div>
        <div className="bg-card p-6 rounded-xl border border-border">
          <p className="text-sm text-muted-foreground">Email</p>
          <p className="text-xl font-semibold mt-1">{session.email}</p>
        </div>
        <div className="bg-card p-6 rounded-xl border border-border">
          <p className="text-sm text-muted-foreground">Role</p>
          <p className="text-xl font-semibold mt-1 capitalize">{session.role}</p>
        </div>
      </div>
    </div>
  );
}
