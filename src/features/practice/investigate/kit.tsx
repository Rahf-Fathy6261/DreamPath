import { AI_GAME, CHIP_GAME, DATA_GAME } from "@/content/games/activities";
import { AI_THEME, CHIP_THEME, DATA_THEME } from "@/content/games/investigations";
import {
  ai,
  chips,
  copy as shared,
  data,
  type InvestigateGameCopy,
} from "@/content/i18n/sections/investigateGames";
import type { Locale } from "@/content/schemas";
import type { BoardProps, CoachStep, GameActivity, GameKit } from "@/features/practice/games/types";
import {
  InvestigateBoard,
  type InvestigateLooks,
} from "@/features/practice/investigate/InvestigateBoard";
import {
  createPractice,
  createRound,
  shareDone,
  type InvestigateState,
  type InvestigateTheme,
} from "@/features/practice/investigate/engine";
import {
  AI_LOOKS,
  CHIP_LOOKS,
  COVER_TESTS,
  DATA_LOOKS,
} from "@/features/practice/investigate/looks";

type Say = CoachStep<InvestigateState>["say"];

interface InvestigateGame {
  activity: GameActivity;
  theme: InvestigateTheme;
  looks: InvestigateLooks;
  copy: Record<Locale, InvestigateGameCopy>;
  /** Dreamy's words about this game's own pictures. */
  lesson: { welcome: Say; clean: Say; sign: Say; noise: Say; two: Say };
}

function makeKit(game: InvestigateGame): GameKit<InvestigateState> {
  const { activity, theme, looks, copy, lesson } = game;
  const { Picture, Suspect } = looks;
  const [first, second, third] = theme.suspects;
  const only = (state: InvestigateState, ids: string[]) =>
    state.chosen.length === ids.length && ids.every((id) => state.chosen.includes(id));

  return {
    activity,
    copy,
    Cover: () => (
      <div className="flex h-full flex-col justify-center gap-4 bg-scene-night px-4 py-5 sm:px-10">
        <div className="flex min-h-0 flex-1 justify-center gap-6 sm:gap-16">
          {[COVER_TESTS.good, COVER_TESTS.bad].map((test) => (
            <span key={test.seed} className="max-w-64 flex-1">
              <Picture test={test} chosen={[]} label="" />
            </span>
          ))}
        </div>
        <div className="flex justify-center gap-3 sm:gap-6">
          {theme.suspects.map((id, n) => (
            <span key={id} className={n > 4 ? "hidden h-12 w-16 sm:block" : "h-12 w-16"}>
              <Suspect id={id} />
            </span>
          ))}
        </div>
      </div>
    ),
    Board: (props: BoardProps<InvestigateState>) => (
      <InvestigateBoard {...props} {...looks} theme={theme} text={copy[props.locale]} />
    ),
    create: (round) => createRound(theme, round),
    seen: () => [],
    progress: shareDone,
    results: (state, locale) =>
      state.cases.slice(0, state.current + 1).map((item, index) => {
        const words = shared[locale];
        const text = copy[locale];
        const names = item.causes.map((id) => text.suspects[id]).join(", ");
        const solved = item.found.length === item.causes.length;
        return {
          key: String(index),
          picture: <Suspect id={item.causes[0]} />,
          name: names,
          note: !solved
            ? words.unsolved
            : item.wrong.length > 0
              ? words.solvedLate(item.wrong.length)
              : words.solvedClean(item.testsUsed),
          why: text.why(names),
          ok: solved && item.wrong.length === 0,
        };
      }),
    practice: {
      create: () => createPractice(theme),
      steps: [
        { say: lesson.welcome, focus: ["suspects", "stage"] },
        {
          say: {
            en: "You have few tests, so check two at once. Tap this one and the next one.",
            ms: "Ujian anda terhad, jadi periksa dua sekali gus. Tekan yang ini dan yang seterusnya.",
          },
          focus: [`suspect-${first}`, `suspect-${second}`],
          hand: [`suspect-${first}`],
          until: (state) => only(state, [first, second]),
        },
        {
          say: { en: "Now run the test.", ms: "Sekarang jalankan ujian." },
          focus: ["run", "stage"],
          hand: ["run"],
          until: (state) => state.history.length === 1,
        },
        { say: lesson.clean, focus: ["stage", "history"] },
        {
          say: {
            en: "Two are cleared, and two are left. Now check just this one.",
            ms: "Dua sudah disingkirkan, tinggal dua lagi. Sekarang periksa yang ini sahaja.",
          },
          focus: [`suspect-${third}`],
          hand: [`suspect-${third}`],
          until: (state) => only(state, [third]),
        },
        {
          say: { en: "Run it.", ms: "Jalankan." },
          focus: ["run", "stage"],
          hand: ["run"],
          until: (state) => state.history.length === 2,
        },
        { say: lesson.sign, focus: ["stage"] },
        {
          say: {
            en: "Now you are sure. Drag the red button onto it. A wrong name costs a heart.",
            ms: "Sekarang anda pasti. Seret butang merah ke atasnya. Nama yang salah menghilangkan satu hati.",
          },
          focus: ["accuse", "lives", `suspect-${third}`],
          hand: ["accuse", `suspect-${third}`],
          until: (state) => state.status === "won",
        },
      ],
    },
    demos: {
      1: [{ say: lesson.noise, focus: ["legend"] }],
      2: [{ say: lesson.two, focus: theme.pair === "each" ? ["legend"] : ["suspects"] }],
    },
  };
}

