# Codex Handoff - PhiloGuide Bachelor Thesis Project

Last updated: 2026-07-11

This handoff is for a future Codex task continuing the same bachelor thesis project. It is intentionally detailed and operational. It includes the product objective, collaboration rules, current application state, thesis-writing state, research decisions, file changes, unresolved questions, and recommended next steps.

---

## 1. Full Objective

Build a bachelor/licenta project for a Romanian computer science/economics student at Universitatea Romano-Americana.

The project is called **PhiloGuide**.

The product is a web application that helps users transform informal/colloquial philosophical thoughts into clearer philosophical categories, guided questions, and book/source recommendations. The application is meant to bridge the gap between ordinary users who have philosophical questions and academic/specialized philosophical sources that they would not normally know how to access.

The project has two deliverables:

1. **Application / website**
   - A demonstrable web app.
   - Current implementation is a local MVP using Next.js/React/TypeScript.
   - It contains a rule-based Semantic Mapping System (`SMS`) and mock book recommendations.
   - Later direction: integrate a cloud LLM/API, guided by SMS, and eventually source retrieval/RAG.

2. **Written thesis in Romanian**
   - A Word document explaining idea, market/business value, technical design, project management, implementation, user roles, flows, reports, and economic justification.
   - Must be written in Romanian in academic style.
   - Must not cite unofficial Notion notes as official sources.
   - The official university guide may be cited as institutional requirement source.

The user wants to understand what is happening enough to explain/correct it later. Explanations should avoid assuming programming knowledge.

---

## 2. Crucial Collaboration Requirements

These are hard user preferences from the conversation.

### 2.1 Do not execute when the user only asks a question

The user explicitly corrected previous behavior:

- If the user asks a question about the project, answer in chat.
- Do **not** modify code/Word automatically unless the request clearly asks to apply/change/delete/implement.
- Before larger or non-obvious changes, explain what will change and why.

Small direct edits are okay when the user explicitly requests them, e.g. “change title”, “delete this”, “apply this”.

### 2.2 Word / thesis language

- Thesis must be written in Romanian.
- Style: academic but not pompous.
- Avoid excessive English unless the term is a standard technical term (`LLM`, `API`, `affiliate links`, `RAG`).
- First time using an abbreviation, expand it.
- Do not refer to the friend’s thesis project content as source or comparison. It can be used only as very broad structural inspiration.
- Do not use Notion professor notes as explicit textual source in the thesis unless the same idea appears in official faculty guide.

### 2.3 App/UI text

Due to repeated encoding/mojibake problems, UI/code-facing text currently prefers ASCII without Romanian diacritics.

Example: use `Gandul sau intrebarea ta`, not `Gândul sau întrebarea ta`.

There are still some diacritics in a few files from earlier, but general current direction is ASCII for app UI until encoding is cleaned systematically.

### 2.4 Product stance

Do not display internal development explanations in the final product UI.

Example: a previous `AI integration stage` panel was removed because the user considered it irrelevant and inappropriate for the product UI.

---

## 3. Current Workspace / Paths

Project root:

`C:\Users\Tibi\Documents\Codex\2026-05-29\i-m-gonna-use-you-to\thesis-app`

Frontend app:

`C:\Users\Tibi\Documents\Codex\2026-05-29\i-m-gonna-use-you-to\thesis-app\frontend`

Main thesis Word document:

`C:\Users\Tibi\Documents\Codex\2026-05-29\i-m-gonna-use-you-to\thesis-app\thesis-writing\Licenta_Draft_Master_v2_actualizat.docx`

Sources file:

`C:\Users\Tibi\Documents\Codex\2026-05-29\i-m-gonna-use-you-to\thesis-app\thesis-writing\surse.md`

Previous reconstructed conversation journal:

`C:\Users\Tibi\Documents\Codex\2026-05-29\i-m-gonna-use-you-to\thesis-app\conversatie_codex_licenta_philoguide.md`

