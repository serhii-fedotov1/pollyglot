Project Overview
Build a production-ready Progressive Web App for language flashcards, specifically designed for English vocabulary learning but domain-agnostic. The app is a personal tool for a single user and their spouse initially, so keep the scope tight and the code clean. Prioritize code quality, clear structure, and a polished UX over feature breadth.
Tech Stack (non-negotiable)

Vite + React 18 + TypeScript (strict mode enabled)
Tailwind CSS for styling
shadcn/ui for components (install via the shadcn CLI, not as a package)
Firebase for backend:

Firebase Auth (email/password only for now — no OAuth providers)
Cloud Firestore for data


React Router v6 for routing
Zustand for client state (lightweight — no Redux)
Vite PWA plugin (vite-plugin-pwa) with workbox for PWA capabilities
Zod for runtime validation of forms and Firestore data
React Hook Form for form handling
Lucide React for icons

Core Requirements
1. Authentication

Email + password sign-up and login using Firebase Auth
Protected routes — unauthenticated users are redirected to /login
Persistent session (user stays logged in across browser restarts)
Logout functionality accessible from the main nav/header
Simple password reset flow via Firebase's sendPasswordResetEmail
Client-side validation: email format, password min 8 chars
Clear error messages (map Firebase error codes to human-readable messages — do not show raw Firebase errors to the user)

2. Data Model
Firestore structure:
users/{userId}
  - email: string
  - displayName: string
  - createdAt: timestamp

users/{userId}/categories/{categoryId}
  - name: string
  - description?: string
  - color?: string  // hex color for UI accent
  - createdAt: timestamp
  - updatedAt: timestamp
  - wordCount: number  // denormalized for efficiency

users/{userId}/categories/{categoryId}/words/{wordId}
  - term: string           // the word/phrase in English
  - translation: string    // the translation/definition
  - exampleSentence?: string
  - notes?: string
  - createdAt: timestamp
  - timesReviewed: number
  - timesCorrect: number
Categories and words are per-user (nested under user document) — this simplifies security rules and keeps data isolated.
3. Features (MVP scope)
Category management:

List all user's categories on the home/dashboard page
Create, rename, delete categories (with a confirmation dialog for delete)
Each category shows the word count and last-reviewed timestamp
Pick a color accent when creating (5–6 preset colors is fine)

Word management (within a category):

View all words in a category as a list
Add new words — form with term, translation, optional example sentence, optional notes
Edit and delete existing words
Bulk-add mode: paste multiple words at once in format term - translation (one per line)

Flashcard review session ("Play a round"):

User selects a category and starts a round
Cards are presented one at a time in randomized order
Input validation mode: user sees the term (or translation — make direction toggleable: EN→UK or UK→EN) and must type the answer
On submit:

If correct: green feedback, brief animation, auto-advance after 800ms
If incorrect: red feedback, show correct answer, require user to click "Next" to continue
Be lenient with validation: case-insensitive, trim whitespace, ignore trailing punctuation. For multiple valid translations, allow the user to separate them with / or ; in the translation field, and accept any match.


At the end of the round, show:

Score (X/Y correct)
List of words answered incorrectly so the user can review them
"Review mistakes" button that starts a new round with only the missed words
"Done" button back to the category


Update timesReviewed and timesCorrect in Firestore per word after each round (batch write, not per-card)

PWA requirements:

Installable on mobile and desktop
Custom app icon (generate a simple placeholder SVG icon — something clean and minimal, like a stylized card or letter)
Offline-first shell: the app loads even without internet (cached static assets)
Firestore's built-in offline persistence enabled so users can review cards without internet (writes sync when back online)
Proper manifest.json with name, short_name, theme colors, display standalone

4. Design & UX
Design direction: minimal, clean, modern. Think Linear, Vercel, or Notion. White/light background, generous whitespace, subtle shadows, refined typography. NOT corporate SaaS-looking, NOT over-designed.

