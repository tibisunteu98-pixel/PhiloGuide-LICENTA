import Link from "next/link";
import { desc, eq } from "drizzle-orm";
import { updateProfileAction } from "@/app/auth-actions";
import { requireUser } from "@/lib/auth-session";
import { db } from "@/lib/db/client";
import { recommendationHistory, userBooks } from "@/lib/db/schema";
import { sourceCatalog } from "@/data/sources";
import { ProfileBookCard } from "@/components/profile-book-card";
import { countFinalRecommendationsToday } from "@/lib/recommendation-store";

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
  const analysesToday = countFinalRecommendationsToday(db, user.id);
  const avatarInitial = user.role === "admin"
    ? "A"
    : user.displayName.trim().charAt(0).toLocaleUpperCase("ro-RO") || "U";
  const avatarStyle = user.role === "admin"
    ? "border-[#9b4f3f]/40 bg-[#f2ddd3] text-[#74392f]"
    : "border-[#405f78]/40 bg-[#dfe9ed] text-[#2f5268]";

  return (
    <main className="min-h-screen bg-[radial-gradient(circle_at_top,#eef2ff,transparent_38%),#f8fafc] px-4 py-12 text-slate-900">
      <div className="mx-auto w-full max-w-5xl space-y-8 rounded-3xl border border-white bg-white/95 p-6 shadow-xl sm:p-9">
        <div className="flex items-start justify-between gap-3"><div><p className="text-xs font-semibold uppercase tracking-[0.22em] text-indigo-700">Cont PhiloGuide</p><h1 className="mt-2 text-3xl font-semibold">Profilul utilizatorului</h1></div><Link href="/" className="inline-flex min-h-10 items-center text-sm font-medium text-indigo-700 underline">Inapoi</Link></div>
        <section className="rounded-2xl border border-[#d9c7ad] bg-[#fffdf8] p-5 shadow-sm sm:p-6" aria-label="Rezumat cont">
          <div className="grid gap-5 md:grid-cols-[auto_minmax(0,1fr)] md:items-start">
            <div className="flex min-w-0 items-center gap-4">
              <span className={`flex size-14 shrink-0 items-center justify-center rounded-full border text-lg font-bold ${avatarStyle}`} aria-label={user.role === "admin" ? "Cont administrator" : "Cont utilizator"}>{avatarInitial}</span>
              <div className="min-w-0">
                <p className="truncate font-semibold text-slate-900">{user.displayName}</p>
                <p className="truncate text-sm text-stone-600">{user.email}</p>
                <p className="mt-1 text-sm font-medium text-[#405f78]">Intrebari analizate astazi: {analysesToday}</p>
              </div>
            </div>
            <form className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-end" action={updateProfileAction}>
              <label className="block"><span className="mb-1 block text-sm font-medium">Nume afisat</span><input name="displayName" defaultValue={user.displayName} required maxLength={80} className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2.5 text-sm focus:border-indigo-600 focus:ring-2 focus:ring-indigo-100" /></label>
              <button type="submit" className="min-h-10 rounded-xl bg-indigo-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-800">Salveaza</button>
              {state.saved === "1" ? <p className="text-sm text-green-700 sm:col-span-2">Profil salvat.</p> : null}
              {state.error ? <p className="text-sm text-red-600 sm:col-span-2">Numele trebuie sa aiba intre 1 si 80 de caractere.</p> : null}
            </form>
          </div>
        </section>

        <section aria-labelledby="my-books-title">
          <h2 id="my-books-title" className="font-serif text-3xl font-semibold text-[#2f4557]">Cartile mele</h2>
          {saved.length === 0 ? <p className="mt-3 text-sm text-slate-500">Nu ai marcat inca nicio carte.</p> : null}
          <div className="mt-5 grid gap-6 lg:grid-cols-2">
            <BookSection title="Vreau sa citesc" items={wantToRead} />
            <BookSection title="Citite" items={read} />
          </div>
        </section>

        <section aria-labelledby="history-title">
          <h2 id="history-title" className="font-serif text-3xl font-semibold text-[#2f4557]">Istoric general</h2>
          {history.length === 0 ? <p className="mt-3 text-sm text-slate-500">Istoricul este gol. Finalizeaza o analiza pentru a primi recomandari.</p> : (
            <ul className="mt-5 space-y-4">{history.map(({ row, source }) => <li key={row.id}><ProfileBookCard source={source} variant="history" question={row.firstQuestion} status={savedRows.find((item) => item.sourceId === source.id)?.status ?? null} /></li>)}</ul>
          )}
        </section>
      </div>
    </main>
  );
}

function BookSection({ title, items }: { title: string; items: Array<{ row: typeof userBooks.$inferSelect; source: (typeof sourceCatalog)[number] }> }) {
  return <section className="min-w-0"><h3 className="text-lg font-semibold text-slate-800">{title}</h3>{items.length === 0 ? <p className="mt-3 rounded-xl border border-dashed border-stone-300 px-4 py-5 text-sm text-stone-500">Nicio carte in aceasta lista.</p> : <ul className="mt-3 space-y-3">{items.map(({ row, source }) => <li key={row.id}><ProfileBookCard source={source} variant="saved" status={row.status} /></li>)}</ul>}</section>;
}
