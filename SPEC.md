# SPEC.md — DreamPath Specification

## 1. Goal

Build a working, maintainable, bilingual (English & Bahasa Malaysia) career exploration web app for **Malaysian secondary school students aged 13–17 (Nebula tier only)** within a 2–4 week solo university assignment. Every career and learning activity is data-driven, backed by Supabase accounts tested strictly with dummy data, and validated through a polished live demo and real-student testing.

---

## 2. Scope

### In Scope

- **Single Tier:** Nebula only (ages 13–17, Form 1–5).
- **Careers (Data-Driven):** the researched **Top 10 High-Demand Malaysian Careers (2026–2027)**, listed with their figures in Section 7.1.
  - **3 Core Tracks:** _Software Development & Cloud Computing_ (**3 / 3 / 3**: scenarios, 5-question quizzes, study lessons per language), _Artificial Intelligence & Data Scientist_ and _Healthcare & Nursing_ (**2 / 2 / 2**); expanding toward **10 / 10 / 10** in rounds.
  - **7 Starter Tracks:** the other careers each have at least **1 / 1 / 1** in both languages.
  - **Content review status (December 2026):** the 10-career catalog text, Ask Dreamy routes, and the new lessons, quizzes, and scenarios are AI-drafted and **awaiting the owner and Bahasa Malaysia review** in Section 8 before content freeze.
- **Core Loop:** Study Lesson → 5-Question Quiz → Branching Scenario Simulation → XP, Skill Competency & Virtual Salary (RM) progression → Leaderboard & Profile.
- **Languages:** Full UI and learning content in **English (`en`)** and **Bahasa Malaysia (`ms`)**.
- **Accounts & Safety:** Supabase Auth (email + password), pre-made demo tester accounts, registration (`nickname`, `email`, `password`, parental-consent checkbox + timestamp), cascading account deletion, anonymized leaderboard (`username` + `avatarChar` only).
- **Ask Dreamy:** Pre-written bilingual responses + structured cards (career matches, Malaysian university/SPM routes, estimated salaries) covering starting salary, market demand and growth trend, top 3 skills, and SPM → Pre-U → Degree pathways for all 10 careers.
- **Quality & Ops:** Feature folders, one shared UI component set, design tokens only (light theme first), Zod content validation, Vitest unit tests for game math, ESLint/Prettier, GitHub Actions CI.

### Out of Scope (Removed or Deferred to `IDEAS.md`)

- **Removed:** Moonrise, Starlight, Aurora, Galaxy tiers; `/parent` page, parent PIN/lock, screen-time timers, `parentName`/`parentEmail` fields; `/achievements` page; old 3-question aptitude quiz (`src/data/aptitude.ts`, replaced by the 8-question onboarding personality quiz).
- **Deferred (see `IDEAS.md`):** Ask Dreamy Gemini/Firebase LLM follow-ups, real O*NET/ESCO API sync, verified parent email workflow.
- **Pre-Agreed Cut Order (if short on time):** (1) Ask Dreamy LLM → (3) Core content >6/6/6 → (4) Malay content >3/3/3 for core → (5) Resume Builder → (6) Notifications. **Never cut:** core learning loop, real-student testing, consent/privacy basics, game-math tests.

---

## 3. Personas (Malaysian Secondary, Ages 13–17)

1. **Aiman Hakim (14, Form 2, Kuala Lumpur):** Curious about Software & Cloud vs. Cybersecurity; learns best through short interactive scenarios and seeing how SPM subject choices connect to careers.
2. **Nurul Izzah / Mei Ling (15, Form 3, Penang):** Choosing Form 4 Science vs. Arts stream soon; switches between English and Bahasa Malaysia and checks estimated Malaysian university routes and salaries with Ask Dreamy.

---

## 4. Tech Stack

