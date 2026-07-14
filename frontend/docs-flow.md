# How this MVP works (step by step)

1. You type a philosophical thought in `src/app/page.tsx` UI.
2. The UI sends a POST request to `/api/analyze`.
3. API route `src/app/api/analyze/route.ts` validates input.
4. Route calls `analyzeThought(...)` from `src/lib/analyzer.ts`.
5. Analyzer returns structured JSON:
   - translation
   - guided questions
   - source recommendations
6. UI renders that result.

## Why this structure matters
- We can replace only `analyzer.ts` when we add real LLM.
- UI and API stay stable.
- Easier to explain in thesis: presentation layer, API layer, AI service layer.
