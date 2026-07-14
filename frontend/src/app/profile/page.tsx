import Link from "next/link";
import { updateProfileAction } from "@/app/auth-actions";
import { requireUser } from "@/lib/auth-session";
import { hasPermission } from "@/lib/auth-roles";

export default async function ProfilePage({ searchParams }: PageProps<"/profile">) {
  const user = await requireUser();
  const state = await searchParams;
  return (
    <main className="min-h-screen bg-[radial-gradient(circle_at_top,#eef2ff,transparent_38%),#f8fafc] px-4 py-12 text-slate-900">
      <div className="mx-auto w-full max-w-3xl rounded-3xl border border-white bg-white/95 p-6 shadow-xl sm:p-9">
        <div className="flex items-start justify-between gap-3"><div><p className="text-xs font-semibold uppercase tracking-[0.22em] text-indigo-700">Cont PhiloGuide</p><h1 className="mt-2 text-3xl font-semibold">Profil utilizator</h1><p className="mt-1 text-sm text-slate-600">Date persistente in baza locala.</p></div><Link href="/" className="text-sm font-medium text-indigo-700 underline">Inapoi</Link></div>
        <div className="mt-7 grid gap-2 rounded-2xl border border-slate-200 bg-slate-50/80 p-5 text-sm"><p><b>Email:</b> {user.email}</p><p><b>Rol:</b> {user.role}</p><p><b>Acces rapoarte admin:</b> {hasPermission(user.role, "admin:dashboard:read") ? "da" : "nu"}</p></div>
        <form className="mt-5 space-y-3" action={updateProfileAction}><label className="block"><span className="mb-1 block text-sm font-medium">Nume afisat</span><input name="displayName" defaultValue={user.displayName} required maxLength={80} className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2.5 text-sm" /></label><button type="submit" className="rounded-xl bg-indigo-700 px-5 py-2.5 text-sm font-semibold text-white">Salveaza profilul</button>{state.saved === "1" ? <p className="text-sm text-green-700">Profil salvat.</p> : null}{state.error ? <p className="text-sm text-red-600">Numele trebuie sa aiba intre 1 si 80 de caractere.</p> : null}</form>
      </div>
    </main>
  );
}