- **Framework:** Next.js 16 App Router (upgrade from `16.4.4` to patched `16.x` to clear `SecurityFatalError`), React 19, TypeScript 5.
- **Styling & UI:** Tailwind CSS v4 + design tokens from `DESIGN.md`; one shared UI primitive set (`src/components/ui/`); `lucide-react` icons; Three.js (`DreamyMascot`) kept as-is or lightweight fallback.
- **State & Validation:** Zustand 5 (thin client/session cache synced with Supabase) + Zod (schema validation for forms, API payloads, and content files).
- **Backend:** Supabase (Auth, PostgreSQL, Row-Level Security, server-side route handlers for account deletion). Hosting: Vercel + Supabase free tier.
- **Testing & CI:** Vitest (game math, scenario traversal, content schema validation), ESLint, Prettier, `tsc --noEmit`, GitHub Actions workflow.

---

## 5. Routes Table (Per `docs/CURRENT-STATE.md`)

| Route                      | Status      | Current Gap / Target Work                                                                                                                                                                                                                                           |
| -------------------------- | ----------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `/`                        | **Done**    | First-time visitors see a public landing page; onboarded or signed-in students see the dashboard (live XP, level, virtual salary, career skills, roadmap, recommendations, daily quest), in `en`/`ms`.                                                              |
| `/paths`                   | **Done**    | Short card for each of the 10 careers (your career first); each opens `/paths/[careerId]`.                                                                                                                                                                          |
| `/paths/[careerId]`        | **Done**    | One career in full: description, starting salary, demand and growth, pay bands, top skills, SPM to university pathway, practice links, make-this-my-career, Return to Careers Page.                                                                                 |
| `/modes`                   | **Done**    | Practice hub with level progress and real activity counts for the active career, in `en`/`ms`.                                                                                                                                                                      |
| `/modes/study`             | **Done**    | Lesson reader ("Read a lesson") with key terms, read-aloud and a one-time XP reward. Read Aloud picks a voice the device has and says so when there is none.                                                                                                        |
| `/modes/quiz`              | **Done**    | 5-question player with instant feedback, stars and XP.                                                                                                                                                                                                              |
| `/simulation`              | **Done**    | Every career opens with a playable game (Section 6.4), shown to students as a "Workplace scenario". The multi-node text scenarios stay available beside it; choice XP is shown after choosing.                                                                      |
| `/leaderboard`             | **Done**    | Labelled dummy players, plus opted-in accounts from Supabase; career filter; `en`/`ms`.                                                                                                                                                                             |
| `/profile`                 | **Done**    | Level, salary, skills, activity count, leaderboard opt-in, retake quiz, switch career, Resume Builder link.                                                                                                                                                         |
| `/settings`                | **Done**    | Language, read-aloud, sound effects, reduce motion, sign out and delete (Section 9).                                                                                                                                                                                |
| `/ask-dreamy` (+ overlay)  | **Done**    | Answers salary, demand, skills, pathway, and match questions for all 10 careers in `en`/`ms`. Match cards rank by the 5 shared practice skills, so several careers can tie. The floating Dreamy has a ✕ that asks "Want me to hide?" before turning on Hide Dreamy. |
| `/resume-builder`          | **Done**    | Student types the details and prints or saves a PDF. Dummy accounts are prefilled with a made-up persona. Typed details are never saved (Section 9).                                                                                                                |
| `/notifications`           | **Done**    | Alerts built only from the student's own progress (next lesson, quiz and scenario, daily quest, level, career complete). Read state is kept in the browser.                                                                                                         |
| `/onboarding`              | **Done**    | Step 1: sign in, register with consent, or **Demo Student**.                                                                                                                                                                                                        |
| `/onboarding/profile`      | **Done**    | Step 2: **Form 1–5** and 2–3 favourite subjects.                                                                                                                                                                                                                    |
| `/onboarding/invite`       | **Done**    | Step 3: invitation and profile recap; dev-only shortcut behind `NEXT_PUBLIC_DEV_SHORTCUTS`.                                                                                                                                                                         |
| `/onboarding/quiz`         | **Done**    | Step 4: 8 bilingual questions.                                                                                                                                                                                                                                      |
| `/onboarding/results`      | **Done**    | Step 5: top 3 matches. Sends the student to the quiz if there are fewer than 8 answers.                                                                                                                                                                             |
| `/onboarding/confirm`      | **Done**    | Step 6: confirm the career and open `/`.                                                                                                                                                                                                                            |
| `/api/account/delete`      | **Done**    | Verifies the password and deletes the account. Not yet tested against a live Supabase project.                                                                                                                                                                      |
| `/admin`                   | **Done**    | Research team only. One password opens a list of the test accounts P01 to P22 and resets one at a time. English only, not linked from the app, hidden from search engines.                                                                                          |
| `/api/admin/participants`  | **Done**    | Checks `ADMIN_PASSWORD`, then lists P01 to P22 or replaces one with a blank account. Refuses every other account.                                                                                                                                                   |
| `/parent`, `/achievements` | **Removed** | Delete routes and remove all parent-lock, screen-time, mock-interview, and achievement dead code.                                                                                                                                                                   |

