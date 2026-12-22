"use client";

import { useEffect } from "react";

export default function CatalogueError({ error, reset }: { error: Error; reset: () => void }) {
  useEffect(() => {
    console.error("Catalogue error:", error);
  }, [error]);

  return (
    <div className="py-12 px-4 max-w-3xl mx-auto text-center">
      <h2 className="text-2xl font-bold mb-2">Something went wrong loading the catalogue.</h2>
      <button onClick={reset} className="mt-6 bg-campus text-white px-6 py-3 rounded-lg font-medium">
        Try again
      </button>
    </div>
  );
}
