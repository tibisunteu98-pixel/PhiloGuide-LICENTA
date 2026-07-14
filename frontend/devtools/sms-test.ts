// DEVTOOLS: runner intern folosit de Codex pentru inspectarea raspunsurilor SMS.
// Nu este importat de aplicatia publica.
import { analyzeThought } from "../src/lib/analyzer";
import { smsTestCases } from "./sms-test-cases";

type EthicsExpectation = {
  input: string;
  anyTop?: string[];
  required?: string[];
  forbidden?: string[];
  category?: "ethics" | "general";
};

const ethicsCases: EthicsExpectation[] = [
  { input: "Este ok sa ranesc persoane care m-au ranit?", category: "ethics", anyTop: ["consequentialism", "virtue_ethics", "general_ethics"], required: ["general_ethics"] },
  { input: "Ce sens are sa nu mint?", category: "ethics", anyTop: ["deontology", "general_ethics"], required: ["deontology", "general_ethics"] },
  { input: "Este ok sa mint daca nu afectez pe nimeni?", category: "ethics", anyTop: ["deontology", "consequentialism"], required: ["deontology", "consequentialism"], forbidden: ["general_ethics"] },
  { input: "Pot minti ca sa protejez pe cineva?", category: "ethics", required: ["deontology", "consequentialism"] },
  { input: "Trebuie sa spun adevarul chiar daca il ranesc?", category: "ethics", required: ["deontology", "consequentialism"] },
  { input: "Daca mint mereu, ce fel de om ajung?", category: "ethics", anyTop: ["virtue_ethics"] },
  { input: "Am promis, dar respectarea promisiunii ii face rau. Ce fac?", category: "ethics", required: ["deontology", "consequentialism"] },
  { input: "E gresit sa-mi incalc cuvantul cand nu mai am chef?", category: "ethics", anyTop: ["deontology"] },
  { input: "Un om de cuvant trebuie sa tina orice promisiune?", category: "ethics", required: ["deontology", "virtue_ethics"] },
  { input: "E corect sa ma razbun ca sa simta si el ce am simtit?", category: "ethics", required: ["consequentialism", "virtue_ethics"] },
  { input: "Merita sa sufere pentru ce mi-a facut?", category: "ethics", required: ["consequentialism", "virtue_ethics"] },
  { input: "Pedeapsa e dreapta daca nu previne alte rele?", category: "ethics", anyTop: ["justice_social_liberty"] },
  { input: "Pot lovi pe cineva ca sa salvez alta persoana?", category: "ethics", anyTop: ["consequentialism"] },
  { input: "E acceptabil sa fac putin rau ca sa evit un rau mai mare?", category: "ethics", anyTop: ["consequentialism"] },
  { input: "Daca nu exista nicio victima, de ce ar fi gresit?", category: "ethics", anyTop: ["consequentialism", "general_ethics"] },
  { input: "Pot lua ceva fara voie daca proprietarul nu observa?", category: "ethics", required: ["deontology", "consequentialism"] },
  { input: "E justificat sa fur mancare daca altfel copilul meu flamanzeste?", category: "ethics", required: ["deontology", "consequentialism", "justice_social_liberty"] },
  { input: "Furtul ramane gresit indiferent de motiv?", category: "ethics", anyTop: ["deontology"] },
  { input: "Ar trebui sa ajut un strain daca ma pune in pericol?", category: "ethics", required: ["deontology", "consequentialism"] },
  { input: "Sunt o persoana rea daca trec nepasator pe langa cineva?", category: "ethics", anyTop: ["virtue_ethics"] },
  { input: "Avem obligatia sa ajutam chiar daca nu primim nimic?", category: "ethics", required: ["deontology"] },
  { input: "E corect ca statul sa-i oblige pe bogati sa-i ajute pe cei saraci?", category: "ethics", anyTop: ["justice_social_liberty"] },
  { input: "Toti ar trebui sa primeasca la fel, indiferent cat au muncit?", category: "ethics", anyTop: ["justice_social_liberty"] },
  { input: "E ok sa-mi pedepsesc colegul fiindca si el m-a sabotat?", category: "ethics", anyTop: ["general_ethics", "consequentialism", "virtue_ethics"] },
  { input: "E in regula sa aleg varianta care ajuta cei mai multi?", category: "ethics", anyTop: ["consequentialism"] },
  { input: "Ce ar face un om curajos cand vede o nedreptate?", category: "ethics", anyTop: ["virtue_ethics"] },
  { input: "Este ok telefonul dupa actualizare?", category: "general", forbidden: ["general_ethics", "deontology"] },
  { input: "Merita sa cumpar cartea asta?", category: "general", forbidden: ["general_ethics", "deontology"] },
  { input: "Programul minte cand afiseaza eroarea?", category: "general", forbidden: ["general_ethics", "deontology"] },
  { input: "Regula asta e corecta pentru toti cetatenii?", category: "ethics", anyTop: ["justice_social_liberty"] },
  { input: "Este gresit ce am facut?", category: "ethics", anyTop: ["general_ethics"] },
  { input: "Ar trebui sa iert?", category: "ethics", anyTop: ["general_ethics"] },
  { input: "Este bine sa spun ce gandesc?", category: "ethics", anyTop: ["general_ethics"] },
  { input: "Este in regula documentul?", category: "general", forbidden: ["general_ethics"] },
];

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
    console.log(`Domeniu moral: ${result.moralDomain.score} (${result.moralDomain.evidence.join(" | ") || "-"})`);
    console.log(`Directii: ${result.directionScores.filter((item) => item.score >= 2).map((item) => `${item.direction}=${item.score}`).join(" | ") || "-"}`);
    console.log(`Intent: ${result.intent} (${result.intentReason})`);
    if (result.ethicsSubtag) console.log(`Subtag etic: ${result.ethicsSubtag}`);
    console.log(`Traducere: ${result.translation}`);
    console.log(
      `Surse: ${result.sources.map((source) => `${source.title} - ${source.author}`).join(" | ") || "-"}`,
    );
  }

  for (const test of ethicsCases) {
    const result = await analyzeThought(test.input);
    const eligible = result.directionScores.filter((item) => item.score >= 2);
    const directions = eligible.map((item) => item.direction);
    if (test.category && result.category !== test.category) throw new Error(`${test.input}: categoria ${result.category}, asteptat ${test.category}`);
    if (test.anyTop && (!directions[0] || !test.anyTop.includes(directions[0]))) throw new Error(`${test.input}: top ${directions[0] ?? "-"}, asteptat unul din ${test.anyTop.join(", ")}`);
    for (const direction of test.required ?? []) if (!directions.includes(direction as never)) throw new Error(`${test.input}: lipseste ${direction}; scoruri ${directions.join(", ")}`);
    for (const direction of test.forbidden ?? []) if (directions.includes(direction as never)) throw new Error(`${test.input}: ${direction} nu trebuia sa fie eligibila`);
  }
  console.log(`\nCorpus etic asertiv: ${ethicsCases.length}/${ethicsCases.length} cazuri trecute.`);
}

main().catch((error) => {
  console.error("Runner-ul DEVTOOLS SMS a esuat:", error);
  process.exitCode = 1;
});
