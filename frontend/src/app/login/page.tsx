"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { UserRole } from "@/lib/auth-roles";
import { useAuth } from "@/components/auth-provider";

export default function LoginPage() {
  const router = useRouter();
  const { login } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<UserRole>("user");
  const [error, setError] = useState("");

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (!email.trim() || !password.trim()) {
      setError("Completeaza email si parola.");
      return;
    }
    if (role === "admin" && password !== "admin123") {
      setError("Pentru demo, parola de admin este admin123.");
      return;
    }
    login(email.trim(), role);
    router.push("/");
  }

  return (
    <main className="min-h-screen bg-[radial-gradient(circle_at_top,#eef2ff,transparent_38%),#f8fafc] px-4 py-12 text-slate-900 sm:py-20">
      <div className="mx-auto w-full max-w-md rounded-3xl border border-white bg-white/95 p-7 shadow-xl shadow-slate-200/60 sm:p-9">
        <p className="text-xs font-semibold uppercase tracking-[0.24em] text-indigo-700">PhiloGuide</p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight">Autentificare</h1>
        <p className="mt-2 text-sm leading-6 text-slate-600">
          Login simplificat pentru MVP (demo local).
        </p>

        <form className="mt-5 space-y-4" onSubmit={onSubmit}>
          <label className="block">
            <span className="mb-1 block text-sm font-medium">Email</span>
            <input
              type="email"
              className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2.5 text-sm outline-none focus:border-indigo-500 focus:bg-white focus:ring-4 focus:ring-indigo-100"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="nume@exemplu.ro"
            />
          </label>

          <label className="block">
            <span className="mb-1 block text-sm font-medium">Parola</span>
            <input
              type="password"
              className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2.5 text-sm outline-none focus:border-indigo-500 focus:bg-white focus:ring-4 focus:ring-indigo-100"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Parola ta"
            />
          </label>

          <label className="block">
            <span className="mb-1 block text-sm font-medium">Rol</span>
            <select
              className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2.5 text-sm outline-none focus:border-indigo-500 focus:bg-white focus:ring-4 focus:ring-indigo-100"
              value={role}
              onChange={(e) => setRole(e.target.value as UserRole)}
            >
              <option value="user">user</option>
              <option value="admin">admin</option>
            </select>
          </label>

          {error ? <p className="text-sm text-red-600">{error}</p> : null}

          <button
            type="submit"
            className="w-full rounded-xl bg-indigo-700 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-800"
          >
            Intra in cont
          </button>
        </form>

        <Link href="/" className="mt-5 inline-block text-sm font-medium text-indigo-700 underline decoration-indigo-200 underline-offset-4 hover:decoration-indigo-700">
          Inapoi la aplicatie
        </Link>
      </div>
    </main>
  );
}
