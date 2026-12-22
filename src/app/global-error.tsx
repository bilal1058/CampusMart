"use client";

import { useEffect } from "react";

export default function GlobalError({ error, reset }: { error: Error; reset: () => void }) {
  useEffect(() => {
    console.error("Global error boundary:", error);
  }, [error]);

  return (
    <html>
      <body className="p-12 text-center">
        <h2 className="text-2xl font-bold mb-2">Application error</h2>
        <button onClick={reset} className="mt-6 bg-campus text-white px-6 py-3 rounded-lg font-medium">
          Try again
        </button>
      </body>
    </html>
  );
}
