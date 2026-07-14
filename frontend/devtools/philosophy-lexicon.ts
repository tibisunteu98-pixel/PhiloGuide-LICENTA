// DEVTOOLS: lexicon controlat si familii romanesti pentru filtrarea rezultatelor corpusului.

import type { DirectionId } from "./philosophy-corpus";

export type LexicalFamily = {
  concept: string;
  english: string[];
  romanian: string[];
  colloquial: string[];
  role: "primary" | "secondary" | "disambiguation";
};

export const directionLabels: Record<DirectionId, { label: string; academicType: string; families: LexicalFamily[] }> = {
  existentialism_absurd: { label: "Existentialism si absurd", academicType: "curent filosofic + problema inrudita", families: [
    { concept: "meaning", english: ["meaning", "meaningful", "meaningless", "meaninglessness"], romanian: ["sens", "rost", "semnificatie", "lipsit de sens"], colloquial: ["ce rost are", "nimic nu conteaza", "la ce bun"], role: "primary" },
    { concept: "existence", english: ["existence", "existential", "human condition"], romanian: ["existenta", "existential", "conditie umana"], colloquial: ["de ce exist", "pentru ce traiesc"], role: "primary" },
    { concept: "authenticity", english: ["authenticity", "authentic", "inauthenticity", "self-deception", "bad faith"], romanian: ["autenticitate", "autentic", "neautentic", "autoamagire"], colloquial: ["nu traiesc viata mea", "ma prefac", "fac ce asteapta ceilalti"], role: "primary" },
    { concept: "freedom-choice", english: ["freedom", "choice", "choices", "commitment", "responsibility"], romanian: ["libertate", "alegere", "angajament", "responsabilitate"], colloquial: ["eu aleg cine devin", "alegerile mele ma definesc"], role: "secondary" },
    { concept: "finitude-anxiety", english: ["death", "finitude", "anxiety", "anguish", "absurd", "alienation", "nothingness"], romanian: ["moarte", "finitudine", "anxietate", "angoasa", "absurd", "alienare", "neant"], colloquial: ["oricum o sa mor", "ma simt strain de viata mea"], role: "secondary" },
  ]},
  stoicism: { label: "Stoicism", academicType: "scoala filosofica elenistica", families: [
    { concept: "virtue-reason", english: ["virtue", "virtues", "reason", "rationality", "wisdom"], romanian: ["virtute", "ratiune", "rational", "intelepciune"], colloquial: ["sa fac ce tine de mine", "sa judec limpede"], role: "primary" },
    { concept: "judgment-impression", english: ["judgment", "judgments", "impression", "impressions", "assent"], romanian: ["judecata", "impresie", "asentiment", "interpretare"], colloquial: ["nu faptul ma tulbura ci cum il vad"], role: "primary" },
    { concept: "nature-fate", english: ["nature", "natural", "fate", "cosmic", "providential"], romanian: ["natura", "natural", "destin", "ordine"], colloquial: ["nu pot schimba ce s-a intamplat"], role: "secondary" },
    { concept: "emotion-control", english: ["emotion", "emotions", "passion", "passions", "control", "indifferent", "indifferents"], romanian: ["emotie", "pasiune", "control", "indiferent"], colloquial: ["de ce ma consum", "cum imi controlez reactia", "cum raman calm"], role: "secondary" },
  ]},
  free_will_determinism: { label: "Libertate si determinism", academicType: "problema metafizica si morala", families: [
    { concept: "free-will", english: ["free will", "freedom", "free action", "self-determination", "sourcehood"], romanian: ["liber arbitru", "libertate", "actiune libera", "autodeterminare"], colloquial: ["chiar aleg eu", "depinde de mine"], role: "primary" },
    { concept: "determinism-causation", english: ["determinism", "deterministic", "causation", "cause", "causes", "necessity"], romanian: ["determinism", "cauza", "cauzalitate", "necesitate"], colloquial: ["tot ce fac are o cauza", "era inevitabil"], role: "primary" },
    { concept: "alternatives-control", english: ["alternative", "alternatives", "ability", "control", "do otherwise", "choice", "choices"], romanian: ["alternativa", "posibilitate", "control", "alegere"], colloquial: ["puteam face altfel", "nu am avut de ales"], role: "primary" },
    { concept: "responsibility-blame", english: ["moral responsibility", "responsibility", "blame", "praise", "accountability", "desert"], romanian: ["responsabilitate morala", "vina", "lauda", "raspundere", "merit"], colloquial: ["mai e vina mea", "pot fi tras la raspundere"], role: "secondary" },
  ]},
  deontology: { label: "Etica datoriei", academicType: "familie de teorii etice normative", families: [
    { concept: "duty-obligation", english: ["duty", "duties", "obligation", "obligations", "required", "requirement"], romanian: ["datorie", "obligatie", "obligatoriu", "cerinta"], colloquial: ["trebuie sa", "sunt dator sa"], role: "primary" },
    { concept: "permission-prohibition", english: ["permission", "permitted", "permissible", "forbidden", "prohibition"], romanian: ["permisiune", "permis", "interzis", "interdictie"], colloquial: ["am voie sa", "este interzis sa"], role: "primary" },
    { concept: "rule-norm", english: ["rule", "rules", "norm", "norms", "principle", "principles", "right", "wrong"], romanian: ["regula", "norma", "principiu", "corect", "gresit"], colloquial: ["pot incalca regula", "este gresit chiar daca"], role: "primary" },
    { concept: "intention-agent", english: ["intention", "intentions", "agent", "action", "actions", "respect"], romanian: ["intentie", "agent", "actiune", "respect"], colloquial: ["conteaza ce am intentionat"], role: "secondary" },
  ]},
  consequentialism: { label: "Etica consecintelor", academicType: "familie de teorii etice normative", families: [
    { concept: "consequence-result", english: ["consequence", "consequences", "outcome", "outcomes", "result", "results", "effect", "effects"], romanian: ["consecinta", "rezultat", "efect"], colloquial: ["ce se intampla dupa", "conteaza rezultatul"], role: "primary" },
    { concept: "good-welfare", english: ["good", "bad", "welfare", "well-being", "benefit", "harm"], romanian: ["bine", "rau", "bunastare", "beneficiu", "prejudiciu"], colloquial: ["face mai mult bine decat rau", "cine are de suferit"], role: "primary" },
    { concept: "maximize-utility", english: ["maximize", "maximizes", "maximizing", "utility", "utilitarianism", "net good"], romanian: ["maximizare", "utilitate", "utilitarism", "bine net"], colloquial: ["binele cel mai mare", "ajuta cei mai multi"], role: "primary" },
    { concept: "pleasure-suffering", english: ["pleasure", "pain", "happiness", "suffering", "impartial", "impartiality"], romanian: ["placere", "durere", "fericire", "suferinta", "impartialitate"], colloquial: ["cat rau produce", "e mai bine pentru toti"], role: "secondary" },
  ]},
  virtue_ethics: { label: "Etica virtutii", academicType: "familie de teorii etice normative", families: [
    { concept: "virtue-character", english: ["virtue", "virtues", "character", "trait", "traits", "vice", "vices"], romanian: ["virtute", "caracter", "trasatura", "viciu"], colloquial: ["ce fel de om sunt", "ce spune asta despre mine"], role: "primary" },
    { concept: "practical-wisdom", english: ["practical wisdom", "wisdom", "phronesis", "judgment", "experience"], romanian: ["intelepciune practica", "intelepciune", "judecata", "experienta"], colloquial: ["cum stiu ce e potrivit aici"], role: "primary" },
    { concept: "flourishing-good-life", english: ["flourishing", "eudaimonia", "happiness", "good life", "living well"], romanian: ["inflorire umana", "eudaimonia", "fericire", "viata buna"], colloquial: ["cum traiesc bine", "cum devin mai bun"], role: "primary" },
    { concept: "moral-development", english: ["habit", "habits", "education", "development", "courage", "honesty", "generosity", "compassion"], romanian: ["obicei", "educatie", "dezvoltare", "curaj", "onestitate", "generozitate", "compasiune"], colloquial: ["cum imi schimb caracterul", "este curaj sau inconstienta"], role: "secondary" },
  ]},
  skepticism_knowledge: { label: "Scepticism si cunoastere", academicType: "pozitie si familie de argumente epistemologice", families: [
    { concept: "knowledge-doubt", english: ["knowledge", "know", "skepticism", "skeptical", "doubt"], romanian: ["cunoastere", "a sti", "scepticism", "sceptic", "indoiala"], colloquial: ["de unde stiu", "daca ma insel"], role: "primary" },
    { concept: "justification-evidence", english: ["justification", "justified", "evidence", "reason", "reasons", "warrant"], romanian: ["justificare", "justificat", "dovada", "motiv", "temei"], colloquial: ["ce dovezi am", "de ce ar trebui sa cred"], role: "primary" },
    { concept: "belief-truth", english: ["belief", "beliefs", "truth", "true", "false", "proposition"], romanian: ["credinta", "convingere", "adevar", "adevarat", "fals", "propozitie"], colloquial: ["faptul ca eu cred il face adevarat"], role: "primary" },
    { concept: "suspension-appearance", english: ["suspension of judgment", "suspend judgment", "appearance", "appearances", "perception", "hypothesis"], romanian: ["suspendarea judecatii", "aparenta", "perceptie", "ipoteza"], colloquial: ["poate doar mi se pare", "nu pot decide ce sa cred"], role: "secondary" },
  ]},
  justice_social_liberty: { label: "Dreptate si libertate sociala", academicType: "domeniu de filosofie sociala si politica", families: [
    { concept: "justice-equality", english: ["justice", "equality", "equal", "fairness", "fair", "inequality"], romanian: ["dreptate", "egalitate", "egal", "echitate", "corect", "inegalitate"], colloquial: ["este corect ca", "de ce unii au mai mult"], role: "primary" },
    { concept: "liberty-constraint", english: ["liberty", "freedom", "constraint", "constraints", "obstacle", "obstacles", "coercion"], romanian: ["libertate", "constrangere", "obstacol", "coercitie"], colloquial: ["imi limiteaza libertatea", "sunt fortat de lege"], role: "primary" },
    { concept: "distribution-opportunity", english: ["distribution", "distributive", "opportunity", "opportunities", "benefit", "benefits", "burden", "burdens"], romanian: ["distributie", "oportunitate", "sansa", "beneficiu", "povara"], colloquial: ["avem aceleasi sanse", "cine ar trebui sa primeasca"], role: "primary" },
    { concept: "rights-authority", english: ["right", "rights", "law", "laws", "authority", "state", "institution", "institutions", "desert", "merit"], romanian: ["drept", "drepturi", "lege", "autoritate", "stat", "institutie", "merit"], colloquial: ["de ce trebuie sa respect legea", "cine are dreptul sa decida"], role: "secondary" },
  ]},
};