Font: Inter (via @fontsource/inter or Google Fonts)
Dark mode support via Tailwind's dark: classes + a toggle in the header
Use shadcn/ui for: Button, Input, Dialog, Card, Form, Toast, DropdownMenu, Select, Label, Textarea, AlertDialog, Skeleton
Mobile-first responsive — it MUST feel great on a phone since it's a PWA
Smooth transitions but no gratuitous animations. Use framer-motion only if genuinely useful for the card-flip during review
Keyboard-friendly: during a flashcard round, Enter submits the answer; after an incorrect answer, Enter or Space advances to the next card

Page structure:

/login — login page
/signup — registration page
/ — dashboard: list of categories, create-category button
/category/:id — category detail: list of words, add/edit/delete, "Start round" button
/category/:id/play — active flashcard round
/category/:id/play/results — post-round results
/settings — minimal: display name, theme toggle, change password, logout, delete account

5. Code Quality Requirements

TypeScript strict mode ("strict": true, no any except where genuinely unavoidable, and document why if used)
Clear folder structure:

  src/
    components/
      ui/           # shadcn components
      layout/       # Header, etc.
      categories/
      words/
      flashcards/
    pages/
    lib/
      firebase.ts
      utils.ts
      validation.ts   # zod schemas
    hooks/
    stores/         # zustand stores
    types/

All Firestore operations wrapped in a service layer in lib/firestore/ — no direct Firestore calls from components
Custom hooks for: useAuth, useCategories, useWords(categoryId), useFlashcardRound
Loading states (skeletons) and error states for every async operation
Toast notifications for success/error feedback (shadcn's Sonner integration)
Firestore security rules file included (firestore.rules) ensuring users can only read/write their own data

6. Configuration & Secrets

.env.example with all required Firebase config vars (VITE_FIREBASE_API_KEY, etc.)
.env.local in .gitignore
README with:

Setup instructions (clone, npm install, create Firebase project, copy config, run)
How to deploy (Firebase Hosting is fine, Vercel also works — mention both)
Firestore security rules deployment instructions



Build Order
Please build this in these discrete phases. After each phase, pause and show me what was built so I can test and confirm before moving on:

Phase 1 — Project scaffolding: Vite + React + TS + Tailwind + shadcn setup, folder structure, Firebase initialization, .env setup, PWA plugin configured. Verify the app runs and is installable.
Phase 2 — Auth: Login, signup, password reset, protected routes, auth context/store. Show me working sign-up → logout → login flow.
Phase 3 — Categories: Dashboard with list, create/edit/delete categories. Firestore rules for this scope.
Phase 4 — Words: Category detail page, word CRUD, bulk-add paste mode.
Phase 5 — Flashcard round: The core review experience — randomized cards, input validation, lenient matching, results page, review-mistakes flow, stats updates.
Phase 6 — Polish: Dark mode, offline persistence, PWA icon/manifest finalization, settings page, empty states, skeletons, error boundaries, keyboard shortcuts.

Constraints & Preferences

Do not overengineer. No microservices, no GraphQL, no server-side logic (Firestore client SDK only — no Cloud Functions). If a feature needs a backend beyond Firestore's capabilities, flag it and ask before building.
Do not add features I didn't ask for. Specifically: no spaced repetition algorithm (SM-2/Anki-style) in the MVP, no social features, no import/export yet, no multiple card types. Those are future phases.
Free tier only. Everything must work on Firebase's Spark (free) plan. No Firebase features that require Blaze.
Ask clarifying questions before building if any of the above is ambiguous or if you see a better architectural approach. Don't silently deviate.
Test as you go. After each phase, run the dev server and verify the feature works end-to-end before declaring the phase complete.
Write meaningful commit messages if you're committing — one commit per completed phase is fine.

Initial Deliverable
Start by:

Confirming you've read and understood the full spec
Listing any clarifying questions you have before starting Phase 1
Once I've answered those, proceed with Phase 1 and show me the scaffolded, running project

Let's go.