This handoff file:

`C:\Users\Tibi\Documents\Codex\2026-05-29\i-m-gonna-use-you-to\thesis-app\HANDOFF_Codex_PhiloGuide.md`

There is no active git repository in the thesis-app/frontend folder, based on previous checks. Do not assume git revert is available.

---

## 4. Current Technical Stack

Frontend/application stack:

- **Next.js 16.2.6**
- **React 19.2.4**
- **TypeScript 5.9.3**
- **Tailwind CSS 4**
- **localStorage** for demo auth and analytics
- Package manager: `pnpm` in user terminal

Relevant scripts from `frontend/package.json`:

```json
{
  "dev": "next dev",
  "build": "next build",
  "start": "next start",
  "lint": "eslint"
}
```

Dev server command from frontend folder:

```powershell
pnpm dev
```

Then open:

`http://localhost:3000`

Note: in the assistant environment, running `pnpm`, `tsc`, or `eslint` sometimes fails because `pnpm` is not in PATH or because reading executables in `node_modules/.pnpm` gives `EPERM`. The user can often run these commands locally in their terminal.

---

## 5. Current Application Features

### 5.1 Main page

File:

`frontend/src/app/page.tsx`

Current main page contains:

- Title: `PhiloGuide`
- Small label: `Filosofie ghidata`
- Input textarea: `Gandul sau intrebarea ta`
- Analyze button
- Current role/session card
- Link to login/profile/logout
- Link to admin reports
- Analysis result section with:
  - detected category/debug
  - confidence
  - SMS concepts
  - SMS conflicts
  - ethics subtag when relevant
  - intent
  - philosophical translation
  - relevant traditions
  - guided questions
  - recommended mock sources
  - simulated affiliate click button
  - simulated attributed purchase button

UI was lightly cleaned up with a gradient background, header, card styling, and rounded sections. It is not a full design system.

### 5.2 API route

File:

`frontend/src/app/api/analyze/route.ts`

Flow:

- Receives POST body `{ thought }`.
- Validates non-empty thought.
- Calls `analyzeThought(thought)` from `src/lib/analyzer.ts`.
- Returns structured JSON.

### 5.3 Auth and roles

Files:

- `frontend/src/components/auth-provider.tsx`
- `frontend/src/components/route-guards.tsx`
- `frontend/src/lib/auth-roles.ts`
- `frontend/src/app/login/page.tsx`
- `frontend/src/app/profile/page.tsx`

Roles:

- `guest`
- `user`
- `admin`

Permissions:

- `guest`: `analyze:use`
- `user`: `analyze:use`, `profile:read`, `profile:update`, `sources:save`
- `admin`: all user permissions plus `admin:dashboard:read`, `admin:users:manage`, `admin:content:manage`

Auth is local demo only using `localStorage`. Admin demo password is `admin123`.

### 5.4 Admin reports

File:

`frontend/src/app/admin/reports/page.tsx`

Uses local analytics from:

`frontend/src/lib/analytics-local.ts`

Metrics currently tracked:

- total visits
- unique users
- analysis requests
- recommendation views
- affiliate clicks
- attributed purchases
- session minutes/session count
- page views/top pages

Admin reports show:

- total visits
- unique users
- analysis requests
- average session duration
- recommendation views
- affiliate clicks
- attributed purchases
- affiliate CTR
- purchase conversion rate
- estimated affiliate revenue in EUR
- reference user flows
- top pages

This supports thesis/business argument about affiliate conversion and B2B value.

---

## 6. Semantic Mapping System (SMS)

### 6.1 Meaning of SMS

User and Codex agreed to call the internal system `SMS`.

Internally:

**SMS = Semantic Mapping System**

In thesis text, prefer:

**sistem de mapare semantica**

Avoid abbreviating it as `SMS` in the thesis because SMS commonly means text message. Internally between user/Codex, `SMS` is okay.

