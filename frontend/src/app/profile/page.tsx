import Link from "next/link";
import { desc, eq } from "drizzle-orm";
import { updateProfileAction } from "@/app/auth-actions";
import { requireUser } from "@/lib/auth-session";
import { hasPermission } from "@/lib/auth-roles";
import { db } from "@/lib/db/client";
import { recommendationHistory, userBooks } from "@/lib/db/schema";
import { sourceCatalog } from "@/data/sources";
import { BookCard } from "@/components/book-card";

export default async function ProfilePage({ searchParams }: PageProps<"/profile">) {
  const user = await requireUser();
  const state = await searchParams;
  const savedRows = db.select().from(userBooks).where(eq(userBooks.userId, user.id)).orderBy(desc(userBooks.updatedAt)).all();
  const historyRows = db.select().from(recommendationHistory).where(eq(recommendationHistory.userId, user.id)).orderBy(desc(recommendationHistory.firstRecommendedAt)).all();
  const catalog = new Map(sourceCatalog.map((source) => [source.id, source]));
  const saved = savedRows.flatMap((row) => { const source = catalog.get(row.sourceId); return source ? [{ row, source }] : []; });
  const history = historyRows.flatMap((row) => { const source = catalog.get(row.sourceId); return source ? [{ row, source }] : []; });
  const wantToRead = saved.filter(({ row }) => row.status === "want_to_read");
  const read = saved.filter(({ row }) => row.status === "read");

  return (
    <main className="min-h-screen bg-[radial-gradient(circle_at_top,#eef2ff,transparent_38%),#f8fafc] px-4 py-12 text-slate-900">
      <div className="mx-auto w-full max-w-5xl space-y-8 rounded-3xl border border-white bg-white/95 p-6 shadow-xl sm:p-9">
        <div className="flex items-start justify-between gap-3"><div><p className="text-xs font-semibold uppercase tracking-[0.22em] text-indigo-700">Cont PhiloGuide</p><h1 className="mt-2 text-3xl font-semibold">Profil utilizator</h1><p className="mt-1 text-sm text-slate-600">Date persistente in baza locala.</p></div><Link href="/" className="text-sm font-medium text-indigo-700 underline">Inapoi</Link></div>
        <section>
          <div className="grid gap-2 rounded-2xl border border-slate-200 bg-slate-50/80 p-5 text-sm"><p><b>Email:</b> {user.email}</p><p><b>Rol:</b> {user.role}</p><p><b>Acces rapoarte admin:</b> {hasPermission(user.role, "admin:dashboard:read") ? "da" : "nu"}</p></div>
          <form className="mt-5 space-y-3" action={updateProfileAction}><label className="block"><span className="mb-1 block text-sm font-medium">Nume afisat</span><input name="displayName" defaultValue={user.displayName} required maxLength={80} className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2.5 text-sm" /></label><button type="submit" className="rounded-xl bg-indigo-700 px-5 py-2.5 text-sm font-semibold text-white">Salveaza profilul</button>{state.saved === "1" ? <p className="text-sm text-green-700">Profil salvat.</p> : null}{state.error ? <p className="text-sm text-red-600">Numele trebuie sa aiba intre 1 si 80 de caractere.</p> : null}</form>
        </section>

        <section aria-labelledby="my-books-title">
          <h2 id="my-books-title" className="font-serif text-3xl font-semibold text-[#2f4557]">Cartile mele</h2>
          {saved.length === 0 ? <p className="mt-3 text-sm text-slate-500">Nu ai marcat inca nicio carte.</p> : null}
          <BookSection title="Vreau sa citesc" items={wantToRead} />
          <BookSection title="Citite" items={read} />
        </section>

        <section aria-labelledby="history-title">
          <h2 id="history-title" className="font-serif text-3xl font-semibold text-[#2f4557]">Istoric general</h2>
          <p className="mt-2 text-sm text-slate-600">Cartile recomandate sunt unice; se pastreaza prima intrebare care a condus la fiecare.</p>
          {history.length === 0 ? <p className="mt-3 text-sm text-slate-500">Istoricul este gol. Finalizeaza o analiza pentru a primi recomandari.</p> : (
            <ul className="mt-5 space-y-5">{history.map(({ row, source }) => <li key={row.id}><BookCard source={source} direction={source.direction} descriptionMode="editorial" trackingContext="profile" bookStatus={savedRows.find((item) => item.sourceId === source.id)?.status ?? null} allowRemove={savedRows.some((item) => item.sourceId === source.id)} /><p className="mt-2 rounded-xl bg-slate-50 px-4 py-3 text-sm text-slate-700"><b>Prima intrebare:</b> {row.firstQuestion}</p></li>)}</ul>
          )}
        </section>
      </div>
    </main>
  );
}

function BookSection({ title, items }: { title: string; items: Array<{ row: typeof userBooks.$inferSelect; source: (typeof sourceCatalog)[number] }> }) {
  if (items.length === 0) return null;
  return <section className="mt-6"><h3 className="text-lg font-semibold text-slate-800">{title}</h3><ul className="mt-3 space-y-4">{items.map(({ row, source }) => <li key={row.id}><BookCard source={source} direction={source.direction} descriptionMode="editorial" trackingContext="profile" bookStatus={row.status} allowRemove /></li>)}</ul></section>;
}
