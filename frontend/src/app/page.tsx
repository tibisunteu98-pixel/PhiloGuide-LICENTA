"use client";

import { useRef, useState } from "react";
import type { KeyboardEvent } from "react";
import { AnalysisResponse } from "@/lib/analysis-types";
import { hasPermission } from "@/lib/auth-roles";
import Link from "next/link";
import { useAuth } from "@/components/auth-provider";
import { BookCard } from "@/components/book-card";
import { HomepageDiscovery } from "@/components/homepage-discovery";
import { logoutAction } from "@/app/auth-actions";

function getIdentifiedTheme(analysis: AnalysisResponse) {
  if (analysis.confirmedDirection) {
    return analysis.directionScores.find(
      (item) => item.direction === analysis.confirmedDirection,
    );
  }

  return analysis.directionScores.find((item) => item.score >= 2);
}

export default function Home() {
  const [thought, setThought] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [analysis, setAnalysis] = useState<AnalysisResponse | null>(null);
  const [clarificationIndex, setClarificationIndex] = useState(0);
  const [clarificationFinished, setClarificationFinished] = useState(false);
  const thoughtInputRef = useRef<HTMLTextAreaElement>(null);
  const analysisRequestRef = useRef<{ id: string; thought: string } | null>(null);
  const analysisSubmittingRef = useRef(false);
  const { user, role } = useAuth();
  const showSmsDebug =
    process.env.NEXT_PUBLIC_SHOW_SMS_DEBUG === "true" && role === "admin";
  const accountInitial = role === "admin" ? "A" : role === "user" ? "U" : "G";
  const accountLabel = role === "admin" ? "Administrator" : role === "user" ? "Utilizator" : "Neautentificat";
  const accountName = user
    ? user.displayName?.trim() || user.email || "Utilizator"
    : "Vizitator";
  const avatarStyle = role === "admin"
    ? "border-[#9b4f3f]/40 bg-[#f2ddd3] text-[#74392f]"
    : role === "user"
      ? "border-[#405f78]/40 bg-[#dfe9ed] text-[#2f5268]"
      : "border-[#9a8b76]/40 bg-[#eee8de] text-[#5f5549]";

  async function onAnalyze() {
    if (analysisSubmittingRef.current) return;

    if (!thought.trim()) {
      setError("Scrie mai intai un gand sau o intrebare.");
      return;
    }

    const originalThought = thought.trim();
    analysisSubmittingRef.current = true;
    const requestId = crypto.randomUUID();
    analysisRequestRef.current = { id: requestId, thought: originalThought };
    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ thought: originalThought, requestId }),
      });

      if (!response.ok) {
        throw new Error("Cererea a esuat.");
      }

      const data = (await response.json()) as AnalysisResponse;
      setAnalysis(data);
      setClarificationIndex(0);
      setClarificationFinished(data.clarificationCandidates.length === 0);
    } catch {
      setError("A aparut o problema. Incearca din nou.");
    } finally {
      analysisSubmittingRef.current = false;
      setLoading(false);
    }
  }

  function onComposerKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (
      event.key !== "Enter" ||
      event.shiftKey ||
      event.ctrlKey ||
      event.metaKey ||
      event.nativeEvent.isComposing ||
      loading ||
      !thought.trim()
    ) {
      return;
    }

    const textarea = event.currentTarget;
    const cursorAtEnd =
      textarea.selectionStart === textarea.value.length &&
      textarea.selectionEnd === textarea.value.length;

    if (!cursorAtEnd || !textarea.value.endsWith("\n")) return;

    event.preventDefault();
    void onAnalyze();
  }

  async function answerClarification(answer: "yes" | "no") {
    if (!analysis) return;
    const request = analysisRequestRef.current;
    if (!request) return;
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
            body: JSON.stringify({ thought: request.thought, finalize: true, requestId: request.id }),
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
        body: JSON.stringify({ thought: request.thought, confirmedDirection: candidate.direction, requestId: request.id }),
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

          <div className="w-full rounded-2xl border border-[#d9c7ad] bg-[#fffdf8]/95 p-3.5 shadow-sm shadow-stone-200/70 sm:w-auto sm:min-w-72">
            <div className="flex min-w-0 items-center gap-3">
              <span
                className={`flex size-11 shrink-0 items-center justify-center rounded-full border text-sm font-bold ${avatarStyle}`}
                aria-label={`Cont ${accountLabel}`}
              >
                {accountInitial}
              </span>
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-slate-900">{accountName}</p>
                <p className="text-xs text-stone-500">{accountLabel}</p>
              </div>
            </div>

            <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-[#e3d8c7] pt-3">
              {user ? (
                <>
                  <Link className="inline-flex min-h-10 items-center rounded-lg border border-[#c9b69b] bg-white px-3 py-2 text-xs font-semibold text-[#405f78] hover:bg-[#f5efe5] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#b58a49]" href="/profile">
                    Profil
                  </Link>
                  {hasPermission(role, "admin:dashboard:read") ? (
                    <Link className="inline-flex min-h-10 items-center rounded-lg border border-[#c9b69b] bg-white px-3 py-2 text-xs font-semibold text-[#405f78] hover:bg-[#f5efe5] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#b58a49]" href="/admin/reports">
                      Rapoarte
                    </Link>
                  ) : null}
                  <form action={logoutAction}>
                    <button className="min-h-10 rounded-lg px-3 py-2 text-xs font-semibold text-[#9b4f3f] hover:bg-[#f5e8df] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#b58a49]" type="submit">
                      Deconectare
                    </button>
                  </form>
                </>
              ) : (
                <Link className="inline-flex min-h-10 w-full items-center justify-center rounded-lg bg-indigo-700 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-indigo-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#b58a49] sm:w-auto" href="/login">
                  Autentificare
                </Link>
              )}
            </div>
          </div>
        </header>

        <section className="rounded-3xl border border-[#d9c7ad] bg-[#fffdf8]/90 p-5 shadow-sm sm:p-7" aria-labelledby="chat-title">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#9b4f3f]">Punctul de pornire</p>
          <h2 id="chat-title" className="mt-2 text-3xl font-semibold">Am o intrebare</h2>
          <p className="mt-2 text-sm text-stone-600">Scrie liber ceea ce te preocupa, iar PhiloGuide te ajuta sa identifici directia filosofica potrivita.</p>
        </div>

        <div className="mt-6 overflow-hidden rounded-2xl border border-[#c9b69b] bg-white shadow-sm shadow-stone-200/60 focus-within:border-[#405f78] focus-within:ring-4 focus-within:ring-[#405f78]/10">
          <label className="block px-4 pt-4 sm:px-5 sm:pt-5">
            <span className="text-sm font-semibold text-slate-800">
              Gandul sau intrebarea ta
            </span>
            <textarea
              ref={thoughtInputRef}
              className="mt-2 min-h-40 w-full resize-y border-0 bg-transparent px-0 py-2 text-base leading-7 outline-none placeholder:text-stone-400 focus:ring-0"
              placeholder="Ex: Daca totul este determinat, mai are sens sa vorbim despre libertate?"
              value={thought}
              onChange={(e) => setThought(e.target.value)}
              onKeyDown={onComposerKeyDown}
              maxLength={1500}
            />
          </label>

          <div className="flex justify-end border-t border-[#e3d8c7] bg-[#faf7f1] px-4 py-4 sm:px-5">
            <button
              className="w-full rounded-xl bg-indigo-700 px-7 py-3.5 text-base font-semibold text-white shadow-md shadow-[#405f78]/20 hover:bg-indigo-800 focus-visible:outline focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-[#b58a49] disabled:cursor-not-allowed disabled:bg-slate-300 disabled:shadow-none sm:w-auto sm:min-w-40"
              onClick={onAnalyze}
              disabled={loading}
            >
              {loading ? "Analizez..." : "Analizeaza"}
            </button>
          </div>
        </div>

        {error ? <p className="mt-3 text-sm text-red-600">{error}</p> : null}

        <HomepageDiscovery onUseStarter={(starter) => {
          setThought(starter);
          setError("");
          requestAnimationFrame(() => thoughtInputRef.current?.focus());
        }} />
        </section>

        {analysis && !clarificationFinished ? (
          <section className="space-y-5 rounded-3xl border border-indigo-200 bg-indigo-50/70 p-5 sm:p-6">
            {/* Clarificarea ramane publica; diagnosticul SMS este controlat separat mai jos. */}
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
            <div className="rounded-2xl border border-[#d9c7ad] bg-[#fffdf8] px-4 py-3 sm:px-5">
              {getIdentifiedTheme(analysis) ? (
                <p className="text-sm text-stone-700">
                  Am identificat tema: {getIdentifiedTheme(analysis)?.label}.
                </p>
              ) : (
                <p className="text-sm text-stone-700">
                  Intrebarea ramane intr-o zona filosofica generala.
                </p>
              )}
            </div>

            {showSmsDebug ? <div>
              <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-700">
                Diagnostic SMS · administrare/demo tehnic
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
              <p className="mt-1 text-sm">
                domeniu moral: {analysis.moralDomain.score} - {analysis.moralDomain.evidence.join(", ")}
              </p>
            </div> : null}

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
                Carti recomandate
              </h2>
              <ul className="mt-3 space-y-4">
                {analysis.sources.map((source) => (
                  <li key={source.id}>
                    <BookCard
                      source={source}
                      direction={analysis.confirmedDirection ?? analysis.directionScores.find((item) => item.score >= 2)?.direction}
                      trackingContext="analysis"
                    />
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