### 6.2 Product role of SMS

SMS is the core intellectual/technical contribution of the project.

It maps colloquial user language to philosophical concepts/categories using:

- keyword signals
- phrase signals
- colloquial signals
- context rules
- weights
- penalties/counterweights
- conflicts
- confidence
- category fallback

The goal is not to imitate an LLM manually forever. The goal is to build an explainable semantic control layer that later guides an LLM.

### 6.3 Current SMS file

File:

`frontend/src/lib/semantic-mapping.ts`

Exports:

- `SemanticConcept`
- `SemanticMappingResult`
- `analyzeSemanticMapping(normalized: string)`

Current concept union:

```ts
export type SemanticConcept =
  | "free_will"
  | "personal_responsibility"
  | "external_constraint"
  | "existential_meaning"
  | "practical_purpose"
  | "semantic_meaning"
  | "moral_judgment"
  | "moral_permission"
  | "justice_or_fairness";
```

Current result:

```ts
export type SemanticMappingResult = {
  category: Category;
  categoryReason: string;
  confidence: "low" | "medium" | "high";
  concepts: SemanticConcept[];
  conflicts: string[];
};
```

### 6.4 Current SMS colloquial signals

Examples currently implemented:

Freedom/free will:

- `puteam face altfel`
- `nu am avut de ales`
- `am ales eu`
- `control`
- `controleaza`
- `fortat`
- `obligat`
- `impins`
- `ma controleaza`
- `sunt fortat`
- `m-a obligat`

Ethics/responsibility:

- `vina`
- `vinovat`
- `e vina mea`
- `sunt vinovat`
- `mai e vina mea`
- `e bine sa`
- `e rau sa`
- `este corect sa`
- `nu e corect`
- `am voie sa`
- `ar trebui sa`
- `este permis sa`
- `nedrept`
- `corect`
- `incorect`
- `nu e drept`
- `nu este drept`
- `mi se pare nedrept`

Meaning/purpose:

- `ce rost are`
- `la ce bun`
- `nimic nu conteaza`
- `pentru ce traiesc`
- `are rost sa`
- `merita sa`
- `ce castig daca`

### 6.5 Current SMS context rules

Examples implemented:

- `sens` + `viata/existenta/rost/absurd/traiesc` -> boost meaning, concept `existential_meaning`
- `sens` + `cuvant/propozitie/definitie/semantic/limbaj` -> penalty meaning, conflict `sens semantic vs sens existential`, concept `semantic_meaning`
- `bine` + `moral/rau/corect/dator/voie` -> boost ethics, concept `moral_judgment`
- `bine` + `ma simt/sunt/sanatate/ok` -> penalty ethics, conflict `bine ca stare personala vs bine moral`
- `liber` + `aleg/alegere/decizie/vina/control` -> boost freedom, concept `free_will`
- `liber` + political/legal terms -> small penalty, conflict `libertate politico-juridica vs liber arbitru`
- `drept` + `civil/lege/constitutie/juridic` -> penalty ethics, conflict `drept juridic vs dreptate morala`

### 6.6 Current categories

Categories currently remain limited:

- `freedom`
- `meaning`
- `ethics`
- `general`

This is intentional. The user does not want premature category explosion. Deontology is not a main category; it is a subtag under ethics.

### 6.7 Current analyzer integration

File:

`frontend/src/lib/analyzer.ts`

`analyzeThought(thought)` currently:

1. Normalizes input with `normalizeRo`.
2. Calls `analyzeSemanticMapping(normalized)`.
3. Uses SMS category/categoryReason/confidence/concepts/conflicts.
4. Detects intent:
   - `definitional`
   - `normative`
   - `practical`
   - `reflective`
5. Detects ethics subtag if category is ethics:
   - `deontic`
   - `consequential`
   - `virtue`
   - `general`
6. Builds a template translation.
7. Builds follow-up questions.
8. Gets mock sources using `getSourcesForCategory(category, thought, 3)`.

