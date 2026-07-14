"use client";

import { useState } from "react";
import { AnalysisResponse } from "@/lib/analysis-types";
import { hasPermission } from "@/lib/auth-roles";
import Link from "next/link";
import { useAuth } from "@/components/auth-provider";
import {
  trackAffiliateClick,
  trackAnalysisRequest,
  trackPageView,
  trackRecommendationView,
  trackSessionMinutes,
} from "@/lib/analytics-local";
import { useEffect } from "react";

const sourceTypeLabels = {
  primary: "Sursa primara",
  academic_introduction: "Introducere academica",
  commentary: "Comentariu",
  intellectual_history: "Istorie intelectuala",
  applied_ethics: "Etica aplicata",
} as const;

export default function Home() {
  const [thought, setThought] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [analysis, setAnalysis] = useState<AnalysisResponse | null>(null);
  const [clarificationIndex, setClarificationIndex] = useState(0);
  const [clarificationFinished, setClarificationFinished] = useState(false);
  const [eventNote, setEventNote] = useState("");
  const { user, role, logout } = useAuth();

  useEffect(() => {
    trackPageView("/");
    const start = Date.now();
    return () => {
      const minutes = Math.max(0, (Date.now() - start) / 60000);
      trackSessionMinutes(minutes);
    };
  }, []);

  async function onAnalyze() {
    if (!thought.trim()) {
      setError("Scrie mai intai un gand sau o intrebare.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ thought }),
      });

      if (!response.ok) {
        throw new Error("Cererea a esuat.");
      }

      const data = (await response.json()) as AnalysisResponse;
      setAnalysis(data);
      setClarificationIndex(0);
      setClarificationFinished(data.clarificationCandidates.length === 0);
      trackAnalysisRequest();
      trackRecommendationView(data.sources.length);
    } catch {
      setError("A aparut o problema. Incearca din nou.");
    } finally {
      setLoading(false);
    }
  }

  async function answerClarification(answer: "yes" | "no") {
    if (!analysis) return;
    const candidate = analysis.clarificationCandidates[clarificationIndex];
    if (!candidate) return setClarificationFinished(true);

    if (answer === "no") {
      const nextIndex = clarificationIndex + 1;
      if (nextIndex >= analysis.clarificationCandidates.length) {
        setLoading(true);
        setError("");
        try {
          const response = await fetch("/api/analyze", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ thought, finalize: true }),
          });
          if (!response.ok) throw new Error("Cererea a esuat.");
          setAnalysis((await response.json()) as AnalysisResponse);
          setClarificationFinished(true);
        } catch {
          setError("Analiza finala nu a putut fi procesata. Incearca din nou.");
        } finally {
          setLoading(false);
        }
      } else {
        setClarificationIndex(nextIndex);
      }
      return;
    }

    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ thought, confirmedDirection: candidate.direction }),
      });
      if (!response.ok) throw new Error("Cererea a esuat.");
      setAnalysis((await response.json()) as AnalysisResponse);
      setClarificationFinished(true);
    } catch {
      setError("Confirmarea nu a putut fi procesata. Incearca din nou.");
    } finally {
      setLoading(false);
    }
  }

  function note(message: string) {
    setEventNote(message);
    setTimeout(() => setEventNote(""), 1200);
  }

  return (
    <main className="min-h-screen bg-[radial-gradient(circle_at_top_left,#e0e7ff,transparent_34%),linear-gradient(135deg,#f8fafc,#f5f3ff)] px-4 py-8 text-slate-900 sm:py-12">
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-7 rounded-[2rem] border border-white/80 bg-white/95 p-5 shadow-2xl shadow-slate-200/60 backdrop-blur sm:p-8">
        <header className="flex flex-col gap-4 border-b border-slate-200 pb-5 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.28em] text-blue-700">
              Filosofie ghidata · analiza semantica
            </p>
            <div className="mt-3 flex items-center gap-3">
              <span
                aria-hidden="true"
                className="flex size-11 items-center justify-center rounded-full border border-[#b58a49]/50 bg-[#f7f0e3] font-serif text-xl text-[#9b4f3f] shadow-sm"
              >
                Φ
              </span>
              <h1 className="font-serif text-4xl font-semibold tracking-[-0.035em] text-slate-950 sm:text-5xl">
                <span className="text-[#9b4f3f]">Philo</span>
                <span className="text-[#405f78]">Guide</span>
              </h1>
            </div>
            <div
              aria-hidden="true"
              className="mt-3 h-px w-44 bg-gradient-to-r from-[#b58a49] via-[#9b4f3f]/60 to-transparent"
            />
          </div>

          <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-xs text-slate-600">
            <p>
              Rol curent: <span className="font-semibold text-slate-900">{role}</span>
            </p>
            <p>
              Analiza: {hasPermission(role, "analyze:use") ? "activa" : "inactiva"}
            </p>
            <p className="mt-2">
              {user ? (
                <>
                  <span className="font-semibold text-slate-900">{user.email}</span>{" "}
                  <Link className="ml-2 text-blue-700 underline" href="/profile">
                    profil
                  </Link>
                  <button className="ml-2 text-blue-700 underline" onClick={logout}>
                    logout
                  </button>
                </>
              ) : (
                <Link className="text-blue-700 underline" href="/login">
                  login
                </Link>
              )}
            </p>
            <Link className="mt-2 inline-block text-blue-700 underline" href="/admin/reports">
              rapoarte admin
            </Link>
          </div>
        </header>

        <label className="flex flex-col gap-2">
          <span className="text-sm font-semibold text-slate-800">
            Gandul sau intrebarea ta
          </span>
          <textarea
            className="min-h-40 resize-y rounded-2xl border border-slate-300 bg-slate-50 p-4 text-base leading-7 outline-none focus:border-indigo-500 focus:bg-white focus:ring-4 focus:ring-indigo-100"
            placeholder="Ex: Daca totul este determinat, mai are sens sa vorbim despre libertate?"
            value={thought}
            onChange={(e) => setThought(e.target.value)}
            maxLength={1500}
          />
        </label>

        <button
          className="w-full rounded-xl bg-indigo-700 px-6 py-3 text-sm font-semibold text-white shadow-sm hover:bg-indigo-800 disabled:cursor-not-allowed disabled:bg-slate-300 sm:w-fit"
          onClick={onAnalyze}
          disabled={loading}
        >
          {loading ? "Analizez..." : "Analizeaza"}
        </button>

        {error ? <p className="text-sm text-red-600">{error}</p> : null}
        {eventNote ? <p className="text-sm text-green-700">{eventNote}</p> : null}

        {analysis && !clarificationFinished ? (
          <section className="space-y-5 rounded-3xl border border-indigo-200 bg-indigo-50/70 p-5 sm:p-6">
            {/* PREZENTARE: analiza SMS ramane vizibila pentru demonstratie; eliminati acest bloc in versiunea publica finala. */}
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-blue-700">
                Clarificare {clarificationIndex + 1} din {analysis.clarificationCandidates.length}
              </p>
              <h2 className="mt-2 text-lg font-semibold text-slate-950">
                {analysis.clarificationCandidates[clarificationIndex]?.question}
              </h2>
            </div>
            <div className="flex gap-3">
              <button
                type="button"
                className="rounded-full bg-slate-950 px-5 py-2 text-sm font-semibold text-white hover:bg-blue-800 disabled:bg-slate-300"
                disabled={loading}
                onClick={() => answerClarification("yes")}
              >
                Da
              </button>
              <button
                type="button"
                className="rounded-full border border-slate-300 bg-white px-5 py-2 text-sm font-semibold text-slate-800 hover:bg-slate-100 disabled:text-slate-400"
                disabled={loading}
                onClick={() => answerClarification("no")}
              >
                Nu
              </button>
            </div>
          </section>
        ) : null}

        {analysis && clarificationFinished ? (
          <section className="space-y-6 rounded-3xl border border-slate-200 bg-slate-50/70 p-5 sm:p-7">
            <div>
              <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-700">
                Analiza sistemului semantic
              </h2>
              <p className="mt-1 text-sm">
                {analysis.category} - {analysis.categoryReason}
              </p>
              <p className="mt-1 text-sm">confidence: {analysis.confidence}</p>
              {analysis.semanticConcepts.length > 0 ? (
                <p className="mt-1 text-sm">
                  concepte SMS: {analysis.semanticConcepts.join(", ")}
                </p>
              ) : null}
              {analysis.semanticConflicts.length > 0 ? (
                <p className="mt-1 text-sm">
                  conflicte SMS: {analysis.semanticConflicts.join(", ")}
                </p>
              ) : null}
              {analysis.directionScores.some((item) => item.score >= 2) ? (
                <p className="mt-1 text-sm">
                  directii SMS: {analysis.directionScores.filter((item) => item.score >= 2).map((item) => `${item.label} (${item.score})`).join(", ")}
                </p>
              ) : null}
              <p className="mt-1 text-sm">traseu SMS: {analysis.semanticPath.join(" → ")}</p>
              {analysis.ethicsSubtag ? (
                <p className="mt-1 text-sm">ethics subtag: {analysis.ethicsSubtag}</p>
              ) : null}
              <p className="mt-1 text-sm">
                intent: {analysis.intent} - {analysis.intentReason}
              </p>
            </div>

            <div>
              <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-700">
                Traducere filosofica
              </h2>
              {analysis.reformulatedQuestion ? (
                <p className="mt-1 text-base font-medium text-slate-900">
                  {analysis.reformulatedQuestion}
                </p>
              ) : null}
              <p className="mt-1 text-sm">{analysis.translation}</p>
            </div>

            <div>
              <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-700">
                Surse recomandate (mock)
              </h2>
              <ul className="mt-1 space-y-2 text-sm">
                {analysis.sources.map((source) => (
                  <li
                    key={`${source.title}-${source.author}`}
                    className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm shadow-slate-200/60"
                  >
                    <p className="font-medium">
                      {source.title} - {source.author}
                    </p>
                    {source.originalYear ? (
                      <p className="text-xs text-slate-500">
                        Publicata initial in {source.originalYear}
                        {source.sourceType ? ` · ${sourceTypeLabels[source.sourceType]}` : ""}
                      </p>
                    ) : null}
                    {source.descriptionSourceBased ? (
                      <p className="mt-2 text-slate-700">
                        {source.descriptionSourceBased}
                      </p>
                    ) : null}
                    <p className="text-slate-600">{source.why}</p>
                    {source.limitations ? (
                      <p className="mt-1 text-xs text-slate-500">
                        Limita: {source.limitations}
                      </p>
                    ) : null}
                    {source.sourceUrl ? (
                      <a
                        className="mt-2 inline-block text-xs text-blue-700 underline"
                        href={source.sourceUrl}
                        target="_blank"
                        rel="noreferrer"
                      >
                        Sursa descrierii
                      </a>
                    ) : null}
                    {source.sourceUrl ? (
                      <a
                        className="mt-3 inline-block cursor-pointer rounded-xl bg-indigo-700 px-4 py-2 text-xs font-semibold text-white shadow-sm hover:bg-indigo-800"
                        href={source.sourceUrl}
                        target="_blank"
                        rel="noreferrer"
                        onClick={() => {
                          trackAffiliateClick();
                          note("Click afiliat inregistrat.");
                        }}
                      >
                        Cumpara cartea
                      </a>
                    ) : null}
                  </li>
                ))}
              </ul>
            </div>
          </section>
        ) : null}
      </div>
    </main>
  );
}
