"use client";

import { SourceRef } from "@/lib/analysis-types";
import { trackAffiliateClick } from "@/lib/analytics-local";
import { BookStatusControls } from "@/components/book-status-controls";
import type { BookStatus } from "@/lib/recommendation-store";

const editorialRoleLabels: Record<SourceRef["editorialRole"], string> = {
  foundational: "Reper fundamental",
  alternative: "Abordare diferita",
  complementary: "Lectura complementara",
};

const sourceTypeLabels: Record<NonNullable<SourceRef["sourceType"]>, string> = {
  primary: "Sursa primara",
  academic_introduction: "Introducere academica",
  commentary: "Comentariu academic",
  intellectual_history: "Istorie intelectuala",
  applied_ethics: "Etica aplicata",
};

const directionThemes: Record<string, { from: string; to: string; accent: string }> = {
  existentialism_absurd: { from: "#334155", to: "#9b4f3f", accent: "#f4d7b0" },
  stoicism: { from: "#405f78", to: "#70816f", accent: "#e8d8b8" },
  free_will_determinism: { from: "#4c5870", to: "#9b6a4f", accent: "#f0d6a8" },
  deontology: { from: "#694c56", to: "#a06a57", accent: "#f3d5b5" },
  consequentialism: { from: "#3e6b68", to: "#b07c48", accent: "#f2ddb8" },
  virtue_ethics: { from: "#536b48", to: "#a36d45", accent: "#f0ddb7" },
  skepticism_knowledge: { from: "#3f536c", to: "#81705d", accent: "#e8d6b5" },
  justice_social_liberty: { from: "#514d72", to: "#9a5949", accent: "#efd2ae" },
};

type BookCardProps = {
  source: Omit<SourceRef, "why"> & { why?: string };
  direction?: string;
  descriptionMode?: "contextual" | "editorial";
  onAffiliateClick?: () => void;
  bookStatus?: BookStatus | null;
  allowRemove?: boolean;
};

export function BookCard({ source, direction, descriptionMode = "contextual", onAffiliateClick, bookStatus = null, allowRemove = false }: BookCardProps) {
  const description = descriptionMode === "editorial"
    ? source.descriptionSourceBased ?? ""
    : source.contextualDescription ?? source.descriptionSourceBased ?? "";
  const theme = directionThemes[direction ?? ""] ?? {
    from: "#405f78",
    to: "#9b4f3f",
    accent: "#f0d9b5",
  };

  function handleAffiliateClick() {
    trackAffiliateClick();
    onAffiliateClick?.();
  }

  return (
    <article className="grid overflow-hidden rounded-2xl border border-[#d9c7ad] bg-[#fffdf8] shadow-sm shadow-stone-300/40 sm:grid-cols-[10rem_1fr]">
      <div className="min-h-52 sm:min-h-full" aria-label={source.coverAlt ?? `Coperta grafica pentru ${source.title}`}>
        {source.coverUrl ? (
          // URL-ul este afisat numai cand catalogul editorial furnizeaza o sursa autorizata.
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={source.coverUrl}
            alt={source.coverAlt ?? `Coperta cartii ${source.title}`}
            className="h-full w-full object-cover"
          />
        ) : (
          <div
            className="relative flex h-full min-h-52 flex-col justify-between overflow-hidden p-5 text-[#fffaf0]"
            style={{ background: `linear-gradient(145deg, ${theme.from}, ${theme.to})` }}
          >
            <span
              aria-hidden="true"
              className="absolute -right-8 -top-8 size-28 rounded-full border border-current opacity-20"
            />
            <span
              aria-hidden="true"
              className="absolute -bottom-10 -left-8 size-36 rotate-45 border border-current opacity-15"
            />
            <span className="relative text-xs font-bold uppercase tracking-[0.2em]" style={{ color: theme.accent }}>
              PhiloGuide
            </span>
            <div className="relative">
              <span aria-hidden="true" className="mb-3 block font-serif text-3xl opacity-80">Φ</span>
              <p className="line-clamp-4 font-serif text-xl font-semibold leading-tight text-white">
                {source.title}
              </p>
            </div>
          </div>
        )}
      </div>

      <div className="flex min-w-0 flex-col p-5 sm:p-6">
        <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#9b4f3f]">
          {editorialRoleLabels[source.editorialRole]}
        </p>
        <h3 className="mt-2 font-serif text-2xl font-semibold leading-tight text-[#2f4557]">
          {source.title}
        </h3>
        <p className="mt-1 text-sm font-medium text-stone-700">de {source.author}</p>

        <p className="mt-3 text-xs text-stone-500">
          {source.originalYear ? `Publicata initial in ${source.originalYear}` : null}
          {source.originalYear && source.sourceType ? " · " : null}
          {source.sourceType ? sourceTypeLabels[source.sourceType] : null}
        </p>

        {description ? (
          <p className="mt-4 text-sm leading-6 text-stone-700">{description}</p>
        ) : null}

        {source.sourceUrl ? (
          <a
            className="mt-5 inline-flex w-fit items-center justify-center rounded-xl bg-indigo-700 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-800"
            href={source.sourceUrl}
            target="_blank"
            rel="noreferrer"
            onClick={handleAffiliateClick}
          >
            Cumpara cartea
          </a>
        ) : null}
        <BookStatusControls sourceId={source.id} initialStatus={bookStatus} allowRemove={allowRemove} />
      </div>
    </article>
  );
}
