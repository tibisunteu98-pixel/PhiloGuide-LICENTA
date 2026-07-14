"use client";

import Link from "next/link";
import { hasPermission } from "@/lib/auth-roles";
import { useAuth } from "@/components/auth-provider";
import { getAnalytics, trackPageView } from "@/lib/analytics-local";
import { useEffect, useState } from "react";

export default function AdminReportsPage() {
  const { role } = useAuth();
  const [, setRefreshTick] = useState(0);
  const [eventNote, setEventNote] = useState("");

  useEffect(() => {
    trackPageView("/admin/reports");
  }, []);

  const metrics = getAnalytics();
  const canReadReports = hasPermission(role, "admin:dashboard:read");

  const avgSessionMinutes =
    metrics.sessionCount > 0
      ? Math.round((metrics.totalSessionMinutes / metrics.sessionCount) * 10) / 10
      : 0;
  const affiliateCtr =
    metrics.recommendationViews > 0
      ? Math.round((metrics.affiliateClicks / metrics.recommendationViews) * 100)
      : 0;
  const purchaseConversionRate =
    metrics.affiliateClicks > 0
      ? Math.round((metrics.purchasesAttributed / metrics.affiliateClicks) * 100)
      : 0;
  const estimatedAffiliateRevenueEur = metrics.purchasesAttributed * 6.8;
  const topPages = Object.entries(metrics.pageViews)
    .map(([path, visits]) => ({ path, visits }))
    .sort((a, b) => b.visits - a.visits)
    .slice(0, 5);

  function onRefresh() {
    setRefreshTick((x) => x + 1);
    setEventNote("Datele au fost actualizate.");
    setTimeout(() => setEventNote(""), 1200);
  }

  if (!canReadReports) {
    return (
      <main className="min-h-screen bg-[radial-gradient(circle_at_top,#eef2ff,transparent_38%),#f8fafc] px-4 py-12">
        <div className="mx-auto max-w-3xl rounded-3xl border border-white bg-white p-7 shadow-xl shadow-slate-200/60">
          <h1 className="text-xl font-semibold text-slate-900">Admin Reports</h1>
          <p className="mt-3 text-sm text-slate-700">
            Acces interzis pentru rolul curent: <b>{role}</b>.
          </p>
          <p className="mt-2 text-sm text-slate-600">
            Intra pe pagina de login si autentifica-te cu rolul <code>admin</code>.
          </p>
          <Link href="/" className="mt-4 inline-block text-sm text-blue-700 underline">
            Inapoi la pagina principala
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[radial-gradient(circle_at_top,#eef2ff,transparent_38%),#f8fafc] px-4 py-12 text-slate-900">
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-6 rounded-3xl border border-white bg-white/95 p-6 shadow-xl shadow-slate-200/60 sm:p-9">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-indigo-700">PhiloGuide</p>
            <h1 className="mt-2 text-3xl font-semibold tracking-tight">Rapoarte administrative</h1>
            <p className="text-sm text-slate-600">
              Rol activ: <b>{role}</b> - Perioada: sesiunea curenta (date locale)
            </p>
          </div>
          <div className="flex items-center gap-3">
            <button
              type="button"
              className="cursor-pointer text-sm text-blue-700 underline"
              onClick={onRefresh}
            >
              Refresh date
            </button>
            <Link href="/" className="text-sm text-blue-700 underline">
              Inapoi
            </Link>
          </div>
        </div>
        {eventNote ? <p className="text-sm text-green-700">{eventNote}</p> : null}

        <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard label="Vizite totale" value={metrics.totalVisits} />
          <StatCard label="Utilizatori unici" value={metrics.uniqueUsers} />
          <StatCard label="Cereri analiza" value={metrics.analysisRequests} />
          <StatCard label="Durata medie sesiune" value={`${avgSessionMinutes} min`} />
        </section>

        <section className="rounded-xl border border-slate-200 p-4">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-700">
            Conversie carti (affiliate)
          </h2>
          <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            <StatCard label="Vizualizari recomandari" value={metrics.recommendationViews} />
            <StatCard label="Clickuri affiliate" value={metrics.affiliateClicks} />
            <StatCard label="Cumparari atribuite" value={metrics.purchasesAttributed} />
            <StatCard label="CTR affiliate" value={`${affiliateCtr}%`} />
            <StatCard label="Rata conversie cumparare" value={`${purchaseConversionRate}%`} />
            <StatCard
              label="Venit estimat comision"
              value={`${estimatedAffiliateRevenueEur.toFixed(2)} EUR`}
            />
          </div>
        </section>

        <section className="rounded-xl border border-slate-200 p-4">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-700">
            Fluxuri utilizatori (referinta)
          </h2>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm">
            <li>Landing page - Introducere intrebare - Analiza</li>
            <li>Landing page - Inapoi la editare intrebare - Analiza</li>
            <li>Landing page - Iesire</li>
            <li>Recomandare carte vizualizata - Click link afiliat - Achizitie</li>
          </ul>
        </section>

        <section className="rounded-xl border border-slate-200 p-4">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-700">
            Top pagini
          </h2>
          <ul className="mt-2 space-y-2 text-sm">
            {topPages.length === 0 ? (
              <li>Nu exista date inca.</li>
            ) : (
              topPages.map((p) => (
                <li key={p.path} className="flex items-center justify-between">
                  <span>{p.path}</span>
                  <b>{p.visits} vizite</b>
                </li>
              ))
            )}
          </ul>
        </section>
      </div>
    </main>
  );
}

function StatCard({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
      <p className="text-xs font-medium uppercase tracking-wide text-slate-500">{label}</p>
      <p className="mt-2 text-2xl font-semibold tracking-tight text-slate-950">{value}</p>
    </div>
  );
}