_(`docs/CURRENT-STATE.md` records the original audit, when no route was Done.)_

---

## 6. Game Rules (Single Source of Truth)

### 6.1 XP & Level Formula

Every XP gain routes through pure domain functions. Activity completions are **idempotent** (`completedActivityIds`): first completion awards XP; replays award `0 XP`.

- **Study Lesson:** `+30 XP` on completion.
- **Quiz (5 questions):** `Quiz XP = 20 + (correctCount × 8)` → range `20 XP` (0/5) to `60 XP` (5/5).
  - **Star Rating:** `3★` if `>= 80%` (4–5/5), `2★` if `60%–79%` (3/5), `1★` if `< 60%` (0–2/5).
- **Simulation Scenario:** Sum of unique visited choice `xp` + terminal node `xp` (max ~`120 XP` per scenario).
- **Simulation Game:** `+115 XP` once per game, on finishing all three rounds, whatever the stars (problem-solving `45` and one skill of the career `35`). A failed round pays nothing and can be retried at once.
- **Daily Quest:** `+80 XP` once per quest ID. It unlocks after the student completes any lesson, quiz or scenario in the active career (current quest ID `quest-btn-1`; it does not reset each day).
- **Level Formula:** `Level = Math.max(1, Math.floor(totalXp / 300) + 1)` (next level every `300 XP`).

**Worked XP Example:** A student starts at `0 XP` (**Lv. 1**). They finish 1 Lesson (`+30 XP`), score `4/5` on a Quiz (`20 + 4×8 = +52 XP`, `80%` = `3★`), finish 1 Scenario (`+110 XP`), and claim 1 Daily Quest (`+80 XP`).

- `totalXp = 30 + 52 + 110 + 80 = 272 XP` → `Level = floor(272 / 300) + 1 = 1` (`28 XP` to Lv. 2).
- After 1 more Lesson (`+30 XP`): `totalXp = 302 XP` → `Level = floor(302 / 300) + 1 = 2`.

### 6.2 Virtual Monthly Salary Formula (RM)

One pure formula computes `simulatedSalary` from active career `baseSalary`, `totalXp`, and the 5 skills (`competency` clamped `0..100`). No action ever adds an ad-hoc `salaryDelta`:
$$\text{Simulated Salary (RM)} = \text{round}\Big(\text{baseSalary} \times 0.30 + \text{totalXp} \times 1.0 + \sum_{s \in \text{Skills}} (\text{competency}_s \times 3)\Big)$$

- **Worked Salary Example (Software & Cloud, `baseSalary = 4200`):**
  - At start (`totalXp = 0`, all competencies `0`): `round(4200 × 0.30 + 0 + 0) = RM 1,260 /mo`.
  - At `totalXp = 302` with `problem-solving = 15`, `javascript = 10`, others `0`:
    - `BaseShare = 4200 × 0.30 = 1,260`
    - `XpBonus = 302 × 1.0 = 302`
    - `SkillBonus = (15 + 10) × 3 = 75`
    - `Simulated Salary = 1,260 + 302 + 75 = RM 1,637 /mo`.

### 6.3 Onboarding Career Matching Rules

