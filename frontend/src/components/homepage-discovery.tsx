"use client";

import { useState } from "react";
import { BookCard } from "@/components/book-card";
import { editorialDirections, EditorialDirection } from "@/data/editorial-directions";
import { sourceCatalog } from "@/data/sources";
import { PhilosophicalDirection } from "@/lib/philosophical-directions";

type Inspiration = { direction: EditorialDirection; starter: string };

type HomepageDiscoveryProps = {
  onUseStarter: (starter: string) => void;
};

function chooseInspiration(previous?: Inspiration): Inspiration {
  const options = editorialDirections.flatMap((direction) =>
    direction.starters.map((starter) => ({ direction, starter })),
  );
  const available = previous
    ? options.filter((item) => item.starter !== previous.starter)
    : options;
  return available[Math.floor(Math.random() * available.length)] ?? options[0];
}

export function HomepageDiscovery({ onUseStarter }: HomepageDiscoveryProps) {
  const [inspiration, setInspiration] = useState<Inspiration | null>(null);
  const [exploreOpen, setExploreOpen] = useState(false);
  const [selectedId, setSelectedId] = useState<PhilosophicalDirection>(editorialDirections[0].id);
  const selected = editorialDirections.find((item) => item.id === selectedId) ?? editorialDirections[0];
  const books = sourceCatalog.filter((source) => source.direction === selected.id);

  function openInspiration() {
    setExploreOpen(false);
    setInspiration((current) => chooseInspiration(current ?? undefined));
  }

  function openExplore() {
    setInspiration(null);
    setExploreOpen((current) => !current);
  }

  return (
    <div className="mt-6 border-t border-[#d9c7ad] pt-5">
      <p className="text-sm font-semibold text-stone-700">Nu ai o intrebare pregatita?</p>
      <div className="mt-3 flex flex-col gap-3 sm:flex-row">
        <button type="button" className="rounded-xl border border-[#b58a49] bg-[#fffaf0] px-4 py-2.5 text-sm font-semibold text-[#704134] hover:bg-[#f3e7d5]" onClick={openInspiration} aria-expanded={inspiration !== null}>
          Nu stiu ce sa intreb
        </button>
        <button type="button" className="rounded-xl border border-[#405f78] bg-[#edf2f4] px-4 py-2.5 text-sm font-semibold text-[#2f4557] hover:bg-[#dfe9ed]" onClick={openExplore} aria-expanded={exploreOpen} aria-controls="explore-directions">
          Vreau sa explorez
        </button>
      </div>

      {inspiration ? (
        <section className="mt-5 rounded-2xl border border-[#d9c7ad] bg-[#fffdf8] p-5" aria-labelledby="inspiration-title">
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#9b4f3f]">Selectia PhiloGuide</p>
          <h3 id="inspiration-title" className="mt-2 font-serif text-2xl font-semibold text-[#2f4557]">{inspiration.direction.title}</h3>
          <p className="mt-3 text-sm leading-6 text-stone-700">{inspiration.direction.summary}</p>
          <blockquote className="mt-4 border-l-4 border-[#b58a49] pl-4 font-serif text-lg text-stone-800">{inspiration.starter}</blockquote>
          <a className="mt-3 inline-block text-sm font-semibold text-[#9b4f3f] underline underline-offset-4" href={inspiration.direction.academicUrl} target="_blank" rel="noreferrer">Citeste resursa academica SEP</a>
          <div className="mt-5 flex flex-col gap-2 sm:flex-row">
            <button type="button" className="rounded-xl bg-indigo-700 px-4 py-2.5 text-sm font-semibold text-white" onClick={() => onUseStarter(inspiration.starter)}>Foloseste intrebarea</button>
            <button type="button" className="rounded-xl border border-stone-300 bg-white px-4 py-2.5 text-sm font-semibold text-stone-700 hover:bg-stone-50" onClick={openInspiration}>Alta selectie</button>
          </div>
        </section>
      ) : null}

      {exploreOpen ? (
        <section id="explore-directions" className="mt-6" aria-labelledby="explore-title">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#9b4f3f]">Harta filosofica</p>
            <h3 id="explore-title" className="mt-2 font-serif text-2xl font-semibold text-[#2f4557]">Exploreaza noua directii si arii</h3>
            <p className="mt-2 text-sm text-stone-600">Alege o ramura pentru concepte, delimitare si lecturile editoriale disponibile.</p>
          </div>

          <nav className="mt-6 hidden grid-cols-[1fr_8rem_1fr] items-stretch gap-x-4 md:grid" aria-label="Harta directiilor filosofice">
            <div className="grid gap-3 border-r border-[#c9b69b] pr-4">
              {editorialDirections.slice(0, 5).map((direction) => <DirectionButton key={direction.id} direction={direction} selected={selectedId === direction.id} onSelect={setSelectedId} />)}
            </div>
            <div className="flex items-center justify-center"><span className="rounded-full border border-[#b58a49] bg-[#f7f0e3] px-4 py-6 text-center font-serif font-semibold text-[#405f78]">Filosofie<br />ghidata</span></div>
            <div className="grid gap-3 border-l border-[#c9b69b] pl-4">
              {editorialDirections.slice(5).map((direction) => <DirectionButton key={direction.id} direction={direction} selected={selectedId === direction.id} onSelect={setSelectedId} />)}
            </div>
          </nav>

          <div className="mt-5 space-y-2 md:hidden">
            {editorialDirections.map((direction) => (
              <details key={direction.id} className="rounded-xl border border-[#d9c7ad] bg-[#fffdf8]" open={selectedId === direction.id} onToggle={(event) => { if (event.currentTarget.open) setSelectedId(direction.id); }}>
                <summary className="cursor-pointer px-4 py-3 font-semibold text-[#2f4557]">{direction.title}</summary>
                <p className="px-4 pb-4 text-sm text-stone-600">{direction.concepts.join(" · ")}</p>
              </details>
            ))}
          </div>

          <DirectionDetails direction={selected} books={books} />
        </section>
      ) : null}
    </div>
  );
}

