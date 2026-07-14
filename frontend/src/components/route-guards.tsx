"use client";

import { ReactNode, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Permission, UserRole, hasPermission } from "@/lib/auth-roles";
import { useAuth } from "@/components/auth-provider";

export function RequirePermission({
  permission,
  children,
  fallbackPath = "/login",
}: {
  permission: Permission;
  children: ReactNode;
  fallbackPath?: string;
}) {
  const router = useRouter();
  const { role, hydrated } = useAuth();

  useEffect(() => {
    if (!hydrated) return;
    if (!hasPermission(role, permission)) {
      router.replace(fallbackPath);
    }
  }, [hydrated, role, permission, fallbackPath, router]);

  if (!hydrated) {
    return (
      <main className="min-h-screen bg-slate-50 px-4 py-10">
        <div className="mx-auto max-w-3xl rounded-2xl border border-slate-200 bg-white p-6 text-sm text-slate-700">
          Se verifică permisiunile...
        </div>
      </main>
    );
  }

  if (!hasPermission(role, permission)) return null;
  return <>{children}</>;
}

export function RequireRole({
  roles,
  children,
  fallbackPath = "/login",
}: {
  roles: UserRole[];
  children: ReactNode;
  fallbackPath?: string;
}) {
  const router = useRouter();
  const { role, hydrated } = useAuth();

  useEffect(() => {
    if (!hydrated) return;
    if (!roles.includes(role)) {
      router.replace(fallbackPath);
    }
  }, [hydrated, role, roles, fallbackPath, router]);

  if (!hydrated) {
    return (
      <main className="min-h-screen bg-slate-50 px-4 py-10">
        <div className="mx-auto max-w-3xl rounded-2xl border border-slate-200 bg-white p-6 text-sm text-slate-700">
          Se verifică rolul utilizatorului...
        </div>
      </main>
    );
  }

  if (!roles.includes(role)) return null;
  return <>{children}</>;
}