Important: translation remains template-based and fairly simple. SMS has been improved more than the final generated text.

### 6.8 Current response type

File:

`frontend/src/lib/analysis-types.ts`

`AnalysisResponse` includes:

- `original`
- `translation`
- `category`
- `categoryReason`
- `confidence`
- `semanticConcepts`
- `semanticConflicts`
- `intent`
- `intentReason`
- `ethicsSubtag?`
- `traditions`
- `followUpQuestions`
- `sources`

`aiIntegration` was removed. Do not reintroduce an “AI integration stage” panel into final UI unless explicitly asked.

---

## 7. Existing Keyword/Research Documents

Files:

- `frontend/docs-keyword-bank.md`
- `frontend/docs-keyword-context-research.md`

Key research decisions:

- Do not treat `sens` as automatically existential.
- Detect semantic/linguistic context, e.g. `sensul cuvantului`.
- Treat `libertate` differently in metaphysical vs political/legal contexts.
- Treat `responsabilitate` as potentially ethics or freedom depending on co-occurrence.
- Do not add `deontology` as main category yet; use ethics subtag `deontic`.
- Use fallback `general` when scores are close.
- The user stressed that keyword lists must include colloquial language, not just academic terms like `determinism`.

Important user correction:

`determinism` is not a good example of colloquial user language. Users are more likely to say:

- `daca tot ce fac are o cauza`
- `daca nu puteam face altfel`
- `chiar aleg eu?`
- `e vina mea?`
- `sunt influentat de familie/educatie`
- `ma controleaza circumstantele`

---

## 8. Recommended Demo Questions

Use these to show SMS behavior:

1. `Daca nu puteam face altfel, mai e vina mea?`
   - Shows colloquial free will + responsibility.

2. `Care este sensul cuvantului drept?`
   - Shows semantic conflict. `sens` should not automatically mean existential meaning; `drept` may be semantic/juridical/moral.

3. `Ce rost are sa continui daca nimic nu conteaza?`
   - Shows existential meaning.

4. `Ma simt bine azi, dar nu stiu daca e moral ce fac.`
   - Shows counterweight: `bine` as personal state vs `moral` as ethics.

5. `Nu e drept sa fiu obligat sa aleg asta.`
   - Shows mixed ethics/freedom: justice, constraint, choice.

6. `Am voie sa mint daca asta protejeaza pe cineva?`
   - Shows normative ethics and rule/consequence tension.

7. `Simt ca familia si educatia mea ma controleaza si nu aleg cu adevarat.`
   - Shows control, influence, autonomy.

8. `Are rost sa invat filosofie daca nu ma ajuta practic?`
   - Shows practical purpose vs existential meaning.

9. `Este corect sa incalc o regula daca rezultatul este mai bun pentru toti?`
   - Shows deontic/consequential ethics tension.

10. `Sunt liber daca statul imi limiteaza alegerile prin lege?`
   - Shows political/legal freedom vs free will conflict.

---

## 9. Mock Sources / Recommendations

File:

`frontend/src/data/sources.ts`

Currently contains mock book/source catalog:

- `On Liberty` - John Stuart Mill
- `Existentialism Is a Humanism` - Jean-Paul Sartre
- `Man's Search for Meaning` - Viktor E. Frankl
- `Meditations` - Marcus Aurelius
- `Nicomachean Ethics` - Aristotle
- `Groundwork of the Metaphysics of Morals` - Immanuel Kant
- `The Problems of Philosophy` - Bertrand Russell

Source retrieval:

`frontend/src/lib/source-retriever.ts`

Simple tag scoring by category and thought tag matches. This is intentionally mock/simple.

User believes the recommendation step is secondary compared to robust translation/SMS: once category/translation is strong, book recommendation becomes easier.

---

## 10. AI/LLM Direction

### 10.1 Core conceptual decision