export const CHIP_KIT = makeKit({
  activity: CHIP_GAME,
  theme: CHIP_THEME,
  looks: CHIP_LOOKS,
  copy: chips,
  lesson: {
    welcome: {
      en: "One of these machines is broken. A test wafer shows if the machines you choose are fine.",
      ms: "Salah satu mesin ini rosak. Wafer ujian menunjukkan sama ada mesin yang dipilih baik.",
    },
    clean: {
      en: "All green! So both machines are fine. Your tests are kept here, with dots for who was in them.",
      ms: "Semuanya hijau! Jadi kedua-dua mesin baik. Ujian anda disimpan di sini, dan titik menunjukkan mesin yang diuji.",
    },
    sign: {
      en: "A red ring! Dust never makes a shape like that. This machine is broken.",
      ms: "Gelang merah! Mesin ini yang rosak.",
    },
    noise: {
      en: "Some wafers now have black dust on them. Ignore it, and look for red shapes.",
      ms: "Sesetengah wafer kini ada habuk hitam. Abaikannya, dan cari bentuk merah.",
    },
    two: {
      en: "Two machines are broken now. One leaves a ring, and the other a scratch.",
      ms: "Kini dua mesin rosak. Satu meninggalkan gelang, dan satu lagi calar.",
    },
  },
});

export const DATA_KIT = makeKit({
  activity: DATA_GAME,
  theme: DATA_THEME,
  looks: DATA_LOOKS,
  copy: data,
  lesson: {
    welcome: {
      en: "One of these shops is losing sales. A chart shows the shops you choose, added together.",
      ms: "Salah satu kedai ini kehilangan jualan. Carta menunjukkan jumlah jualan kedai yang dipilih.",
    },
    clean: {
      en: "A level line! So both shops are fine. Your charts are kept here, with dots for who was in them.",
      ms: "Garisnya rata! Jadi kedua-dua kedai baik. Carta anda disimpan di sini, dan titik menunjukkan kedai yang dipilih.",
    },
    sign: {
      en: "The line falls and stays down. This is the shop with the problem.",
      ms: "Garisnya jatuh dan terus rendah. Inilah kedai yang bermasalah.",
    },
    noise: {
      en: "The flag marks a holiday. Sales drop for one day and come right back. Ignore it.",
      ms: "Bendera menandakan hari cuti. Jualan jatuh sehari dan terus pulih. Abaikannya.",
    },
    two: {
      en: "Two shops have a problem now. One falls and stays down, and one jumps up and down.",
      ms: "Kini dua kedai bermasalah. Satu jatuh dan terus rendah, dan satu lagi naik turun.",
    },
  },
});

export const AI_KIT = makeKit({
  activity: AI_GAME,
  theme: AI_THEME,
  looks: AI_LOOKS,
  copy: ai,
  lesson: {
    welcome: {
      en: "This AI calls the dog a wolf, because something else in the photo fools it. Let's find out what.",
      ms: "AI ini memanggil anjing itu serigala, kerana sesuatu dalam gambar mengelirukannya. Mari kita cari.",
    },
    clean: {
      en: "Not a wolf! So these two don't fool it. Your photos are kept here, with dots for what was in them.",
      ms: "Bukan serigala! Jadi dua benda ini tidak mengelirukannya. Gambar anda disimpan di sini, dan titik menunjukkan isinya.",
    },
    sign: {
      en: "Now it says wolf, and it is very sure. This is what fools it.",
      ms: "Sekarang ia menjawab serigala dengan sangat pasti. Inilah yang mengelirukannya.",
    },
    noise: {
      en: "Sometimes the AI is a little unsure. Ignore that, unless the bar passes the middle.",
      ms: "Kadang-kadang AI kurang pasti. Abaikannya, melainkan bar itu melepasi garis tengah.",
    },
    two: {
      en: "Now two things fool it, but only together. Put many in the photo, then take some away.",
      ms: "Kini dua benda mengelirukannya, tetapi hanya apabila bersama. Letak banyak dalam gambar, kemudian buang sebahagian.",
    },
  },
});
