import { ReactNode } from "react";
import { requirePermission } from "@/lib/auth-session";

export default async function AdminLayout({ children }: { children: ReactNode }) {
  await requirePermission("admin:dashboard:read");
  return children;
}
