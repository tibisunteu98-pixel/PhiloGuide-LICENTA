"use client";

import { ReactNode } from "react";
import { RequirePermission } from "@/components/route-guards";

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <RequirePermission permission="admin:dashboard:read" fallbackPath="/login">
      {children}
    </RequirePermission>
  );
}