function DirectionButton({ direction, selected, onSelect }: { direction: EditorialDirection; selected: boolean; onSelect: (id: PhilosophicalDirection) => void }) {
  return <button type="button" className={`relative rounded-xl border px-4 py-3 text-left text-sm font-semibold ${selected ? "border-[#405f78] bg-[#405f78] text-white" : "border-[#d9c7ad] bg-[#fffdf8] text-[#2f4557] hover:bg-[#f3e7d5]"}`} aria-pressed={selected} onClick={() => onSelect(direction.id)}>{direction.title}{direction.kind === "editorialProblemArea" ? <span className="mt-1 block text-xs font-normal opacity-80">Arie editoriala · nu este o scoala filosofica</span> : null}</button>;
}

function DirectionDetails({ direction, books }: { direction: EditorialDirection; books: typeof sourceCatalog }) {
  return (
    <section className="mt-7 rounded-2xl border border-[#d9c7ad] bg-[#f8f1e6]/90 p-5 sm:p-6" aria-labelledby={`direction-${direction.id}`}>
      <h4 id={`direction-${direction.id}`} className="font-serif text-2xl font-semibold text-[#2f4557]">{direction.title}</h4>
      {direction.kind === "editorialProblemArea" ? <p className="mt-2 text-xs font-bold uppercase tracking-[0.12em] text-[#9b4f3f]">Arie editoriala de orientare</p> : null}
      <p className="mt-3 text-sm leading-6 text-stone-700">{direction.summary}</p>
      <ul className="mt-4 flex flex-wrap gap-2" aria-label="Concepte cheie">
        {direction.concepts.map((concept) => <li key={concept} className="rounded-full border border-[#c9b69b] bg-[#fffaf0] px-3 py-1 text-xs font-semibold text-[#704134]">{concept}</li>)}
      </ul>
      <p className="mt-4 border-l-4 border-[#9b4f3f] pl-4 text-sm text-stone-600"><strong>Delimitare:</strong> {direction.boundary}</p>
      <a className="mt-4 inline-block text-sm font-semibold text-[#9b4f3f] underline underline-offset-4" href={direction.academicUrl} target="_blank" rel="noreferrer">Vezi articolul academic SEP</a>
      <h5 className="mt-7 font-serif text-xl font-semibold text-[#2f4557]">{books.length === 1 ? "Lectura recomandata" : `${books.length} lecturi recomandate`}</h5>
      <ul className="mt-4 space-y-4">
        {books.map((source) => <li key={source.id}><BookCard source={source} direction={direction.id} descriptionMode="editorial" trackingContext="explore" /></li>)}
      </ul>
    </section>
  );
}
