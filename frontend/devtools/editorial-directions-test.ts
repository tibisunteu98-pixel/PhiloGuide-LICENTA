// DEVTOOLS: validare interna pentru continutul editorial M4 si maparea catalogului.
import assert from "node:assert/strict";
import { editorialDirections } from "../src/data/editorial-directions";
import { sourceCatalog } from "../src/data/sources";

assert.equal(editorialDirections.length, 8, "Catalogul Explore trebuie sa aiba exact 8 directii.");
assert.equal(new Set(editorialDirections.map((item) => item.id)).size, 8, "ID-urile directiilor trebuie sa fie unice.");

const starters = editorialDirections.flatMap((item) => item.starters);
assert.equal(starters.length, 16, "Trebuie sa existe exact 16 startere.");
assert.equal(new Set(starters).size, 16, "Starterele trebuie sa fie distincte.");

for (const direction of editorialDirections) {
  assert.ok(direction.title.trim(), `${direction.id}: titlu lipsa.`);
  assert.ok(direction.summary.trim().split(/\s+/).length >= 60, `${direction.id}: rezumat sub 60 de cuvinte.`);
  assert.ok(direction.summary.trim().split(/\s+/).length <= 100, `${direction.id}: rezumat peste 100 de cuvinte.`);
  assert.equal(direction.concepts.length, 5, `${direction.id}: sunt necesare exact 5 concepte.`);
  assert.equal(direction.starters.length, 2, `${direction.id}: sunt necesare exact 2 startere.`);
  assert.match(direction.academicUrl, /^https:\/\/plato\.stanford\.edu\//, `${direction.id}: sursa nu este SEP.`);
  assert.ok(direction.boundary.trim(), `${direction.id}: delimitare lipsa.`);

  const books = sourceCatalog.filter((source) => source.direction === direction.id);
  assert.equal(books.length, 3, `${direction.id}: Explore trebuie sa primeasca exact 3 carti.`);
  assert.deepEqual(
    new Set(books.map((source) => source.editorialRole)),
    new Set(["foundational", "alternative", "complementary"]),
    `${direction.id}: rolurile editoriale sunt incomplete.`,
  );
}

console.log("M4 editorial integrity: 8 directii, 16 startere si 8 × 3 carti validate.");
