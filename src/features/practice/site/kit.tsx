import { CalendarClock, CloudRain } from "lucide-react";
import { SITE_GAME } from "@/content/games/activities";
import { copy } from "@/content/i18n/sections/siteGame";
import type { CoachStep, GameKit } from "@/features/practice/games/types";
import { PROBLEM_ICONS, SiteBoard, SiteCover } from "@/features/practice/site/SiteBoard";
import {
  canWork,
  createPractice,
  createRound,
  secondsLeft,
  shareDone,
  step,
  type SiteState,
} from "@/features/practice/site/engine";

const onFloor = (state: SiteState, floor: number) =>
  state.teams.some((at) => at?.kind === "work" && at.floor === floor);

/** In the lesson, the first floor has its frame, and problem 0 is a bare wire on it. */
const steps: CoachStep<SiteState>[] = [
  {
    say: {
      en: "Welcome to your site! You build from the bottom up, and this floor needs concrete.",
      ms: "Selamat datang ke tapak anda! Kita bina dari bawah ke atas, dan tingkat ini perlukan konkrit.",
    },
    focus: ["floor-0"],
  },
  {
    say: {
      en: "Drag Hadi's team to the floor.",
      ms: "Seret pasukan Hadi ke tingkat ini.",
    },
    focus: ["floor-0", "team-0"],
    hand: ["team-0", "floor-0"],
    until: (state) => onFloor(state, 0),
  },
  {
    say: {
      en: "Look, a bare wire! The red ring shows how soon it becomes an accident. Send Mei's team.",
      ms: "Lihat, wayar terdedah! Gelang merah menunjukkan bila ia menjadi kemalangan. Hantar pasukan Mei.",
    },
    focus: ["problem-0", "team-1"],
    hand: ["team-1", "problem-0"],
    until: (state) => state.teams.some((at) => at?.kind === "problem"),
  },
  {
    say: {
      en: "Both teams are working. Watch the floor fill up.",
      ms: "Kedua-dua pasukan sedang bekerja. Lihat tingkat ini siap.",
    },
    focus: ["floor-0", "problem-0"],
    runs: true,
    until: (state) => canWork(state, 1) && state.problems.length === 0,
  },
  {
    say: {
      en: "The concrete is ready, so two jobs open up: inside work here, and a frame above. Start both!",
      ms: "Konkrit sudah siap, jadi dua kerja dibuka: kerja dalaman di sini, dan rangka di atas. Mulakan kedua-duanya!",
    },
    focus: ["floor-0", "floor-1", "team-0", "team-1", "team-2"],
    hand: ["team-0", "floor-1"],
    until: (state) => onFloor(state, 0) && onFloor(state, 1),
  },
  {
    say: {
      en: "That's it. Keep every team busy, and finish all floors before the time at the top runs out.",
      ms: "Begitulah caranya. Pastikan semua pasukan sibuk, dan siapkan semua tingkat sebelum masa di atas tamat.",
    },
    focus: ["floor-0", "floor-1"],
  },
];

export const SITE_KIT: GameKit<SiteState> = {
  activity: SITE_GAME,
  copy,
  Cover: SiteCover,
  Board: SiteBoard,
  create: (round) => createRound(round),
  seen: () => [],
  progress: shareDone,
  clock: (state) => {
    const left = Math.ceil(secondsLeft(state));
    return `${Math.floor(left / 60)}:${String(left % 60).padStart(2, "0")}`;
  },
  step,
  idle: (state) => state.closed === 0 && state.teams.includes(null),
  results: (state, locale) =>
    state.results.map(({ key, kind, outcome }) => {
      const text = copy[locale];
      const Icon =
        kind === "rain" ? CloudRain : kind === "deadline" ? CalendarClock : PROBLEM_ICONS[kind];
      return {
        key: String(key),
        picture: (
          <span className="flex h-full items-center justify-center">
            <Icon className="h-9 w-9 text-primary" aria-hidden="true" />
          </span>
        ),
        name: text.problems[kind].name,
        note: text.outcomes[outcome],
        why: text.problems[kind].why,
        ok: outcome === "fixed" || outcome === "ignoredClient" || outcome === "didClient",
      };
    }),
  practice: { create: createPractice, steps },
  demos: {
    1: [
      {
        say: {
          en: "Rain is coming. When it starts, pull your teams off frames and concrete.",
          ms: "Hujan akan turun. Apabila ia bermula, keluarkan pasukan daripada kerja rangka dan konkrit.",
        },
        focus: ["sky"],
      },
    ],
    2: [
      {
        say: {
          en: "Drop this on a floor where a team is working. It speeds them up, but leaves a problem behind.",
          ms: "Letakkan ini di tingkat yang sedang dikerjakan. Kerja jadi lebih pantas, tetapi meninggalkan masalah.",
        },
        focus: ["rush"],
      },
    ],
  },
};
