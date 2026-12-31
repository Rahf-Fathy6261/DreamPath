# DreamPath

> Group project for WIA2010 Human Computer Interaction, Universiti Malaya. My part: built the **Ask Dreamy** chatbot and designed the **leaderboard** page. Main code by Wong Yik Sheng.

A bilingual (English and Bahasa Malaysia) career exploration web app for Malaysian secondary school students aged 13 to 17. Students take a short personality and subject quiz, get matched to one of 10 high-demand Malaysian careers, and then practise for it through lessons, quizzes and branching workplace scenarios. XP, a virtual salary and a leaderboard show their progress, and Dreamy, a 3D mascot, guides them and answers questions.

**Live site:** https://dream-path-lime.vercel.app. Press **Try Demo Student** on the first page to look around without making an account.

WIA2010 Human-Computer Interaction, group O2G2, lecturer Dr. Nazean Jomhari. Team of 11, all of whom ran test sessions as evaluators: Yik Sheng (leader), Nabila, Orin, Rahf, Bima, Jun Yu, Fittri, Fan, Azzam, Vito and Tian Yuhang.

## Changes made after usability testing

From 19 to 22 December 2026, 22 secondary school students did 10 tasks in moderated sessions, some face to face and the rest online with Dr. Nazean's permission. 93% of the 219 attempts succeeded (204), and the SUS mean was 68.0, exactly average (grade C). We changed only what the results pointed to:

- **"Study" became "Lessons" and "Read a lesson",** and the quiz button reads "Take the quiz" in full (T04, T07).
- **"Simulation" became "Workplace scenarios"** everywhere, with a "Start scenario" button (T08).
- **Read Aloud fixed and made bigger.** It picks the most natural voice on the device and shows a message when there is none (T08).
- **Resume builder removed.** T09 and T10 had two of the three lowest success rates (82% and 86%), and the PDF could not be saved on iPad. It was removed with Dr. Nazean's agreement.
- **A hide button on Dreamy that asks first,** because evaluators saw him cover content and draw wrong clicks.
- **Dreamy's guide on first sign-in.** 8 short steps in 3 parts (Get started, Practise, Make it yours) walk through the site. It can be skipped or replayed from Settings, and has an optional recorded voice made with [ElevenLabs](https://elevenlabs.io) (T02 and hints across all tasks).

## Setup

### Prerequisites

- Node.js `>= 20`
- npm

### Local Development

1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy `.env.example` to `.env.local` and fill in your environment variables (Supabase URL/anon key, optional `NEXT_PUBLIC_DEV_SHORTCUTS=true`).
3. Start the development server:
   ```bash
   npm run dev
   ```
4. Open [http://localhost:3000](http://localhost:3000) in your browser.

## User Testing

- Put the app online: [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md)
- Run sessions: [docs/TESTING-PROTOCOL.md](docs/TESTING-PROTOCOL.md)
- Record results: [docs/USER-TESTING-REPORT.md](docs/USER-TESTING-REPORT.md)

## Scripts

| Script         | Command                | Description                                                 |
| :------------- | :--------------------- | :---------------------------------------------------------- |
| `dev`          | `npm run dev`          | Start Next.js development server                            |
| `build`        | `npm run build`        | Build production bundle                                     |
| `start`        | `npm run start`        | Start production server                                     |
| `lint`         | `npm run lint`         | Run ESLint across the repository                            |
| `typecheck`    | `npm run typecheck`    | Run TypeScript compiler check (`tsc --noEmit`)              |
| `test`         | `npm test`             | Run Vitest unit and content-validation tests (`vitest run`) |
| `format:check` | `npm run format:check` | Verify Prettier formatting                                  |

## Folder Structure

```text
src/
├── app/            # Next.js App Router pages and API routes (thin route entrypoints only)
├── components/
│   ├── ui/         # Shared UI primitives (Button, Card, Badge, ProgressBar, PageHeader, Modal)
│   └── layout/     # AppShell, Sidebar, MobileNav, Header
├── content/        # Zod-validated bilingual (en/ms) data (careers, scenarios, quizzes, studies, i18n, onboarding)
├── features/       # Domain slices (auth, careers, dreamy, leaderboard, onboarding, practice, profile, progression, settings)
└── lib/            # Pure utilities, career matching, i18n helper, Supabase clients
tests/              # Vitest unit, scenario-graph, and Zod content-schema tests
```

## How to Add a Career

Adding a new career requires no changes to routes, UI components, or database migrations:

1. **Validate against Zod schemas (`src/content/schemas.ts`):** Ensure your career, scenario, quiz (5 questions), and study lesson objects match the Zod schemas and include both `en` and `ms` blocks.
2. **Register Career Metadata (`src/content/careers.ts`):** Add a new entry to `CAREERS` with a unique kebab-case `id`, `family`, `icon`, `baseSalary`, `salaryRange`, `coreSkills`, and complete `i18n.en` / `i18n.ms` metadata (market demand, growth trend, top 3 skills, SPM / Pre-U / degree pathways, universities, displayed salary and `salarySource`).
3. **Add Career Matching Weights (`src/content/onboarding-quiz.ts`):** Add `subjectWeights` and `traitWeights` for the new `careerId` in `careerWeights`.
4. **Add Ask Dreamy Knowledge (`src/content/dreamy-kb.ts`):** Add a `KNOWLEDGE` entry with EN/BM keyword triggers, a match reason, university keys, and a degree.
5. **Author Content Files (EN + BM):**
   - `src/content/studies/<careerId>.ts` — study lessons (`30 XP` each).
   - `src/content/quizzes/<careerId>.ts` — 5-question quizzes.
   - `src/content/scenarios/<careerId>.ts` — branching scenario graphs with valid `startNodeId`, decision/mentor nodes, and terminal outcomes.
6. **Export from Registries:** Register the new arrays in `src/content/studies/index.ts`, `src/content/quizzes/index.ts`, and `src/content/scenarios/index.ts`.
7. **Verify:** Run `npm test` (`vitest run`) to validate Zod schemas, exact 5-question quizzes, scenario graph reachability, career-matching coverage, and EN/BM parity.
