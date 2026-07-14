"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

export function PageViewTelemetry() {
  const pathname = usePathname();
  useEffect(() => {
    void fetch("/api/telemetry/page-view", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ route: pathname, viewId: crypto.randomUUID() }), keepalive: true });
  }, [pathname]);
  return null;
}
