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
  "general_ethics",
];
const expectedCounts: Record<PhilosophicalDirection, number> = {
  existentialism_absurd: 3,
  stoicism: 3,
  free_will_determinism: 3,
  deontology: 3,
  consequentialism: 3,
  virtue_ethics: 3,
  skepticism_knowledge: 3,
  justice_social_liberty: 3,
  general_ethics: 1,
};
const ids = new Set<string>();

assert.equal(sourceCatalog.length, 27, "Catalogul trebuie sa aiba 24 de carti pentru directiile clasice, 1 GE si 2 generale.");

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
  assert.equal(books.length, expectedCounts[direction], `${direction} are o cardinalitate editoriala gresita.`);
  const expectedRoles = direction === "general_ethics" ? ["foundational"] : roles;
  assert.deepEqual(books.map((item) => item.editorialRole), expectedRoles, `${direction}: roluri editoriale gresite.`);
}

const generalBooks = sourceCatalog.filter((item) => item.direction === undefined);
assert.equal(generalBooks.length, 2, "Fallback-ul general trebuie sa aiba exact 2 carti.");
assert.deepEqual(
  generalBooks.map((item) => item.editorialRole),
  ["foundational", "complementary"],
  "Fallback-ul general trebuie sa pastreze rolurile Plato + Nagel.",
);
assert.deepEqual(generalBooks.map((item) => item.id), ["general-plato-five-dialogues", "general-nagel-what-does-it-all-mean"]);
assert.deepEqual(getSourcesForDirection("general_ethics").map((item) => item.id), ["general-ethics-blackburn-ethics-vsi"]);
assert.deepEqual(
  getSourcesForDirection(undefined).map((item) => item.id),
  generalBooks.map((item) => item.id),
  "Retriever-ul trebuie sa livreze triada generala cand nu exista directie eligibila.",
);

console.log("Catalog valid: 8×3 carti, 1 general_ethics si 2 fallback general.");
