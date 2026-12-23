"use server";

import { db } from "@/lib/db";
import { requireRole } from "@/lib/auth";
import { revalidatePath } from "next/cache";

export async function updateVendorStatusAction(formData: FormData) {
  await requireRole(["ADMIN"]);
  const vendorId = String(formData.get("vendorId") ?? "");
  const status = String(formData.get("status") ?? "");
  if (!vendorId || !["PENDING", "APPROVED", "SUSPENDED"].includes(status)) return;

  await db.vendor.update({
    where: { id: vendorId },
    data: { status },
  });

  revalidatePath("/admin/vendors");
  revalidatePath("/admin");
  revalidatePath("/vendors");
}
