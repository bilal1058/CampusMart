"use client";

import { useEffect } from "react";

export default function Template({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    // A template remounts on every navigation, unlike a layout. We use it here to log
    // a page-view event on each navigation and to trigger a per-page enter animation.
    // A layout would persist across navigation and would not remount, so it cannot
    // reliably fire a once-per-navigation page-view/animation hook.
    const t0 = performance.now();
    const handler = () => {
      const t1 = performance.now();
      console.log("[template] page-view logged", { path: location.pathname, durationMs: t1 - t0 });
    };
    window.addEventListener("pageshow", handler);
    return () => window.removeEventListener("pageshow", handler);
  }, []);

  return <div className="animate-in fade-in zoom-in duration-300">{children}</div>;
}
