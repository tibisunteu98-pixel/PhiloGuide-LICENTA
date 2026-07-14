// DEVTOOLS: verificare interna a contractului editorial; nu este importata de produs.

import assert from "node:assert/strict";
import { sourceCatalog } from "../src/data/sources";
import { PhilosophicalDirection } from "../src/lib/philosophical-directions";
import { getSourcesForDirection } from "../src/lib/source-retriever";

const roles = ["foundational", "alternative", "complementary"] as const;
const directions: PhilosophicalDirection[] = [
  "existentialism_absurd",
  "stoicism",
  "free_will_determinism",
  "deontology",
  "consequentialism",
  "virtue_ethics",
  "skepticism_knowledge",
  "justice_social_liberty",
];
const ids = new Set<string>();

assert.equal(sourceCatalog.length, 27, "Catalogul trebuie sa aiba 24 de carti directionale si 3 generale.");

for (const item of sourceCatalog) {
  assert(!ids.has(item.id), `ID duplicat: ${item.id}`);
  ids.add(item.id);
  assert(item.title.trim(), `Titlu lipsa: ${item.id}`);
  assert(item.author.trim(), `Autor lipsa: ${item.id}`);
  assert(item.descriptionSourceBased.trim(), `Descriere lipsa: ${item.id}`);
  assert(item.recommendationRationale.trim(), `Ratiune lipsa: ${item.id}`);
  assert(item.editorialDifference.trim(), `Diferenta editoriala lipsa: ${item.id}`);
  assert(item.limitations.trim(), `Limitare lipsa: ${item.id}`);
  assert.doesNotThrow(() => new URL(item.sourceUrl), `URL invalid: ${item.id}`);
  assert.equal(item.coverUrl, undefined, `Coperta nevalidata nu trebuie publicata: ${item.id}`);
  assert.equal(item.coverFallback, "generic-direction-cover");
}

for (const direction of directions) {
  const books = sourceCatalog.filter((item) => item.direction === direction);
  assert.equal(books.length, 3, `${direction} trebuie sa aiba exact 3 carti.`);
  assert.deepEqual(
    books.map((item) => item.editorialRole),
    roles,
    `${direction} trebuie sa pastreze ordinea rolurilor editoriale.`,
  );
}

const generalBooks = sourceCatalog.filter((item) => item.direction === undefined);
assert.equal(generalBooks.length, 3, "Fallback-ul general trebuie sa aiba exact 3 carti.");
assert.deepEqual(
  generalBooks.map((item) => item.editorialRole),
  roles,
  "Fallback-ul general trebuie sa pastreze ordinea rolurilor editoriale.",
);
assert.deepEqual(
  getSourcesForDirection(undefined).map((item) => item.id),
  generalBooks.map((item) => item.id),
  "Retriever-ul trebuie sa livreze triada generala cand nu exista directie eligibila.",
);

console.log("Catalog valid: 24 carti directionale + 3 carti generale, cu roluri editoriale complete.");
