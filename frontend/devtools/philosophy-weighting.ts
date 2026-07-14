// DEVTOOLS: transforma lexiconul academic in semnale conversationale ponderate pentru SMS.

import { writeFile } from "node:fs/promises";
import { directionLabels } from "./philosophy-lexicon";

const AMBIGUOUS: Record<string, string> = {
  sens: "poate fi semantic, directional sau existential",
  bine: "poate descrie o stare personala, sanatatea sau binele moral",
  rau: "poate descrie o stare, un rezultat sau o judecata morala",
  control: "poate indica stoicism, constrangere externa sau liber arbitru",
  drept: "poate fi juridic, moral, directional sau adjectival",
  corect: "poate insemna adevarat, exact sau moralmente just",
  regula: "poate fi morala, juridica, sociala sau pur procedurala",
  libertate: "poate fi metafizica, politica, juridica sau practica",
  alegere: "apare in multe contexte nefilosofice",
  adevar: "poate fi epistemic, moral sau pur factual",
  caracter: "poate insemna personalitate, simbol tipografic sau personaj",
  natural: "poate descrie natura, normalitatea sau lipsa artificialului",
};

const ACADEMIC: Record<string, string[]> = {
  autodeterminare: ["decid singur", "eu hotarasc", "depinde de mine"],
  cauzalitate: ["totul are o cauza", "s-a intamplat din cauza"],
  necesitate: ["nu se putea altfel", "era inevitabil"],
  finitudine: ["viata se termina", "nu avem timp infinit", "oricum o sa mor"],
  autenticitate: ["sa fiu eu insumi", "sa traiesc cum simt eu", "nu vreau sa ma prefac"],
  autoamagire: ["ma mint singur", "nu vreau sa recunosc adevarul"],
  alienare: ["nu ma mai regasesc", "ma simt strain de viata mea"],
  coerciție: ["sunt fortat", "ma obliga", "nu imi lasa de ales"],
  coerciţie: ["sunt fortat", "ma obliga", "nu imi lasa de ales"],
  coercitie: ["sunt fortat", "ma obliga", "nu imi lasa de ales"],
  echitate: ["sa fie corect pentru toti", "sa primeasca fiecare ce merita"],
  utilitate: ["la ce ajuta", "ce folos are", "cat bine produce"],
  maximizare: ["cel mai mult bine posibil", "sa ajute cat mai multi"],
  imparțialitate: ["fara sa favorizez pe cineva", "aceeasi masura pentru toti"],
  impartialitate: ["fara sa favorizez pe cineva", "aceeasi masura pentru toti"],
  eudaimonia: ["o viata buna", "sa traiesc bine", "sa devin un om implinit"],
  "inflorire umana": ["o viata implinita", "sa imi mearga bine ca om"],
  "suspendarea judecatii": ["nu ma pronunt inca", "nu stiu ce sa cred", "astept mai multe dovezi"],
  justificare: ["am motive sa cred", "pot explica de ce", "pe ce ma bazez"],
  temei: ["pe ce ma bazez", "ce motiv am"],
  determinism: ["totul este deja cauzat", "nu puteam ajunge la alt rezultat"],
  "liber arbitru": ["chiar aleg eu", "puteam face altfel", "decizia a fost a mea"],
  "responsabilitate morala": ["este vina mea", "pot fi tras la raspundere"],
  "conditie umana": ["cum este sa fii om", "lucrurile prin care trecem cu totii"],
};

function unique(values: string[]) {
  return [...new Set(values.map((value) => value.toLowerCase().trim()).filter(Boolean))];
}

function termWeight(term: string, role: "primary" | "secondary" | "disambiguation") {
  if (AMBIGUOUS[term]) return 1;
  if (term.includes(" ")) return role === "primary" ? 4 : 3;
  return role === "primary" ? 3 : 2;
}

const directions = Object.fromEntries(Object.entries(directionLabels).map(([id, direction]) => {
  const signals = direction.families.flatMap((family) => {
    const terms = family.romanian.flatMap((term) => {
      const normalized = term.toLowerCase();
      const alternatives = ACADEMIC[normalized] ?? [];
      return [{
        signal: normalized,
        kind: alternatives.length ? "academic-term" : "direct-term",
        weight: termWeight(normalized, family.role),
        family: family.concept,
        ambiguity: AMBIGUOUS[normalized] ?? null,
        conversationalAlternatives: alternatives,
      }];
    });
    const phrases = unique([
      ...family.colloquial,
      ...family.romanian.flatMap((term) => ACADEMIC[term.toLowerCase()] ?? []),
    ]).map((signal) => ({ signal, kind: "colloquial-phrase", weight: 5, family: family.concept, ambiguity: null, conversationalAlternatives: [] as string[] }));
    return [...terms, ...phrases];
  });

  const deduplicated = [...new Map(signals.map((signal) => [`${signal.family}:${signal.signal}`, signal])).values()];
  return [id, { label: direction.label, academicType: direction.academicType, signals: deduplicated }];
}));

const contextRules = [
  { terms: ["sens", "rost"], context: ["viata", "existenta", "traiesc", "moarte", "nimic nu conteaza"], direction: "existentialism_absurd", boost: 4 },
  { terms: ["sens"], context: ["cuvant", "propozitie", "definitie", "limbaj"], direction: "existentialism_absurd", penalty: -5 },
  { terms: ["control"], context: ["reactie", "calm", "ma consum", "accept"], direction: "stoicism", boost: 4 },
  { terms: ["control"], context: ["aleg", "fortat", "obligat", "vina"], direction: "free_will_determinism", boost: 4 },
  { terms: ["libertate", "liber"], context: ["aleg", "decizie", "vina", "puteam face altfel"], direction: "free_will_determinism", boost: 4 },
  { terms: ["libertate", "drept"], context: ["stat", "lege", "guvern", "drepturi", "egalitate"], direction: "justice_social_liberty", boost: 4 },
  { terms: ["bine", "rau"], context: ["rezultat", "consecinta", "pentru toti", "mai multi", "suferinta"], direction: "consequentialism", boost: 4 },
  { terms: ["bine"], context: ["ma simt", "sanatate", "sunt bine"], direction: "consequentialism", penalty: -4 },
  { terms: ["regula", "trebuie", "obligatie"], context: ["moral", "permis", "interzis", "promisiune", "datorie"], direction: "deontology", boost: 4 },
  { terms: ["caracter", "om bun"], context: ["devin", "virtute", "obicei", "curaj", "onest"], direction: "virtue_ethics", boost: 4 },
  { terms: ["adevar", "stiu", "dovada"], context: ["ma insel", "pot sti", "cum stiu", "pe ce ma bazez"], direction: "skepticism_knowledge", boost: 4 },
];

async function main() {
  await writeFile(new URL("./philosophy-sms-weights.json", import.meta.url), JSON.stringify({
    generatedAt: new Date().toISOString(),
    scale: { 1: "semnal ambiguu; necesita context", 2: "semnal secundar", 3: "termen direct", 4: "expresie academica specifica sau context boost", 5: "expresie colocviala puternica" },
    directions,
    contextRules,
  }, null, 2));
  console.log(`DEVTOOLS: generated weighted conversational lexicon for ${Object.keys(directions).length} directions.`);
}

main().catch((error) => { console.error(error); process.exitCode = 1; });