The user clarified the desired AI model:

AI should not be a free chatbot.

The product should have:

1. A manually built initial SMS.
2. LLM integration later, constrained by SMS.
3. LLM used for two purposes:
   - controlled interpretation of user questions;
   - assisted expansion of SMS itself.

This is a key project identity:

**AI-assisted semantic mapping, not generic chatbot answering.**

### 10.2 LLM role for user-facing analysis

Future LLM should receive:

- original user input
- SMS category scores
- SMS concepts
- SMS conflicts
- current category candidates
- source candidates
- strict output schema

It should return structured JSON, e.g.:

```json
{
  "category": "ethics",
  "confidence": "medium",
  "conflicts": ["rule vs consequence"],
  "reformulatedQuestion": "...",
  "recommendedBooks": []
}
```

### 10.3 LLM role for SMS expansion

LLM should later be used internally/admin-side to propose:

- new colloquial phrases
- new keywords
- new concept mappings
- new conflict rules
- suggested weights
- test examples
- source-based justification

But it should not auto-commit changes. User/admin validates.

Conceptual flow:

```text
Trusted philosophy sources
        -> retrieval/search
        -> controlled LLM
        -> proposed SMS extensions
        -> human/admin validation
        -> updated SMS
        -> better analyzer
```

### 10.4 Cloud vs local

User PC hardware discovered manually:

- 8 GB RAM
- GPU shared memory 4 GB

Local model options discussed:

- Ollama + `qwen2.5:3b` as realistic local option.
- `qwen2.5:7b` likely too heavy.
- Larger models not recommended locally on current hardware.

Cloud options discussed:

- OpenAI API
- Mistral API
- other LLM cloud providers

Current recommendation:

- Use cloud API for quality.
- Keep local SMS as control/explainability layer.
- Later add retrieval/RAG over trusted philosophical sources.

### 10.5 Technical terms explained to user

- LLM = Large Language Model
- API = communication point between app and logic/service
- Endpoint = specific API route such as `/api/analyze`
- JSON = structured data format
- MVP = Minimum Viable Product
- RAG = Retrieval-Augmented Generation
- Ollama = local app for running LLMs
- Apache 2.0 = permissive software/model license

---

## 11. Thesis / Word State

Main Word document:

`thesis-writing/Licenta_Draft_Master_v2_actualizat.docx`

Writing must be in Romanian.

Important current thesis positioning:

- The written thesis should speak as if describing the final intended product, not constantly saying “we may add AI later.”
- However, do not overpromise extreme AI capability.
- The real current implementation can be discussed as development stage/presentation, but the thesis body should retain final product logic.

### 11.1 Chapter 2 current direction

Chapter 2 has been restructured into real subheadings:

- `2.1 Analiza pietei`
- `2.2 Modelul de afaceri si generarea veniturilor`
- `2.3 Plan de marketing`
- `2.4 Analiza costurilor si proiectii financiare`
- `2.5 Concluzie`

A paragraph was added in 2.1 using market data:

- US print book sales approx. 783 million units in 2024.
- Adult fiction approx. 201 million units.
- Philosophy is not often reported as a separate major segment in public industry reports.
- This suggests an accessibility/visibility problem for broad audiences, not necessarily absence of philosophical interest.

Chapter 2 business direction:

- The public standalone app exists, but economic justification is primarily **B2B**.
- Main partners: publishers, bookstores, online book platforms.
- Product can function as chatbot/API module integrated in partner ecosystems.
- Monetization mainly through `affiliate links`.
- Reports track usage/conversion to show partner value.

User corrected marketing section:

- Marketing should not be mainly direct-to-consumer.
- Marketing should focus on publishers/libraries/book platforms.
- Standalone public web access is secondary economically: demo, validation, user access.

### 11.2 Friend thesis usage rule

A friend’s completed thesis exists and was read for style/structure. User explicitly said:

