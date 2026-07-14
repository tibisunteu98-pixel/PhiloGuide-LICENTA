import Link from "next/link";
import { loginAction } from "@/app/auth-actions";
import { getCurrentUser } from "@/lib/auth-session";
import { redirect } from "next/navigation";

export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  if (await getCurrentUser()) redirect("/");
  const error = (await searchParams).error;
  return (
    <main className="min-h-screen bg-[radial-gradient(circle_at_top,#eef2ff,transparent_38%),#f8fafc] px-4 py-12 text-slate-900 sm:py-20">
      <div className="mx-auto w-full max-w-md rounded-3xl border border-white bg-white/95 p-7 shadow-xl shadow-slate-200/60 sm:p-9">
        <p className="text-xs font-semibold uppercase tracking-[0.24em] text-indigo-700">PhiloGuide</p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight">Autentificare</h1>
        <p className="mt-2 text-sm leading-6 text-slate-600">Sesiune securizata si persistenta locala.</p>
        <form className="mt-5 space-y-4" action={loginAction}>
          <label className="block"><span className="mb-1 block text-sm font-medium">Email</span><input name="email" type="email" required autoComplete="email" className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2.5 text-sm" /></label>
          <label className="block"><span className="mb-1 block text-sm font-medium">Parola</span><input name="password" type="password" required minLength={8} autoComplete="current-password" className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2.5 text-sm" /></label>
          {error === "credentials" ? <p className="text-sm text-red-600">Email sau parola incorecta.</p> : null}
          {error === "rate" ? <p className="text-sm text-red-600">Prea multe incercari. Incearca din nou mai tarziu.</p> : null}
          <button type="submit" className="w-full rounded-xl bg-indigo-700 px-4 py-2.5 text-sm font-semibold text-white">Intra in cont</button>
        </form>
        <Link href="/" className="mt-5 inline-block text-sm font-medium text-indigo-700 underline">Inapoi la aplicatie</Link>
      </div>
    </main>
  );
}
