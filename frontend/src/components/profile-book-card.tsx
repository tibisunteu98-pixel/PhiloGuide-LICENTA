import { BookStatusControls } from "@/components/book-status-controls";
import type { SourceItem } from "@/data/sources";
import type { BookStatus } from "@/lib/recommendation-store";

const coverColors: Record<string, string> = {
  existentialism_absurd: "from-slate-700 to-[#9b4f3f]",
  stoicism: "from-[#405f78] to-[#70816f]",
  free_will_determinism: "from-[#4c5870] to-[#9b6a4f]",
  deontology: "from-[#694c56] to-[#a06a57]",
  consequentialism: "from-[#3e6b68] to-[#b07c48]",
  virtue_ethics: "from-[#536b48] to-[#a36d45]",
  skepticism_knowledge: "from-[#3f536c] to-[#81705d]",
  justice_social_liberty: "from-[#514d72] to-[#9a5949]",
  general_ethics: "from-[#6b3f4f] to-[#a06a57]",
};

type ProfileBookCardProps = {
  source: SourceItem;
  status?: BookStatus | null;
  variant: "saved" | "history";
  question?: string;
};

export function ProfileBookCard({ source, status = null, variant, question }: ProfileBookCardProps) {
  const coverClass = coverColors[source.direction ?? ""] ?? "from-[#405f78] to-[#9b4f3f]";
  const sourceLink = `/out/books/${encodeURIComponent(source.id)}?context=profile`;

  return (
    <article className={variant === "history"
      ? "grid gap-4 rounded-2xl border border-[#d9c7ad] bg-[#fffdf8] p-4 shadow-sm sm:grid-cols-[4.5rem_minmax(0,1fr)_9.5rem] sm:items-start"
      : "grid gap-4 rounded-2xl border border-[#d9c7ad] bg-[#fffdf8] p-4 shadow-sm sm:grid-cols-[4.5rem_minmax(0,1fr)]"}
    >
      <div className={`flex h-24 w-[4.5rem] shrink-0 items-end rounded-lg bg-gradient-to-br ${coverClass} p-2 text-white shadow-sm`} aria-label={`Coperta grafica pentru ${source.title}`}>
        <span className="line-clamp-3 font-serif text-xs font-semibold leading-tight">{source.title}</span>
      </div>

      <div className="min-w-0">
        <h3 className="font-serif text-lg font-semibold leading-tight text-[#2f4557]">{source.title}</h3>
        <p className="mt-1 text-xs font-medium text-stone-600">{source.author}</p>
        <p className="mt-2 line-clamp-3 text-sm leading-5 text-stone-700">{source.descriptionSourceBased}</p>
        {variant === "saved" ? (
          <div className="mt-3 flex flex-col items-start gap-1">
            <a className="inline-flex min-h-9 items-center rounded-lg border border-[#c9b69b] bg-white px-3 py-1.5 text-xs font-semibold text-[#405f78] hover:bg-[#f5efe5]" href={sourceLink} target="_blank" rel="noreferrer">Deschide sursa</a>
            <BookStatusControls sourceId={source.id} initialStatus={status} allowRemove variant="compact" />
          </div>
        ) : null}
        {variant === "history" && question ? (
          <p className="mt-3 border-t border-[#e3d8c7] pt-3 text-sm text-stone-700"><strong>Intrebarea ta:</strong> {question}</p>
        ) : null}
      </div>

      {variant === "history" ? (
        <div className="flex flex-col gap-2 border-t border-[#e3d8c7] pt-3 sm:border-l sm:border-t-0 sm:pl-4 sm:pt-0" aria-label="Actiuni carte">
          <a className="inline-flex min-h-9 items-center justify-center rounded-lg border border-[#c9b69b] bg-white px-2 py-1.5 text-center text-xs font-semibold text-[#405f78] hover:bg-[#f5efe5]" href={sourceLink} target="_blank" rel="noreferrer">Deschide sursa</a>
          <BookStatusControls sourceId={source.id} initialStatus={status} variant="rail" />
        </div>
      ) : null}
    </article>
  );
}
