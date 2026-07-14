"use client";

import { createContext, ReactNode, useContext } from "react";
import type { SessionUser } from "@/lib/auth-session";
import { UserRole } from "@/lib/auth-roles";

type AuthContextValue = { user: SessionUser | null; role: UserRole };
const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children, user }: { children: ReactNode; user: SessionUser | null }) {
  return <AuthContext.Provider value={{ user, role: user?.role ?? "guest" }}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const value = useContext(AuthContext);
  if (!value) throw new Error("useAuth trebuie folosit in interiorul AuthProvider.");
  return value;
}
