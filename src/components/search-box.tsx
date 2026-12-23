"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Input } from "@/components/ui/input";
import { Search } from "lucide-react";

export function SearchBox() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [query, setQuery] = useState(searchParams.get("q") || "");
  const debounceTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    setQuery(searchParams.get("q") || "");
  }, [searchParams]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setQuery(value);
    if (debounceTimer.current) clearTimeout(debounceTimer.current);
    debounceTimer.current = setTimeout(() => {
      const params = new URLSearchParams(searchParams.toString());
      if (value.trim()) params.set("q", value.trim());
      else params.delete("q");
      params.delete("page");
      router.replace(`/products${params.toString() ? `?${params.toString()}` : ""}`, { scroll: false });
    }, 300);
  };

  return (
    <div className="relative w-full max-w-md">
      <div className="absolute left-3 top-3">
        <Search className="h-4 w-4 text-muted-foreground" />
      </div>
      <Input
        placeholder="Search products…"
        value={query}
        onChange={handleChange}
        className="pl-10"
        aria-label="Search products"
      />
    </div>
  );
}