- **Allowed Education Levels:** **Form 1 to Form 5** (ages 13–17). The owner widened the audience from Form 1–5. Practice content was first written for ages 13–17 and needs review for Form 4–5.
- **Subjects & Quiz Inputs:** Student picks 2–3 of 6 subjects (`Mathematics`, `Science`, `Computing & Tech`, `Languages`, `Art & Design`, `Business & Economics`) and answers 8 questions about everyday moments (a trip, a free Saturday, a new game). Questions and answers never name a job, tool or workplace, so the matches are not given away. Each chosen option adds `+2` to its primary trait and `+1` to its secondary trait across 5 traits: `AN` (Analytical), `CR` (Creative), `SO` (Social), `BU` (Builder), `EN` (Entrepreneurial).
- **Scoring Formula (All 10 App Careers):**
  1. `traitDot = sum(userTraits[t] * career.traitWeights[t])`; `traitNorm = maxTraitDot > 0 ? traitDot / maxTraitDot : 0`.
  2. `subjectPts = sum(career.subjectWeights[s] ?? 0)` for selected subjects; `subjectNorm = subjectPts / (3 * selectedSubjects.length)`.
  3. `match = clamp(round(60 + 37 * (0.6 * traitNorm + 0.4 * subjectNorm)), 60, 97)`.
- **Top 3 & Tie-Breaking:** Sort descending by `(match, traitDot, subjectPts, catalogOrder)` and take the top 3. If `top3[i].match >= top3[i-1].match`, decrement `top3[i].match` by 1 (min `60`) so `#1 > #2 > #3` are strictly ordered.
- **Calibration:** every career has a budget of **6 subject points** and **6 trait points** (see the matrix below), so none wins just by having more weights. Tests check that every career can be the `#1` match for some achievable quiz outcome.

| Career                         | Subject weights                            | Trait weights    |
| ------------------------------ | ------------------------------------------ | ---------------- |
| `semiconductor-engineer`       | Science 3, Mathematics 2, Computing 1      | AN 3, BU 2, CR 1 |
| `ai-data-scientist`            | Mathematics 3, Computing 2, Science 1      | AN 3, CR 2, BU 1 |
| `cybersecurity-analyst`        | Computing 3, Mathematics 2, Languages 1    | AN 3, BU 2, SO 1 |
| `software-cloud-engineer`      | Computing 3, Mathematics 2, Art & Design 1 | BU 3, CR 2, AN 1 |
| `healthcare-nursing`           | Science 3, Languages 2, Mathematics 1      | SO 3, AN 2, BU 1 |
| `islamic-fintech-specialist`   | Business 3, Mathematics 2, Languages 1     | AN 3, EN 2, SO 1 |
| `green-energy-engineer`        | Science 3, Business 2, Art & Design 1      | CR 2, EN 2, BU 2 |
| `construction-project-manager` | Art & Design 3, Mathematics 2, Science 1   | BU 3, EN 2, CR 1 |
| `data-analytics-bi`            | Mathematics 2, Business 2, Computing 2     | AN 3, SO 2, CR 1 |
| `supply-chain-logistics`       | Business 3, Languages 2, Mathematics 1     | EN 3, SO 2, BU 1 |

