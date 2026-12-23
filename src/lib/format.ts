export function formatPrice(priceCents: number): string {
  const amount = Math.round(priceCents / 100);
  // Deterministic comma formatting (avoids locale-dependent SSR/client mismatch)
  return `Rs. ${amount.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",")}`;
}

export function formatDate(value: string | Date): string {
  return new Date(value).toISOString().slice(0, 10);
}

export function capitalize(value: string): string {
  if (!value) return "";
  return value.charAt(0).toUpperCase() + value.slice(1).toLowerCase();
}

export function statusBadgeClasses(status: string): string {
  switch (status) {
    case "PUBLISHED":
    case "APPROVED":
    case "COMPLETED":
      return "bg-emerald-50 text-emerald-700 border border-emerald-200";
    case "RESERVED":
      return "bg-sky-50 text-sky-700 border border-sky-200";
    case "CONFIRMED":
      return "bg-indigo-50 text-indigo-700 border border-indigo-200";
    case "PENDING":
    case "DRAFT":
      return "bg-amber-50 text-amber-700 border border-amber-200";
    case "CANCELLED":
    case "SUSPENDED":
      return "bg-rose-50 text-rose-700 border border-rose-200";
    default:
      return "bg-slate-100 text-slate-700 border border-slate-200";
  }
}
