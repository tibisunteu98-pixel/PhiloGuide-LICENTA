// DEVTOOLS: corpus academic fix pentru research-ul SMS; nu este importat de produs.

export type DirectionId =
  | "existentialism_absurd"
  | "stoicism"
  | "free_will_determinism"
  | "deontology"
  | "consequentialism"
  | "virtue_ethics"
  | "skepticism_knowledge"
  | "justice_social_liberty";

export type CorpusSource = {
  direction: DirectionId;
  title: string;
  authors: string;
  institution: string;
  version: string;
  url: string;
  accessed: "2026-07-11";
  relevance: string;
};

export const corpusSources: CorpusSource[] = [
  { direction: "existentialism_absurd", title: "Existentialism", authors: "Kevin Aho", institution: "Stanford Encyclopedia of Philosophy", version: "current entry, substantive revision 2023", url: "https://plato.stanford.edu/entries/existentialism/", accessed: "2026-07-11", relevance: "libertate, alegere, autenticitate, anxietate, absurd si sens" },
  { direction: "stoicism", title: "Stoicism", authors: "Jacob Klein and Brad Inwood", institution: "Stanford Encyclopedia of Philosophy", version: "Spring 2024 archive", url: "https://plato.stanford.edu/archives/spr2024/entries/stoicism/", accessed: "2026-07-11", relevance: "virtute, ratiune, natura, judecata si emotii" },
  { direction: "stoicism", title: "Stoicism", authors: "David Sedley", institution: "Routledge Encyclopedia of Philosophy", version: "v1, 1998", url: "https://www.rep.routledge.com/articles/thematic/stoicism/v-1", accessed: "2026-07-11", relevance: "sistemul stoic si vocabularul sau etic" },
  { direction: "free_will_determinism", title: "Free Will", authors: "Timothy O'Connor and Christopher Franklin", institution: "Stanford Encyclopedia of Philosophy", version: "Fall 2023 archive", url: "https://plato.stanford.edu/archives/fall2023/entries/freewill/", accessed: "2026-07-11", relevance: "control, alternative, autodeterminare si responsabilitate morala" },
  { direction: "free_will_determinism", title: "Arguments for Incompatibilism", authors: "Kadri Vihvelin", institution: "Stanford Encyclopedia of Philosophy", version: "current entry, revision 2022", url: "https://plato.stanford.edu/entries/incompatibilism-arguments/", accessed: "2026-07-11", relevance: "determinism, posibilitatea de a proceda altfel si vina" },
  { direction: "deontology", title: "Deontological Ethics", authors: "Larry Alexander and Michael Moore", institution: "Stanford Encyclopedia of Philosophy", version: "current entry, revision 2024", url: "https://plato.stanford.edu/entries/ethics-deontological/", accessed: "2026-07-11", relevance: "obligatii, interdictii, permisiuni si norme" },
  { direction: "consequentialism", title: "Consequentialism", authors: "Walter Sinnott-Armstrong", institution: "Stanford Encyclopedia of Philosophy", version: "Spring 2023 archive", url: "https://plato.stanford.edu/archives/spr2023/entries/consequentialism/", accessed: "2026-07-11", relevance: "rezultate, bine net, maximizare si utilitarism" },
  { direction: "virtue_ethics", title: "Virtue Ethics", authors: "Rosalind Hursthouse and Glen Pettigrove", institution: "Stanford Encyclopedia of Philosophy", version: "Spring 2021 archive", url: "https://plato.stanford.edu/archives/spr2021/entries/ethics-virtue/", accessed: "2026-07-11", relevance: "caracter, virtuti, intelepciune practica si inflorire" },
  { direction: "skepticism_knowledge", title: "Skepticism", authors: "Peter Klein", institution: "Stanford Encyclopedia of Philosophy", version: "current entry, revision 2026", url: "https://plato.stanford.edu/entries/skepticism/", accessed: "2026-07-11", relevance: "cunoastere, justificare, indoiala si suspendarea judecatii" },
  { direction: "justice_social_liberty", title: "Distributive Justice", authors: "Julian Lamont and Christi Favor", institution: "Stanford Encyclopedia of Philosophy", version: "current entry", url: "https://plato.stanford.edu/entries/justice-distributive/", accessed: "2026-07-11", relevance: "egalitate, bunuri, poveri, oportunitati si merit" },
  { direction: "justice_social_liberty", title: "Positive and Negative Liberty", authors: "Ian Carter", institution: "Stanford Encyclopedia of Philosophy", version: "Spring 2024 archive", url: "https://plato.stanford.edu/archives/spr2024/entries/liberty-positive-negative/", accessed: "2026-07-11", relevance: "libertate, constrangeri, obstacole si autodeterminare" },
];

