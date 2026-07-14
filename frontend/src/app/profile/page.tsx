"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { useAuth } from "@/components/auth-provider";
import { hasPermission } from "@/lib/auth-roles";
import { RequireRole } from "@/components/route-guards";

function ProfileContent() {
  const { user, role, updateProfile } = useAuth();
  const [displayName, setDisplayName] = useState(user?.displayName ?? "");
  const [saved, setSaved] = useState(false);

  function onSave(e: FormEvent) {
    e.preventDefault();
    updateProfile({ displayName: displayName.trim() || "Utilizator" });
    setSaved(true);
    setTimeout(() => setSaved(false), 1500);
  }

  return (
    <main className="min-h-screen bg-[radial-gradient(circle_at_top,#eef2ff,transparent_38%),#f8fafc] px-4 py-12 text-slate-900">
      <div className="mx-auto w-full max-w-3xl rounded-3xl border border-white bg-white/95 p-6 shadow-xl shadow-slate-200/60 sm:p-9">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-indigo-700">Cont PhiloGuide</p>
            <h1 className="mt-2 text-3xl font-semibold tracking-tight">Profil utilizator</h1>
            <p className="mt-1 text-sm text-slate-600">Gestionezi datele de sesiune pentru MVP.</p>
          </div>
          <Link href="/" className="text-sm font-medium text-indigo-700 underline underline-offset-4">Inapoi</Link>
        </div>

        <div className="mt-7 grid gap-2 rounded-2xl border border-slate-200 bg-slate-50/80 p-5 text-sm">
          <p><b>Email:</b> {user?.email}</p>
          <p><b>Rol:</b> {role}</p>
          <p><b>Acces rapoarte admin:</b> {hasPermission(role, "admin:dashboard:read") ? "da" : "nu"}</p>
        </div>

        <form className="mt-5 space-y-3" onSubmit={onSave}>
          <label className="block">
            <span className="mb-1 block text-sm font-medium">Nume afisat</span>
            <input
              className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2.5 text-sm outline-none focus:border-indigo-500 focus:bg-white focus:ring-4 focus:ring-indigo-100"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              placeholder="Numele tau"
            />
          </label>

          <button
            type="submit"
            className="rounded-xl bg-indigo-700 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-800"
          >
            Salveaza profilul
          </button>

          {saved ? <p className="text-sm text-green-700">Profil salvat.</p> : null}
        </form>
      </div>
    </main>
  );
}

export default function ProfilePage() {
  return (
    <RequireRole roles={["user", "admin"]} fallbackPath="/login">
      <ProfileContent />
    </RequireRole>
  );
}
