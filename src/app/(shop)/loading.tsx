import { Skeleton } from "@/components/ui/skeleton";

export default function CatalogueLoading() {
  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
      {Array.from({ length: 8 }).map((_, i) => (
        <div key={i} className="rounded-xl border border-border p-4 flex flex-col h-full space-y-3">
          <div className="aspect-square bg-muted rounded-lg animate-pulse" />
          <div className="h-4 bg-muted rounded animate-pulse" style={{ width: "70%" }} />
          <div className="h-4 bg-muted rounded animate-pulse" style={{ width: "40%" }} />
          <div className="h-4 bg-muted rounded animate-pulse" style={{ width: "60%" }} />
        </div>
      ))}
    </div>
  );
}

import { Skeleton } from "@/components/ui/skeleton";
