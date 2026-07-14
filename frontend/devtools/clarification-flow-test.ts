// DEVTOOLS: verificare izolata a fluxului mixt Nu -> Da.
// Nu este importata de aplicatia publica.
import { analyzeThought } from "../src/lib/analyzer";

const thought =
  "Respect regula chiar daca provoaca mai multa suferinta si afecteaza mai multi oameni?";

async function main() {
  const initial = await analyzeThought(thought);
  const first = initial.clarificationCandidates[0];
  const second = initial.clarificationCandidates[1];

  if (!first || !second) {
    throw new Error("Inputul mixt nu a produs doua clarificari eligibile.");
  }
  if (first.direction !== "deontology") {
    throw new Error(`Prima directie asteptata era deontology, nu ${first.direction}.`);
  }
  if (second.direction !== "consequentialism") {
    throw new Error(
      `A doua directie asteptata era consequentialism, nu ${second.direction}.`,
    );
  }

  // Simulam "Nu" la prima intrebare prin alegerea urmatorului candidat,
  // apoi "Da" prin reanalizarea cu directia a doua confirmata.
  const confirmed = await analyzeThought(thought, second.direction);
  if (confirmed.confirmedDirection !== second.direction) {
    throw new Error("A doua directie nu a fost salvata ca directie confirmata.");
  }

  const initialSources = initial.sources.map((item) => item.title).join(" | ");
  const confirmedSources = confirmed.sources.map((item) => item.title).join(" | ");
  const recommendationChanged = initialSources !== confirmedSources;

  console.log(`Input: ${thought}`);
  console.log(`Prima clarificare: ${first.direction} (${first.score})`);
  console.log(`Raspuns: Nu`);
  console.log(`A doua clarificare: ${second.direction} (${second.score})`);
  console.log(`Raspuns: Da`);
  console.log(`Directie confirmata: ${confirmed.confirmedDirection}`);
  console.log(`Surse initiale: ${initialSources}`);
  console.log(`Surse dupa confirmare: ${confirmedSources}`);
  console.log(`Recomandarea s-a schimbat: ${recommendationChanged ? "Da" : "Nu"}`);

  if (!recommendationChanged) {
    throw new Error(
      "Fluxul confirma directia, dar recomandarea nu se schimba intre doua directii din aceeasi categorie.",
    );
  }
}

main().catch((error) => {
  console.error("Testul DEVTOOLS de clarificare a esuat:", error);
  process.exitCode = 1;
});