- Do not refer to that project.
- Do not use its business logic as analogy.
- Do not let it influence the content direction.
- It may only serve as broad aesthetic/structural reference.

### 11.3 Notion/source usage rule

Notion professor notes were used internally to understand requirements, but should not be quoted/cited in thesis unless corroborated by official university guide.

### 11.4 Source file

`thesis-writing/surse.md` contains various sources collected earlier, including SEP/IEP/Britannica/OpenAI sources. Be careful before adding new web sources: user previously wanted sources saved, but later also insisted no file edits without clear confirmation.

---

## 12. Research Decisions and Sources

### 12.1 Philosophy keyword research

Used/recorded sources include:

- Stanford Encyclopedia of Philosophy - Free Will
- Stanford Encyclopedia of Philosophy - The Meaning of Life
- Stanford Encyclopedia of Philosophy - Moral Theory
- Stanford Encyclopedia of Philosophy - Virtue Ethics
- Stanford Encyclopedia of Philosophy - Theories of Meaning
- Internet Encyclopedia of Philosophy - Responsibility
- Britannica entries on The Myth of Sisyphus, On Liberty, The Republic, Leviathan, A Theory of Justice, Semantics
- Snowball Romanian stemming
- spaCy Romanian pipelines
- SEP/IEP/Britannica for Plato/Socrates/deontology

Core research insight:

- The same word can occur in different registers.
- Example: `sens` can be existential, semantic/linguistic, practical, or moral depending on context.
- SMS must use context and conflicts, not only keyword presence.

### 12.2 Market research

Sources discussed:

- Circana BookScan via Publishers Weekly/Publishers Lunch/Library Journal.
- AAP StatShot.
- NielsenIQ BookData.
- BookStats / Bookstat.
- Open Library was considered but later deprioritized as less relevant because number of uploaded works is not the same as market demand/sales.

Important market decision:

- Use book sales and professional industry reporting where possible.
- Do not rely on number of books uploaded to a library as market proof.
- Philosophy sales by category were not found publicly in a clean comparable way.
- This absence/low visibility can support the argument that philosophy is a specialized and less accessible segment, but avoid claiming exact philosophy sales without data.

Suggested thesis wording already used/adapted:

The public reporting of book markets shows large general book/fiction volume, while philosophy is not often separated as a major public category. This supports an accessibility problem: users may have philosophical questions, but the path from colloquial question to specialized source is not obvious.

---

## 13. File Changes / Important Files

### 13.1 Files added or meaningfully changed recently

Added:

- `frontend/src/lib/semantic-mapping.ts`
  - New SMS layer with colloquial signals, context rules, conflicts, confidence.

Deleted:

- `frontend/src/lib/ai-provider.ts`
  - Removed because user rejected `AI integration stage` product panel.
  - `aiIntegration` is no longer part of `AnalysisResponse`.

Changed:

- `frontend/src/lib/analysis-types.ts`
  - Added `confidence`, `semanticConcepts`, `semanticConflicts`.
  - Removed `AiIntegrationStatus` and `aiIntegration`.

- `frontend/src/lib/analyzer.ts`
  - Uses `analyzeSemanticMapping(normalized)`.
  - Returns SMS fields in `AnalysisResponse`.
  - Retains intent detection, ethics subtag, traditions, template translation, follow-up questions, source retrieval.

- `frontend/src/app/page.tsx`
  - Title changed to `PhiloGuide`.
  - Removed subtitle/AI integration stage.
  - Added light visual cleanup.
  - Displays SMS debug: confidence, concepts, conflicts.
  - Keeps source cards and affiliate/purchase simulation buttons.

- `thesis-writing/Licenta_Draft_Master_v2_actualizat.docx`
  - Chapter 2 restructured and expanded.
  - 2.1 market analysis paragraph inserted.
  - 2.3/2.4/2.5 updated with B2B-first marketing, cost/projection logic, economic feasibility.

