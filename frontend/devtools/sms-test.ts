// DEVTOOLS: runner intern folosit de Codex pentru inspectarea raspunsurilor SMS.
// Nu este importat de aplicatia publica.
import { analyzeThought } from "../src/lib/analyzer";
import { smsTestCases } from "./sms-test-cases";

async function main() {
  for (const [index, thought] of smsTestCases.entries()) {
    const result = await analyzeThought(thought);

    console.log(`\n=== Test ${index + 1} ===`);
    console.log(`Input: ${thought}`);
    console.log(`Categorie: ${result.category}`);
    console.log(`Motiv: ${result.categoryReason}`);
    console.log(`Confidence: ${result.confidence}`);
    console.log(`Concepte: ${result.semanticConcepts.join(", ") || "-"}`);
    console.log(`Conflicte: ${result.semanticConflicts.join(" | ") || "-"}`);
    console.log(`Traseu: ${result.semanticPath.join(" -> ")}`);
    console.log(`Directii: ${result.directionScores.filter((item) => item.score >= 2).map((item) => `${item.direction}=${item.score}`).join(" | ") || "-"}`);
    console.log(`Intent: ${result.intent} (${result.intentReason})`);
    if (result.ethicsSubtag) console.log(`Subtag etic: ${result.ethicsSubtag}`);
    console.log(`Traducere: ${result.translation}`);
    console.log(
      `Surse: ${result.sources.map((source) => `${source.title} - ${source.author}`).join(" | ") || "-"}`,
    );
  }
}

main().catch((error) => {
  console.error("Runner-ul DEVTOOLS SMS a esuat:", error);
  process.exitCode = 1;
});