- **Worked Matching Example:** Student picks `["Mathematics", "Computing & Tech"]` and earns `userTraits = { AN: 10, CR: 3, SO: 2, BU: 6, EN: 3 }`. The highest `traitDot` in the catalog is Semiconductor's (`10×3 + 6×2 + 3×1 = 45`), so `maxTraitDot = 45`.
  - _Cybersecurity_ (#1): `traitDot = 10×3 + 6×2 + 2×1 = 44`, `subjectNorm = (2 + 3) / 6` → `round(60 + 37 × (0.6×44/45 + 0.4×5/6)) = 94%`.
  - _AI & Data Scientist_ (#2): `traitDot = 10×3 + 3×2 + 6×1 = 42`, `subjectNorm = (3 + 2) / 6` → `93%`.
  - _Semiconductor_ (#3): `traitNorm = 1.0`, `subjectNorm = (2 + 1) / 6` → `90%`.
- **Persistence & Retake:** Store only `education_level`, `favourite_subjects`, and `active_career_id`; **do not store** raw 8-question quiz answers or trait counts. Students can retake the quiz or switch careers anytime from `/profile`.
- **Default & Retired Careers:** new students start on `software-cloud-engineer`. Saved ids from the first catalog are remapped on load (`software-engineer` → `software-cloud-engineer`, `future-doctor` → `healthcare-nursing`, all others → the default); `supabase/migrations/002_career_catalog_2026.sql` does the same for stored rows.
- **6-Step Flow & Transitions:**
  1. `/onboarding` (Entry): Sign In / Create Account (`nickname`, `email`, `password`, mandatory parental-consent checkbox) or **Demo Student** quick entry (authenticates seeded demo account, pre-fills `Form 2` + `["Mathematics", "Computing & Tech"]`, and lands on `/onboarding/invite`).
  2. `/onboarding/profile` (Academic Profile): Select `Form 1` to `Form 5` (single `Nebula` tier) and `2–3` favourite subjects.
  3. `/onboarding/invite` (Quiz Invitation): CSS planet intro + profile recap; **Start Personality Quiz** → `/onboarding/quiz`, **Skip to Dashboard** → `/onboarding/confirm` (unselected state) or `/`; dev-only "Jump to Step 3" shortcut renders strictly when `NEXT_PUBLIC_DEV_SHORTCUTS === 'true'`.
  4. `/onboarding/quiz` (Personality Quiz): 8 bilingual questions (4 options each) with progress bar, keyboard arrow navigation and Back/Next → `/onboarding/results`.
  5. `/onboarding/results` (Career Matching): Top 3 career cards (`#1 Best Match`, `#2`, `#3`) with `%` match, `"Estimated (MY)"` salary range + `salarySource`, top 3 skills, bilingual template match reason, **Choose This Career** → `/onboarding/confirm`, or **Retake the quiz** → `/onboarding/quiz`.
  6. `/onboarding/confirm` (Confirmation): "Are you sure?" summary card; confirming commits `education_level`, `favourite_subjects`, and `active_career_id` and opens `/`. Retaking from `/profile` enters `/onboarding/quiz` directly using saved `education_level` and `favourite_subjects`.

### 6.4 Simulation Games

- **Status:** all ten careers open with a playable game. The text scenarios stay available beside it. The games are built on a branch and go live only after the usability testing sessions end, because the live site must not change during testing.
- **Games:** four engines, each reused with different rules, pictures and words.

| Engine       | What makes it hard                                                                 | Careers and games                                                                  |
| ------------ | ---------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------- |
| Control room | Too few staff, and problems get worse while waiting                                | Nursing: Night Shift. Construction: Tower Rush                                     |
| Inspector    | Rules keep being added. Too strict blocks honest people, too loose lets threats in | Cybersecurity: Gatekeeper. Islamic Fintech: Clean Money                            |
| Network      | Demand grows faster than the budget                                                | Cloud: Stay Online. Logistics: Full Shelves. Green Energy: Lights On               |
| Investigator | Only a few tests, and some clues mislead                                           | Semiconductor: Chip Detective. Data Analytics: Find the Drop. AI: Fool the Machine |

- **Rounds:** three in every game. Round 1 teaches, round 2 adds a rule, round 3 forces a trade-off. Content is drawn at random, so replays differ.
- **First play:** Dreamy teaches one step at a time on a small practice version, with everything else dimmed and the clock stopped. It can be skipped, and "Show me how" replays it. Which lessons were seen is kept on the device only.
- **Failing:** a round can be lost, with an explanation and an instant retry. A failed attempt counts as `2` mistakes. In Night Shift nobody dies.
- **Stars:** `3★` for 0–1 mistakes, `2★` for 2–4, otherwise `1★`. Stars are shown, not saved.
- **Relaxed mode:** in games with a clock, time stops while the player decides. The Inspector and Investigator games have no clock.
- **Reflection:** each game ends by asking if the student would enjoy this work. The answer is not saved.
- **Access:** everything that can be dragged can also be tapped or used from a keyboard. Tabbing away pauses the game.
- **Content review:** all facts are AI-drafted and simplified. Someone who knows each field (nursing, Islamic finance, cybersecurity and energy first) and a Bahasa Malaysia reviewer must check them before content freeze.

---

## 7. Data Schemas (Validated by Zod)

All content lives in typed data modules (`src/content/`), never hardcoded in page TSX. Every salary figure displays an `"Estimated (MY)"` badge and cites a `salarySource` (the team's dataset: Edstellar / JobStreet MY / BNM / MOH / PIKOM 2025–2026).

- **`Career`** (`src/content/careers.ts`):
  `id`, `family` (`technology|engineering|healthcare|finance|sustainability|construction|business`), `icon`, `baseSalary` (RM/mo), `salaryRange: { entry: [min, max], mid: [min, max], senior: [min, max] }`, `coreSkills: SkillId[]`, `i18n: Record<'en'|'ms', { title, subtitle, description, marketDemand, growthTrend, topSkills (exactly 3), spmSubjects, preUPaths, degreePathway, uniExamples, salaryRange, salarySource }>`. `i18n.*.salaryRange` is the displayed starting-salary text (with any notes) and must match `salaryRange.entry`.
- **`DreamyCareerEntry`** (`src/content/dreamy-kb.ts`, built from the catalog):
  `careerId`, `salaryRange`, `estimatedBadge: "Estimated (MY)"`, `keywords` (EN/BM question triggers), `i18n: Record<'en'|'ms', { title, subtitle, summary, matchReason, salarySource }>`, `routes` (university routes with SPM requirements, Pre-U, and degree in both languages).
- **`ShiftCase`** (`src/content/shifts/night-shift.ts`): `id`, `tier: 'danger'|'urgent'|'minor'`, `contagious?`, `ambulance?`, `vitals`, `i18n: Record<'en'|'ms', { name, words, sign, truth }>`.
- **Game content** (`src/content/games/`): `activities.ts` (id, career, title, XP and skills of each game) and one theme file per engine. Types come from the engines in `src/features/practice/`, and each engine's test file checks its themes.
- **`Scenario`** (`src/content/scenarios/<careerId>.ts`):
  `id`, `careerId`, `startNodeId`, `i18n: Record<'en'|'ms', { title, categoryBadge, description }>`, `nodes: ScenarioNode[]`.
  Each `ScenarioNode` has `nodeId`, `type: 'decision'|'mentor'|'terminal'`, `i18n: Record<'en'|'ms', { prompt, npcName?, npcRole?, npcDialogue? }>`, `choices?: { choiceId, nextNodeId, isCorrect, skillImpacts: { skillId, xp, competencyDelta }[], i18n: Record<'en'|'ms', { label, explanation }> }[]`, `terminalOutcome?: { stars: 1|2|3, xpReward, i18n: Record<'en'|'ms', { title, summary }> }`.
- **`Quiz`** (`src/content/quizzes/<careerId>.ts`):
  `id`, `careerId`, `questions: QuizQuestion[]` (**exactly 5 questions** per quiz).
  Each `QuizQuestion` has `id`, `skillId`, `i18n: Record<'en'|'ms', { question, options: { label: 'A'|'B'|'C'|'D', text, explanation }[] }>`, `correctLabel`.
- **`StudyLesson`** (`src/content/studies/<careerId>.ts`):
  `id`, `careerId`, `readMinutes`, `xpReward: 30`, `skillId`, `i18n: Record<'en'|'ms', { title, sections: { heading, body: string[], keyTerms?: { term, definition }[] }[] }>`.
- **`OnboardingQuiz` & Scoring Matrix** (`src/content/onboarding-quiz.ts`):
  - `questions` (length `8`): `id`, `i18n: Record<'en'|'ms', { prompt }>`, `options` (length `4`: `id`, `icon`, `primaryTrait: TraitId`, `secondaryTrait: TraitId`, `i18n: Record<'en'|'ms', { label }>`).
  - `careerWeights` (keyed by all 10 `careerId`s): `subjectWeights: Partial<Record<SubjectId, 1|2|3>>`, `traitWeights: Partial<Record<TraitId, 1|2|3>>`.
  - `matchReasonTemplates`: `Record<'en'|'ms', { twoSubjects: string, oneSubject: string, traitOnly: string, traitPhrases: Record<TraitId, string>, subjectLabels: Record<SubjectId, string> }>` (template-filled; no LLM).

### 7.1 Career Dataset (2026–2027, RM per month, estimated)

Source: Edstellar / JobStreet MY / BNM / MOH / PIKOM 2025–2026. The dataset cites these together, so every career shows the same combined source.

**Fields not in the researched dataset (written during implementation; verify against official sources before content freeze):** SPM subjects for careers other than Semiconductor and AI & Data, Pre-U paths for careers other than Semiconductor, all university lists and university routes, and career descriptions.

| `careerId`                     | Career                                   | `baseSalary` | Entry     | Mid        | Senior      |
| ------------------------------ | ---------------------------------------- | ------------ | --------- | ---------- | ----------- |
| `semiconductor-engineer`       | Semiconductor & Electrical Engineering   | 4500         | 3500–5500 | 6500–9500  | 10500–16000 |
| `ai-data-scientist`            | Artificial Intelligence & Data Scientist | 4800         | 4000–6000 | 7000–11000 | 12000–18000 |
| `cybersecurity-analyst`        | Cybersecurity                            | 3800         | 3000–4000 | 6000–9000  | 10000–15000 |
| `software-cloud-engineer`      | Software Development & Cloud Computing   | 4200         | 3500–5000 | 6500–10000 | 11000–16000 |
| `healthcare-nursing`           | Healthcare & Nursing                     | 2800         | 2000–3500 | 4000–6000  | 6500–9500   |
| `islamic-fintech-specialist`   | Financial Services & Islamic Fintech     | 4000         | 3200–5000 | 6500–9500  | 10000–15000 |
| `green-energy-engineer`        | Green Technology & Renewable Energy      | 3800         | 3000–4500 | 6500–10000 | 11000–16000 |
| `construction-project-manager` | Construction & Project Management        | 3600         | 2900–4200 | 6000–9000  | 9500–14500  |
| `data-analytics-bi`            | Data Analytics & Business Intelligence   | 3500         | 2500–4500 | 5500–8500  | 9000–13500  |
| `supply-chain-logistics`       | Supply Chain & Logistics Management      | 3300         | 2500–4000 | 5200–8000  | 8500–13000  |

---

## 8. EN / BM i18n Rules

- Supported locales: `'en'` (English) and `'ms'` (Bahasa Malaysia), persisted per user and switchable in Settings/Header.
- All UI copy lives in `src/content/i18n/`: shared keys in `en.ts` and `ms.ts`, and screen copy in `sections/<screen>.ts`, each exporting `copy.en` and `copy.ms`. TypeScript and `tests/i18n-sections.test.ts` check that both have identical key shapes. The language is chosen on every onboarding step, in the header and in Settings.
- **Review status:** the Bahasa Malaysia screen copy added for user testing is AI-drafted and awaiting the fluent-speaker spot check below.
- The salary badge reads `"Estimated (MY)"` (the shared UI dictionary renders it as `"Anggaran (MY)"` in `ms`; Ask Dreamy keeps the English label in both).
- All `Career`, `Scenario`, `Quiz`, and `StudyLesson` objects embed both `en` and `ms` fields; automated tests verify zero missing `ms` translations for shipped items.
- Content workflow: AI-drafted in strict Zod schema → automated schema/i18n check → human owner + fluent Bahasa Malaysia spot-check before content freeze (1 week before deadline). Unreviewed content never ships.

---

## 9. Privacy & Data Protection Rules (Minors, Ages 13–17, PDPA)

- **Minimal Collection:** Registration collects only `nickname` (`username`), `email`, `password`, and `consent_accepted_at` (`TIMESTAMPTZ`). Onboarding stores only `education_level`, `favourite_subjects`, and `active_career_id` (**never** raw quiz answers). Zero real-name, school, phone, age, or parent-contact fields in the database; none in the UI except the unsaved Resume Builder fields below.
- **Consent:** Mandatory registration checkbox: _"I confirm I have my parent or guardian's permission to use DreamPath."_ Timestamp stored in `profiles.consent_accepted_at`. Report documents that production requires verified parental consent and university ethics sign-off prior to under-18 testing.
- **Resume Builder:** the student may type a name, school, email, phone and achievements. These stay in the page's memory only: never saved, synced, logged or sent, cleared on leaving or reloading the page, and present only in the PDF the student prints. Dummy accounts are prefilled with obviously made-up details (`src/content/resume-personas.ts`). This is the only place such fields appear.
- **Shared test devices:** Sign Out reloads the app; when signed in to an account it also clears the data saved in the browser. Without an account, Settings offers **Delete My Data**, which clears this device without asking for a password.
- **Account Deletion:** Settings → "Delete My Account" → user re-enters password → `POST /api/account/delete` verifies credentials and deletes the user via server-only `SUPABASE_SERVICE_ROLE_KEY`, cascading `profiles`, `user_progress`, and `user_skills`. Service-role key never enters client bundles. The shared demo account (`NEXT_PUBLIC_DEMO_EMAIL`) is refused with 403, because its password is public.
- **Public vs. Private Data (RLS):** `profiles` private columns (`email`, `consent_accepted_at`) are readable only by `auth.uid() = id`. The leaderboard reads a restricted public view exposing **only `username`, `avatar_char`, `total_xp`, `simulated_salary`, `active_career_id`** for seeded dummy accounts and real users with `leaderboard_opt_in = true` (default `false`).
- **Demo & Testing Hygiene:** Seed scripts populate dummy test accounts only; zero real student data in screenshots, git, or public demos. Never send personal identifiers to any future LLM endpoint.

---

## 10. UI Rules

- **Single Design System (`DESIGN.md`):** Light theme by default (`#fbf9f2` warm oat canvas, `#ffffff` cards, `#e8e5dc` hairlines, `#cfe2fa` sky primary, `#d3e8da` sage secondary, `#1b1c18` ink). **No clinical blue** (`#2563EB`, `#F1F5F9`) and no leftover dark-mode pages, except that the owner keeps the original designs of `/resume-builder` and `/notifications`, including their blue and slate colours. A pastel purple dark theme ("lavender dusk", tokens in `DESIGN.md` section 3.3) is chosen in Settings (Light, Dark or Match device) or with the moon button; it changes tokens only and printing stays light.
- **Motion:** small and purposeful. A page settles in once, controls answer the student's action (dialogs, quiz questions, theme switch, progress bars), and the landing sky drifts slowly. Settings → Reduce motion and the device preference stop all of it.
- **Tokens Only & One Component Set:** All shared controls live in `src/components/ui/` using CSS/Tailwind theme tokens — no inline ad-hoc hex colors in pages.
- **Layout & Typography:** `Plus Jakarta Sans` (`font-sans`), progressive rounding (`rounded-xl`–`rounded-3xl`), fixed 5-item sidebar (`Home`, `Explore Careers`, `Practice`, `Leaderboard`, `Profile` + bottom `Settings`), floating Ask Dreamy mascot/drawer.

---

## 11. Definition of Done

1. Clean repo (`docs/CURRENT-STATE.md` issues resolved: no `/parent`, `/achievements`, unused scripts, or Next.js security error).
2. Supabase Auth + RLS + seeded dummy data + password-confirmed cascading account deletion working end-to-end.
3. Core loop (Study → 5-Q Quiz → Multi-node Scenario → XP/Salary/Level → Profile/Leaderboard) works identically for all 10 data-driven careers (`3` core tracks at `>=2/2/2`, aiming `10/10/10`; `7` starter tracks at `>=1/1/1`) in `en` and `ms`.
4. All game-math, scenario-graph integrity, and Zod/i18n content validation tests pass in Vitest; `tsc --noEmit`, ESLint, Prettier, and `next build` pass in GitHub Actions CI.
5. Tested with dummy demo accounts and completed real-student user testing round after owner content review & freeze.
