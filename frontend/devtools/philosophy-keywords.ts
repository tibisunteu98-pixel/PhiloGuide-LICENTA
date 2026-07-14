// DEVTOOLS: analiza reproductibila a corpusului academic pentru SMS.

import { writeFile } from "node:fs/promises";
import { corpusSources, type DirectionId } from "./philosophy-corpus";
import { directionLabels } from "./philosophy-lexicon";

const STOPWORDS = new Set(`a about above after again against all am an and any are as at be because been before being below between both but by can could did do does doing down during each few for from further had has have having he her here hers herself him himself his how i if in into is it its itself just me more most my myself no nor not now of off on once only or other our ours ourselves out over own same she should so some such than that the their theirs them themselves then there these they this those through to too under until up very was we were what when where which while who whom why will with you your yours yourself yourselves philosophy philosophical philosopher philosophers theory theories entry section also may might one two first second however thus therefore`.split(/\s+/));

const PHRASES = [
  "free will", "moral responsibility", "do otherwise", "practical wisdom",
  "human flourishing", "suspension of judgment", "negative liberty",
  "positive liberty", "moral obligation", "moral rule", "good consequences",
];

function visibleText(html: string): string {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<nav[\s\S]*?<\/nav>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&(?:nbsp|amp|quot|#39);/g, " ")
    .replace(/\s+/g, " ")
    .toLowerCase();
}

function tokens(text: string): string[] {
  return (text.match(/[a-z][a-z'-]{2,}/g) ?? []).filter(
    (word) => !STOPWORDS.has(word) && !/^\d/.test(word),
  );
}

const count = (items: string[]) => {
  const result = new Map<string, number>();
  for (const item of items) result.set(item, (result.get(item) ?? 0) + 1);
  return result;
};

async function main() {
  const documents = await Promise.all(corpusSources.map(async (source) => {
    const response = await fetch(source.url, { headers: { "user-agent": "PhiloGuide academic research DEVTOOLS/1.0" } });
    if (!response.ok) throw new Error(`${response.status} ${source.url}`);
    const text = visibleText(await response.text());
    return { source, text, words: tokens(text) };
  }));

  const directions = [...new Set(corpusSources.map((source) => source.direction))];
  const allCounts = count(documents.flatMap((document) => document.words));
  const totalWords = documents.reduce((sum, document) => sum + document.words.length, 0);

  const result = Object.fromEntries(directions.map((direction) => {
    const docs = documents.filter((document) => document.source.direction === direction);
    const words = docs.flatMap((document) => document.words);
    const local = count(words);
    const ranked = [...local].map(([term, frequency]) => {
      const globalFrequency = allCounts.get(term) ?? frequency;
      const localRate = frequency / words.length;
      const backgroundRate = Math.max((globalFrequency - frequency) / Math.max(totalWords - words.length, 1), 1 / totalWords);
      const specificity = Math.log2(localRate / backgroundRate);
      const documentFrequency = docs.filter((document) => document.words.includes(term)).length;
      return { term, frequency, documentFrequency, specificity: Number(specificity.toFixed(3)) };
    }).filter((item) => item.frequency >= 2 && item.specificity > 0).sort((a, b) => b.specificity - a.specificity || b.frequency - a.frequency).slice(0, 40);

    const phraseStats = PHRASES.map((phrase) => ({
      phrase,
      frequency: docs.reduce((sum, document) => sum + (document.text.match(new RegExp(`\\b${phrase.replace(/ /g, "\\s+")}\\b`, "g"))?.length ?? 0), 0),
    })).filter((item) => item.frequency > 0).sort((a, b) => b.frequency - a.frequency);

    const families = directionLabels[direction].families.map((family) => {
      const variants = family.english.map((variant) => ({
        variant,
        frequency: docs.reduce((sum, document) => sum + (document.text.match(new RegExp(`\\b${variant.replace(/[.*+?^${}()|[\\]\\]/g, "\\$&").replace(/ /g, "\\s+")}\\b`, "g"))?.length ?? 0), 0),
      }));
      return { ...family, frequency: variants.reduce((sum, item) => sum + item.frequency, 0), variants: variants.filter((item) => item.frequency > 0) };
    }).sort((a, b) => b.frequency - a.frequency);

    return [direction, { label: directionLabels[direction].label, academicType: directionLabels[direction].academicType, wordCount: words.length, documents: docs.length, rawRanked: ranked, corpusPhrases: phraseStats, filteredFamilies: families }];
  })) as Record<DirectionId, unknown>;

  await writeFile(new URL("./philosophy-keyword-results.json", import.meta.url), JSON.stringify({ generatedAt: new Date().toISOString(), method: "frequency + document frequency + log2 local/background specificity", sources: corpusSources, directions: result }, null, 2));
  console.log(`DEVTOOLS: analyzed ${documents.length} documents / ${totalWords} filtered tokens.`);
}

main().catch((error) => { console.error(error); process.exitCode = 1; });
