import Link from "next/link";
import { db } from "@/lib/db/client";
import { getAdminReport, reportPeriod, type ReportRange } from "@/lib/admin-report";
import { sourceCatalog } from "@/data/sources";

const labels: Record<ReportRange, string> = { "7d": "7 zile", "30d": "30 zile", "90d": "90 zile", all: "Tot timpul" };
const directionLabels = new Map([
  ["existentialism_absurd", "Existentialism si absurd"], ["stoicism", "Stoicism"], ["free_will_determinism", "Liber arbitru si determinism"], ["deontology", "Deontologie"], ["consequentialism", "Consecintialism"], ["virtue_ethics", "Etica virtutii"], ["skepticism_knowledge", "Scepticism si cunoastere"], ["justice_social_liberty", "Dreptate si libertate sociala"], ["general_ethics", "Etica generala · arie editoriala"],
]);

export default async function AdminReportsPage({ searchParams }: PageProps<"/admin/reports">) {
  const params = await searchParams;
  const period = reportPeriod(typeof params.range === "string" ? params.range : undefined);
  const report = getAdminReport(db, period);
  const catalog = new Map(sourceCatalog.map((source) => [source.id, source]));
  return (
    <main className="min-h-screen bg-[radial-gradient(circle_at_top,#eef2ff,transparent_38%),#f8fafc] px-4 py-12 text-slate-900">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 rounded-3xl border border-white bg-white/95 p-6 shadow-xl sm:p-9">
        <header className="flex flex-col justify-between gap-4 sm:flex-row"><div><p className="text-xs font-semibold uppercase tracking-[0.22em] text-indigo-700">PhiloGuide · date persistente reale</p><h1 className="mt-2 text-3xl font-semibold">Rapoarte administrative</h1><p className="mt-1 text-sm text-slate-600">Interval UTC: {period.from.toLocaleDateString("ro-RO")} – {period.to.toLocaleDateString("ro-RO")}. Evenimentele M7 există numai după activarea migrării.</p></div><Link href="/" className="text-sm text-indigo-700 underline">Inapoi</Link></header>
        <nav className="flex flex-wrap gap-2" aria-label="Perioada raportului">{(Object.keys(labels) as ReportRange[]).map((key) => <Link key={key} href={`/admin/reports?range=${key}`} className={`rounded-full px-4 py-2 text-sm font-semibold ${period.key === key ? "bg-indigo-700 text-white" : "border border-slate-300 bg-white text-slate-700"}`}>{labels[key]}</Link>)}</nav>
        <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4"><Stat label="Conturi totale (snapshot)" value={report.totalAccounts} /><Stat label="Conturi create in interval" value={report.accountsCreated} /><Stat label="Analize finale (events M7)" value={report.totalFinalAnalyses} /><Stat label="Analize autentificate" value={report.authenticatedFinalAnalyses} /><Stat label="Utilizatori autentificati activi" value={report.activeAuthenticatedUsers} /><Stat label="Recomandari generate · autentificat" value={report.generatedRecommendations} /><Stat label="Carti noi distincte/user · autentificat" value={report.newDistinctRecommendations} /><Stat label="Deschideri surse externe" value={report.outboundOpens} /></section>
        <section className="grid gap-4 lg:grid-cols-2"><Panel title="Directii · analize finale M7"><Rows rows={report.directions.map((item) => ({ label: item.direction ? directionLabels.get(item.direction) ?? item.direction : "Necunoscut", value: item.value }))} />{report.unknownLegacyRuns ? <p className="mt-3 text-xs text-slate-500">Run-uri autentificate legacy fara directie: {report.unknownLegacyRuns}</p> : null}</Panel><Panel title="Top carti · aparitii in recomandari"><Rows rows={report.topBooks.map((item) => ({ label: catalog.get(item.sourceId)?.title ?? `Sursa indisponibila in catalog (${item.sourceId})`, value: item.value }))} /></Panel></section>
        <section className="grid gap-4 lg:grid-cols-2"><Panel title="Cartile mele · snapshot curent"><Rows rows={[{ label: "Vreau sa citesc", value: report.wantToRead }, { label: "Citite", value: report.read }]} /><p className="mt-3 text-xs text-slate-500">Schimbari sau eliminari in interval: {report.statusChanges}</p></Panel><Panel title="Telemetrie pagini · semnal client"><p className="mb-3 text-xs text-amber-800">Allowlist si deduplicare UUID; poate fi automatizata si nu este KPI comercial.</p><Rows rows={report.pageViews.map((item) => ({ label: item.route ?? "Necunoscut", value: item.value }))} /></Panel></section>
        <section className="rounded-2xl border border-amber-300 bg-amber-50 p-5"><h2 className="font-semibold text-amber-950">Conversii comerciale indisponibile</h2><p className="mt-2 text-sm text-amber-900">Cumparari atribuite: indisponibil. Venit/comision: indisponibil. Linkurile deschid surse editoriale; nu exista contract afiliat, callback semnat sau date reconciliabile de la un partener.</p></section>
      </div>
    </main>
  );
}

function Stat({ label, value }: { label: string; value: number }) { return <div className="rounded-xl border border-slate-200 bg-slate-50 p-4"><p className="text-xs font-medium uppercase tracking-wide text-slate-500">{label}</p><p className="mt-2 text-2xl font-semibold">{value}</p></div>; }
function Panel({ title, children }: { title: string; children: React.ReactNode }) { return <section className="rounded-2xl border border-slate-200 p-5"><h2 className="font-semibold text-slate-900">{title}</h2><div className="mt-3">{children}</div></section>; }
function Rows({ rows }: { rows: Array<{ label: string; value: number }> }) { return rows.length ? <ul className="space-y-2 text-sm">{rows.map((row) => <li key={row.label} className="flex justify-between gap-4"><span>{row.label}</span><b>{row.value}</b></li>)}</ul> : <p className="text-sm text-slate-500">Nu exista date in interval.</p>; }