- `conversatie_codex_licenta_philoguide.md`
  - Reconstructed project conversation journal.

- `HANDOFF_Codex_PhiloGuide.md`
  - This file.

### 13.2 Important current files to inspect first in future task

- `frontend/src/lib/semantic-mapping.ts`
- `frontend/src/lib/analyzer.ts`
- `frontend/src/lib/analysis-types.ts`
- `frontend/src/app/page.tsx`
- `frontend/src/app/api/analyze/route.ts`
- `frontend/src/data/sources.ts`
- `frontend/src/lib/source-retriever.ts`
- `frontend/src/app/admin/reports/page.tsx`
- `frontend/src/lib/analytics-local.ts`
- `frontend/docs-keyword-bank.md`
- `frontend/docs-keyword-context-research.md`
- `thesis-writing/Licenta_Draft_Master_v2_actualizat.docx`

---

## 14. Current Known Issues / Risks

### 14.1 No git safety net

No active git repo in the project folder was found earlier. Be careful with destructive changes. Prefer small patches. Do not rely on git revert.

### 14.2 Encoding / diacritics

There were repeated issues with Romanian diacritics showing as question marks or mojibake. Current app UI tends to use ASCII Romanian without diacritics. `normalize-ro.ts` still contains replacements for proper Romanian diacritics and may include history from earlier encoding fixes.

Future cleanup should:

- remove BOMs where safe;
- standardize files as UTF-8 without BOM;
- decide whether app UI will stay ASCII or support Romanian diacritics properly.

### 14.3 SMS not fully tested

After adding `semantic-mapping.ts`, automated `tsc`/`eslint` checks could not reliably run in assistant environment due to `EPERM` in `node_modules`. User should run:

```powershell
cd C:\Users\Tibi\Documents\Codex\2026-05-29\i-m-gonna-use-you-to\thesis-app\frontend
pnpm dev
```

Then test demo questions manually.

### 14.4 SMS debug is visible in product UI

Current UI still shows debug-style fields:

- `Categorie detectata (debug)`
- `confidence`
- `concepte SMS`
- `conflicte SMS`
- `intent`

This is useful for presentation to professor, but may need hiding or restyling later for final user-facing product.

### 14.5 Auth and reports are demo-only

Auth is localStorage. Analytics are localStorage. Reports are simulated. This is acceptable for MVP/demo, but should be clearly described as prototype or replaced later with database/auth.

### 14.6 Recommendations are mock/simple

Book recommendations are tag-based mock items. Later product should connect to real catalog/API or curated source database.

### 14.7 LLM integration not implemented

Only conceptual direction exists. There is no actual OpenAI/Mistral/Ollama provider currently in code. `ai-provider.ts` was removed because its panel was inappropriate for product UI.

---

## 15. Unresolved Questions

1. Which cloud LLM provider will be used first?
   - OpenAI API was recommended for structured output and quality.
   - Mistral/OpenRouter are alternatives.

2. Should the first LLM integration be user-facing analysis or admin-side SMS expansion?
   - User emphasized that LLM-assisted SMS expansion is important.
   - But user-facing controlled interpretation is also core product direction.

3. Should SMS debug remain visible in demo UI?
   - Useful for professor demo.
   - Not appropriate for polished final product.

4. Should UI text remain ASCII or switch back to Romanian diacritics after encoding cleanup?

5. Should Supabase/PostgreSQL be reintroduced?
   - It was attempted/discussed earlier but reverted/deferred.
   - Current app is localStorage only.

6. What exact book source/catalog API should be used later?
   - Possibilities: publisher/bookstore affiliate catalogs, Open Library for metadata, curated academic bibliography, bookstore API if partner exists.

7. Should Chapter 3/4 of Word be developed next, or should coding continue first?
   - User has alternated between Word and coding depending on deadline.

---

## 16. Recommended Next Steps

### Immediate app steps

1. Start app locally:

