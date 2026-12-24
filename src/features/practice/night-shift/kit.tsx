import { copy } from "@/content/i18n/sections/nightShift";
import { NIGHT_SHIFT, SHIFT_CASES } from "@/content/shifts/night-shift";
import { PATIENT_LOOKS } from "@/content/shifts/patient-looks";
import { Person } from "@/features/practice/games/Person";
import type { CoachStep, GameKit } from "@/features/practice/games/types";
import {
  MISTAKES,
  createPractice,
  createRound,
  shareDone,
  step,
  type RoundState,
} from "@/features/practice/night-shift/engine";
import { WardBoard, WardCover } from "@/features/practice/night-shift/WardBoard";

/** The clock starts each round here and runs a minute a second, so the shift ends in daylight. */
const ROUND_START_HOURS = [22, 25, 28];

/** In the lesson, Zul is patient 0 and Mr Raju is patient 1. */
const [ZUL, RAJU] = [0, 1];
const patient = (state: RoundState, key: number) => state.patients.find((p) => p.key === key);

const steps: CoachStep<RoundState>[] = [
  {
    say: {
      en: "Hi! This is your ward tonight. Zul is shouting. Mr Raju says he is fine.",
      ms: "Hai! Ini wad anda malam ini. Zul menjerit. Encik Raju kata dia tidak apa-apa.",
    },
    focus: [`patient-${ZUL}`, `patient-${RAJU}`],
  },
  {
    say: {
      en: "Let's find out who is really sick. Drag your nurse to Mr Raju.",
      ms: "Mari cari siapa yang betul-betul sakit. Seret jururawat anda kepada Encik Raju.",
    },
    focus: [`patient-${RAJU}`, "nurse-0"],
    hand: ["nurse-0", `patient-${RAJU}`],
    until: (state) => state.nurses.includes(RAJU),
  },
  {
    say: {
      en: "She is checking him now. It takes a few seconds.",
      ms: "Dia sedang memeriksanya. Ini mengambil masa beberapa saat.",
    },
    focus: [`patient-${RAJU}`],
    runs: true,
    until: (state) => !!patient(state, RAJU)?.reading,
  },
  {
    say: {
      en: "These are his heart, oxygen (O₂), breathing and temperature. Red means something is wrong.",
      ms: "Ini jantung, oksigen (O₂), nafas dan suhunya. Merah bermaksud ada masalah.",
    },
    focus: [`gauges-${RAJU}`, `patient-${RAJU}`],
  },
  {
    say: {
      en: "His heart is racing and he has too little oxygen. He needs help now! Drag him to a bed.",
      ms: "Jantungnya laju dan oksigennya turun. Dia perlukan bantuan segera! Seret dia ke katil.",
    },
    focus: ["bed-0", "bed-1", "bed-2", `patient-${RAJU}`],
    hand: [`patient-${RAJU}`, "bed-0"],
    until: (state) => patient(state, RAJU)?.bed !== null,
  },
  {
    say: {
      en: "A bed alone won't help him. Give him a nurse.",
      ms: "Katil sahaja tidak cukup. Beri dia seorang jururawat.",
    },
    focus: [`patient-${RAJU}`, "nurse-0", "nurse-1"],
    hand: ["nurse-0", `patient-${RAJU}`],
    until: (state) => state.nurses.includes(RAJU),
  },
  {
    say: {
      en: "Watch him sit up. He gets better while a nurse stays with him.",
      ms: "Lihat dia bangun. Dia semakin pulih selagi jururawat bersamanya.",
    },
    focus: [`patient-${RAJU}`],
    runs: true,
    until: (state) => (patient(state, RAJU)?.health ?? 100) > 76,
  },
  {
    say: {
      en: "Now check Zul with the nurse who is free.",
      ms: "Sekarang periksa Zul dengan jururawat yang lapang.",
    },
    focus: [`patient-${ZUL}`, "nurse-0", "nurse-1"],
    hand: ["nurse-1", `patient-${ZUL}`],
    until: (state) => state.nurses.includes(ZUL),
  },
  {
    say: { en: "He is loud. Is he sick?", ms: "Dia memang bising. Tetapi adakah dia sakit?" },
    focus: [`patient-${ZUL}`],
    runs: true,
    until: (state) => !!patient(state, ZUL)?.reading,
  },
  {
    say: {
      en: "Everything is OK, so he can wait until morning. Drag him to the clinic.",
      ms: "Semuanya OK, jadi dia boleh menunggu sehingga pagi. Seret dia ke klinik.",
    },
    focus: ["clinic", `patient-${ZUL}`],
    hand: [`patient-${ZUL}`, "clinic"],
    until: (state) => state.results.some((r) => r.outcome === "clinic"),
  },
  {
    say: {
      en: "That's the job. Tap anyone to see their numbers here. Now it's your turn!",
      ms: "Itulah tugasnya. Ketik sesiapa sahaja untuk melihat angkanya di sini. Sekarang giliran anda!",
    },
    focus: ["tray"],
  },
];

export const NIGHT_SHIFT_KIT: GameKit<RoundState> = {
  activity: NIGHT_SHIFT,
  copy,
  Cover: WardCover,
  Board: WardBoard,
  create: (round, seen) => createRound(round, SHIFT_CASES, seen),
  seen: (state) => state.results.map((r) => r.case.id),
  progress: shareDone,
  clock: ({ round, time }) => {
    const minutes = ROUND_START_HOURS[round] * 60 + Math.floor(time);
    const pad = (value: number) => String(value).padStart(2, "0");
    return `${pad(Math.floor(minutes / 60) % 24)}:${pad(minutes % 60)}`;
  },
  step,
  idle: (state) => state.nurses.includes(null),
  results: (state, locale) =>
    state.results.map((result) => {
      const text = copy[locale];
      const words = result.case.i18n[locale];
      const notes = [
        text.outcomes[result.outcome],
        result.returned && text.returned,
        result.spread && text.spread,
      ];
      return {
        key: result.case.id,
        picture: (
          <Person {...PATIENT_LOOKS[result.case.id]} pose="bust" className="h-full w-full" />
        ),
        name: words.name,
        note: notes.filter(Boolean).join(". "),
        why: words.truth,
        ok: MISTAKES[result.outcome] === 0 && !result.returned && !result.spread,
      };
    }),
  practice: {
    create: () =>
      createPractice(["toe", "heart"].map((id) => SHIFT_CASES.find((c) => c.id === id)!)),
    steps,
  },
  demos: {
    1: [
      {
        say: {
          en: "This is the side room. The glass keeps infections inside.",
          ms: "Ini bilik asingan. Kacanya menahan jangkitan di dalam.",
        },
        focus: ["bed-3"],
      },
      {
        say: {
          en: "Look for rashes, spots and bad coughs. Those patients go in here.",
          ms: "Cari ruam, bintik dan batuk yang teruk. Pesakit itu masuk ke sini.",
        },
        focus: ["bed-3", "patient-0"],
      },
    ],
    2: [
      {
        say: {
          en: "Ambulances are coming. Each of those patients needs both nurses at once, so keep a bed ready.",
          ms: "Ambulans akan datang. Setiap pesakitnya perlukan kedua-dua jururawat serentak, jadi sediakan katil.",
        },
        focus: ["nurse-0", "nurse-1"],
      },
    ],
  },
};
