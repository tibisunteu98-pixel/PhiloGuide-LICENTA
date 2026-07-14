"use client";

import {
  createContext,
  ReactNode,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { UserRole } from "@/lib/auth-roles";

type SessionUser = {
  email: string;
  role: UserRole;
  displayName?: string;
};

type AuthContextValue = {
  user: SessionUser | null;
  role: UserRole;
  hydrated: boolean;
  login: (email: string, role: UserRole) => void;
  logout: () => void;
  updateProfile: (data: { displayName: string }) => void;
};

const STORAGE_KEY = "philo_auth_session_v1";

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<SessionUser | null>(null);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    queueMicrotask(() => {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        setHydrated(true);
        return;
      }
      try {
        const parsed = JSON.parse(raw) as SessionUser;
        if (parsed?.email && parsed?.role) setUser(parsed);
      } catch {
        localStorage.removeItem(STORAGE_KEY);
      } finally {
        setHydrated(true);
      }
    });
  }, []);

  function login(email: string, role: UserRole) {
    const next = { email, role, displayName: email.split("@")[0] };
    setUser(next);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  }

  function logout() {
    setUser(null);
    localStorage.removeItem(STORAGE_KEY);
  }

  function updateProfile(data: { displayName: string }) {
    setUser((prev) => {
      if (!prev) return prev;
      const next = { ...prev, displayName: data.displayName };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      return next;
    });
  }

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      role: user?.role ?? "guest",
      hydrated,
      login,
      logout,
      updateProfile,
    }),
    [user, hydrated],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth trebuie folosit in interiorul AuthProvider.");
  }
  return ctx;
}
