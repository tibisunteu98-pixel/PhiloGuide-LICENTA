import { PhilosophicalDirection } from "@/lib/philosophical-directions";

export type SourceItem = {
  id: string;
  direction: PhilosophicalDirection;
  editorialRole: "foundational" | "alternative" | "complementary";
  title: string;
  author: string;
  originalYear: string;
  sourceType: "primary" | "academic_introduction" | "commentary";
  descriptionSourceBased: string;
  recommendationRationale: string;
  sourceUrl: string;
  coverUrl?: string;
  coverSourceUrl?: string;
  coverAlt?: string;
  limitations: string;
};

export const sourceCatalog: SourceItem[] = [
  {
    id: "camus-myth-of-sisyphus",
    direction: "existentialism_absurd",
    editorialRole: "foundational",
    title: "The Myth of Sisyphus",
    author: "Albert Camus",
    originalYear: "1942",
    sourceType: "primary",
    descriptionSourceBased:
      "Camus examineaza experienta absurdului si intrebarea daca viata poate fi traita fara un sens garantat din exterior.",
    recommendationRationale:
      "Este o introducere directa in relatia dintre absurd, sens si alegerea de a continua sa traiesti.",
    sourceUrl:
      "https://www.penguin.co.uk/books/56970/the-myth-of-sisyphus-by-camus-albert/9780141914176",
    limitations: "Acopera absurdul foarte bine, dar nu intregul existentialism.",
  },
  {
    id: "epictetus-discourses-selected-writings",
    direction: "stoicism",
    editorialRole: "foundational",
    title: "Discourses and Selected Writings",
    author: "Epictetus",
    originalYear: "secolul II e.n.",
    sourceType: "primary",
    descriptionSourceBased:
      "Textele disting intre ceea ce depinde de persoana si ceea ce nu poate fi controlat, punand accent pe judecata si reactie.",
    recommendationRationale:
      "Este potrivita pentru intrebari despre reactie, acceptare si actiune in fata situatiilor imposibil de schimbat.",
    sourceUrl:
      "https://www.penguin.co.uk/books/35501/discourses-and-selected-writings-by-epictetus/9780141917481",
    limitations: "Accentul este practic si etic, nu pe intreaga doctrina stoica.",
  },
  {
    id: "kane-contemporary-introduction-free-will",
    direction: "free_will_determinism",
    editorialRole: "foundational",
    title: "A Contemporary Introduction to Free Will",
    author: "Robert Kane",
    originalYear: "2005",
    sourceType: "academic_introduction",
    descriptionSourceBased:
      "Lucrarea prezinta principalele pozitii contemporane despre liberul arbitru, determinism si responsabilitate.",
    recommendationRationale:
      "Ofera cadrul necesar pentru intrebari despre posibilitatea de a alege altfel.",
    sourceUrl:
      "https://books.google.com/books/about/A_Contemporary_Introduction_to_Free_Will.html?id=9BRiQgAACAAJ",
    limitations: "Este o introducere academica si poate fi tehnica pentru incepatori.",
  },
  {
    id: "kant-groundwork-metaphysics-morals",
    direction: "deontology",
    editorialRole: "foundational",
    title: "Groundwork of the Metaphysics of Morals",
    author: "Immanuel Kant",
    originalYear: "1785",
    sourceType: "primary",
    descriptionSourceBased:
      "Kant formuleaza o etica a datoriei si examineaza principiile dupa care o actiune poate fi obligatorie moral.",
    recommendationRationale:
      "Este sursa fundamentala pentru evaluarea actiunilor prin reguli si datorii, nu numai prin rezultate.",
    sourceUrl:
      "https://www.cambridge.org/highereducation/books/kant-groundwork-of-the-metaphysics-of-morals/3C27822145D94F9E2F27362C1089810C",
    limitations: "Text fundamental, dar dificil pentru cititorii fara pregatire.",
  },
  {
    id: "mill-utilitarianism",
    direction: "consequentialism",
    editorialRole: "foundational",
    title: "Utilitarianism",
    author: "John Stuart Mill",
    originalYear: "1861/1863",
    sourceType: "primary",
    descriptionSourceBased:
      "Mill explica evaluarea morala prin fericire, suferinta si efectele actiunilor asupra celor implicati.",
    recommendationRationale:
      "Este potrivita cand alegerea este judecata in primul rand dupa urmarile produse.",
    sourceUrl:
      "https://www.cambridge.org/core/books/utilitarianism/3A446B8AF3BD081490C8BCD32493A94E",
    limitations: "Reprezinta utilitarismul, o forma importanta, dar nu unica, de consecintialism.",
  },
  {
    id: "aristotle-nicomachean-ethics",
    direction: "virtue_ethics",
    editorialRole: "foundational",
    title: "Nicomachean Ethics",
    author: "Aristotle",
    originalYear: "secolul IV i.e.n.",
    sourceType: "primary",
    descriptionSourceBased:
      "Aristotel analizeaza viata buna, virtutile si formarea caracterului prin alegeri si obiceiuri.",
    recommendationRationale:
      "Este sursa centrala pentru intrebari despre caracter si felul de persoana pe care il formeaza actiunile.",
    sourceUrl:
      "https://www.cambridge.org/highereducation/books/aristotle-nicomachean-ethics/960833F3F69116D70510F59BBA7EFDED",
    limitations: "Text fundamental, dar dificil si dependent de contextul filosofiei antice.",
  },
  {
    id: "pritchard-what-is-knowledge",
    direction: "skepticism_knowledge",
    editorialRole: "foundational",
    title: "What Is This Thing Called Knowledge?",
    author: "Duncan Pritchard",
    originalYear: "2023 (editia a 5-a)",
    sourceType: "academic_introduction",
    descriptionSourceBased:
      "Cartea introduce problemele cunoasterii, justificarii, adevarului si provocarile sceptice.",
    recommendationRationale:
      "Este accesibila pentru intrebari despre motivele pe care le avem sa consideram o credinta adevarata.",
    sourceUrl:
      "https://www.routledge.com/What-is-this-thing-called-Knowledge/Pritchard/p/book/9781032410692",
    limitations: "Acopera epistemologia mai larg, nu exclusiv scepticismul.",
  },
  {
    id: "rawls-theory-of-justice",
    direction: "justice_social_liberty",
    editorialRole: "foundational",
    title: "A Theory of Justice",
    author: "John Rawls",
    originalYear: "1971 (revizuita in 1999)",
    sourceType: "primary",
    descriptionSourceBased:
      "Rawls construieste principii pentru evaluarea institutiilor, libertatilor de baza si distributiei avantajelor sociale.",
    recommendationRationale:
      "Este potrivita pentru intrebari despre reguli sociale, institutii, echitate si libertati.",
    sourceUrl:
      "https://www.degruyterbrill.com/document/doi/10.4159/9780674042582/html?lang=en",
    limitations: "Accentul cade pe dreptatea distributiva si institutionala, nu pe toate formele libertatii sociale.",
  },
];
