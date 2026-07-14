// DEVTOOLS: validare interna pentru continutul editorial M4 si maparea catalogului.
import assert from "node:assert/strict";
import { editorialDirections } from "../src/data/editorial-directions";
import { sourceCatalog } from "../src/data/sources";

assert.equal(editorialDirections.length, 9, "Catalogul Explore trebuie sa aiba exact 9 noduri.");
assert.equal(new Set(editorialDirections.map((item) => item.id)).size, 9, "ID-urile nodurilor trebuie sa fie unice.");

const starters = editorialDirections.flatMap((item) => item.starters);
assert.equal(starters.length, 18, "Trebuie sa existe exact 18 startere.");
assert.equal(new Set(starters).size, 18, "Starterele trebuie sa fie distincte.");

for (const direction of editorialDirections) {
  assert.ok(direction.title.trim(), `${direction.id}: titlu lipsa.`);
  assert.ok(direction.summary.trim().split(/\s+/).length >= 60, `${direction.id}: rezumat sub 60 de cuvinte.`);
  assert.ok(direction.summary.trim().split(/\s+/).length <= 100, `${direction.id}: rezumat peste 100 de cuvinte.`);
  assert.equal(direction.concepts.length, 5, `${direction.id}: sunt necesare exact 5 concepte.`);
  assert.equal(direction.starters.length, 2, `${direction.id}: sunt necesare exact 2 startere.`);
  assert.match(direction.academicUrl, /^https:\/\/(plato\.stanford\.edu|www\.rep\.routledge\.com)\//, `${direction.id}: sursa academica nepermisa.`);
  assert.ok(direction.boundary.trim(), `${direction.id}: delimitare lipsa.`);

  const books = sourceCatalog.filter((source) => source.direction === direction.id);
  const expectedCount = direction.id === "general_ethics" ? 1 : 3;
  assert.equal(books.length, expectedCount, `${direction.id}: cardinalitate Explore gresita.`);
  const expectedRoles = direction.id === "general_ethics"
    ? new Set(["foundational"])
    : new Set(["foundational", "alternative", "complementary"]);
  assert.deepEqual(new Set(books.map((source) => source.editorialRole)), expectedRoles, `${direction.id}: rolurile editoriale sunt incomplete.`);
}

const generalEthics = editorialDirections.find((item) => item.id === "general_ethics");
assert.equal(generalEthics?.kind, "editorialProblemArea", "GE trebuie marcat ca arie editoriala.");

console.log("Integritate editoriala: 9 noduri, 18 startere, cardinalitati 8×3 + 1 validate.");
