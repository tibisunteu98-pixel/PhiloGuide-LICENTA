# Thesis App Setup (PC)

## Recommended stack (aligned with your sources)
- Frontend: TypeScript + React (Next.js)
- Backend/API: Node.js + TypeScript
- Database/Auth local: SQLite + Drizzle, parole hash-uite si sesiuni server-side
- Database/Auth deploy/B2B: PostgreSQL managed (Supabase ramane o optiune)
- Data modeling/query layer: TanStack tools where useful

## IDE choice
- `Visual Studio` is fine if your university uses it.
- For this web project, `Visual Studio Code` is the best fit and is already installed.
- You can keep both installed.

## Current status on this PC
- Git: installed
- Node.js + npm: installed
- VS Code: installed
- pnpm: missing
- Python: missing (optional for this stack)

## Install next (manual)
1. Install pnpm (recommended package manager)
   - `npm install -g pnpm`
2. (Optional) Install Python 3.12+ only if you need data scripts.
3. In VS Code, install extensions:
   - ESLint
   - Prettier
   - Tailwind CSS IntelliSense
   - GitLens
   - SQLite pentru demo local; PostgreSQL/Supabase numai pentru deploy/B2B

## Working folders
- frontend/
- backend/
- docs/
- data/
- scripts/

## Next step with Codex
When you are ready, tell me: `start project scaffold`.
I will generate the full app skeleton and run commands for you.

## Checklist release local PhiloGuide

1. Copiaza `frontend/.env.local.example` si configureaza parolele demo plus
   `PHILOGUIDE_RATE_LIMIT_SECRET` (minimum 32 bytes aleatoare).
2. Pastreaza `PHILOGUIDE_TRUST_PROXY=false` local; activeaza-l numai in spatele
   unui proxy controlat. Diagnosticul SMS este implicit ascuns si se activeaza
   doar pentru demo cu `NEXT_PUBLIC_SHOW_SMS_DEBUG=true`.
3. Ruleaza `pnpm dev:db:migrate`, suita `dev:*test`, `pnpm lint`, `pnpm build`
   si `pnpm audit`. Nu porni simultan mai multe procese SQLite.
4. Verifica dry-run-ul `pnpm dev:retention-cleanup`; foloseste `-- --apply`
   numai cand doresti aplicarea politicii pentru datele tehnice.
5. Pentru deploy/B2B migreaza la PostgreSQL si limiter distribuit, configureaza
   proxy trust, backup, secret manager si observabilitate centralizata.
