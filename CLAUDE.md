# Pollyglot — Claude Code Config

## Project
PWA language flashcard app. Vite + React 18 + TypeScript (strict) + Tailwind + shadcn/ui + Firebase.

## Commands
- `npm run dev` — start dev server (port 5173)
- `npm run build` — TypeScript check + Vite build
- `npm run preview` — preview production build

## Key conventions
- All Firestore ops go through `src/lib/firestore/` — never call Firestore directly from components
- Path alias `@/` maps to `src/`
- shadcn components live in `src/components/ui/` — owned/editable source files
- Zustand stores in `src/stores/`, custom hooks in `src/hooks/`
- Zod schemas in `src/lib/validation.ts`
- TypeScript strict mode — no `any` without a comment explaining why

## Firebase
- Project: rookh-pollyglot
- Credentials in `.env.local` (gitignored)
- Firestore data model: `users/{uid}/categories/{catId}/words/{wordId}`
- Security rules in `firestore.rules`

## Implementation plan
See `/Users/Serhii_Fedotov/.claude/plans/humble-wondering-dongarra.md`