```powershell
cd C:\Users\Tibi\Documents\Codex\2026-05-29\i-m-gonna-use-you-to\thesis-app\frontend
pnpm dev
```

2. Test SMS demo questions manually.

3. Note bad classifications and adjust `semantic-mapping.ts` weights/context rules.

4. Improve UI display of SMS result:
   - Replace raw debug with nicer cards like:
     - `Interpretare`
     - `Concepte identificate`
     - `Ambiguitati detectate`
     - `Nivel de siguranta`
   - Keep explanatory value for professor demo without looking like raw developer debug.

5. Add a small demo script/page or documented list of test questions for presentation.

### Near-term SMS steps

1. Add more colloquial signals for:
   - identity/personhood
   - knowledge/truth
   - suffering/death
   - justice/social fairness
   - authenticity/self-deception

2. Split current SMS config from logic:
   - `semantic-mapping.ts` can become engine.
   - rules/signals can move to `semantic-rules.ts` or JSON later.

3. Add test cases as data:

```ts
input -> expected category/concepts/conflicts/confidence
```

4. Add confidence explanation in UI.

### LLM integration steps

1. Define structured schema for LLM output.
2. Add server-side provider abstraction, but do not display provider status in UI.
3. Use SMS result as pre-analysis sent to LLM.
4. Return user-facing refined translation/reformulation.
5. Later add admin route for LLM-generated SMS suggestions.

### Thesis next steps

1. Update written thesis to describe `sistem de mapare semantica` accurately.
2. Add technical chapter explanation of SMS:
   - input normalization;
   - colloquial signal detection;
   - weighted scoring;
   - context rules;
   - conflict rules;
   - confidence;
   - future LLM expansion.
3. Continue Chapter 3/4 based on current app reality.
4. Keep wording final-product oriented but do not claim completed LLM if not implemented.

---

## 17. Suggested Explanation for Professor

If asked what the app currently demonstrates:

> Aplicatia demonstreaza un sistem de mapare semantica prin care formularile colocviale ale utilizatorului sunt transformate in categorii filosofice. Sistemul foloseste keyword-uri, expresii naturale, ponderi, reguli de context si conflicte de interpretare. De exemplu, termenul `sens` nu este tratat automat ca sens existential, deoarece poate aparea si in context semantic, precum `sensul cuvantului`. Acest strat explicabil urmeaza sa ghideze integrarea unui LLM, astfel incat modelul AI sa nu raspunda liber, ci intr-un cadru controlat de reguli si surse.

If asked what technologies were used:

> Proiectul este dezvoltat in TypeScript, cu React si Next.js. Interfata este construita in React, iar ruta `/api/analyze` proceseaza intrebarile utilizatorului. Pentru prototip, autentificarea si rapoartele sunt simulate local prin localStorage. In etapa urmatoare, aplicatia poate fi extinsa cu un LLM cloud si cu o baza de date pentru surse, utilizatori si rapoarte reale.

If asked why AI is needed:

> AI-ul nu este folosit ca chatbot generic, ci ca extensie controlata a sistemului de mapare semantica. Rolul lui este sa interpreteze limbajul natural in cadrul regulilor definite si, ulterior, sa propuna extinderi ale sistemului pe baza unor surse filosofice sigure.

---

## 18. Style Notes for Future Codex

- Use Romanian with the user by default.
- Be patient and explanatory. User is not comfortable with programming terminology.
- Expand abbreviations the first time: LLM, MVP, API, RAG.
- Do not over-hype AI.
- Do not claim training/fine-tuning unless actually implemented or clearly hypothetical.
- Distinguish:
  - prompt-guided LLM;
  - RAG;
  - fine-tuning;
  - local model;
  - cloud API.
- Keep the product academically defensible and realistic.
- Avoid turning the thesis into a philosophy essay; keep it as an applied software/business project.
- Avoid changing Word/code if user asks only for explanation.
- Before big file edits, state what will be changed.
