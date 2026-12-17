import { CYBER_GAME, FINTECH_GAME } from "@/content/games/activities";
import { CYBER_THEME } from "@/content/games/cybersecurity";
import { FINTECH_THEME } from "@/content/games/islamic-fintech";
import {
  copy as shared,
  cyber,
  fintech,
  type InspectGameCopy,
} from "@/content/i18n/sections/inspectGames";
import type { Locale } from "@/content/schemas";
import { Person } from "@/features/practice/games/Person";
import type { BoardProps, CoachStep, GameActivity, GameKit } from "@/features/practice/games/types";
import { CYBER_LOOKS } from "@/features/practice/inspect/cyber";
import { FINTECH_LOOKS } from "@/features/practice/inspect/fintech";
import { InspectBoard, type InspectLooks } from "@/features/practice/inspect/InspectBoard";
import {
  badPart,
  createPractice,
  createRound,
  isRight,
  shareDone,
  step,
  type InspectState,
  type InspectTheme,
} from "@/features/practice/inspect/engine";

type Say = CoachStep<InspectState>["say"];

interface InspectGame {
  activity: GameActivity;
  theme: InspectTheme;
  looks: InspectLooks;
  copy: Record<Locale, InspectGameCopy>;
  /** Dreamy's words about this game's own cards. */
  lesson: { welcome: Say; broken: Say; fine: Say; newCard: Say; locked: Say };
}

function makeKit({ activity, theme, looks, copy, lesson }: InspectGame): GameKit<InspectState> {
  const [firstCard, secondCard] = theme.rules[0];
  const newCard = theme.rules[1][2];
  const lockedCard = theme.rules[2][3];
  const { Wall } = looks;

  return {
    activity,
    copy,
    Cover: () => (
      <div className="relative h-full">
        <Wall />
        <div className="absolute inset-x-0 bottom-0 flex h-44 items-end justify-center gap-3 sm:h-56 sm:gap-8">
          {theme.people.slice(0, 5).map(({ name, look }, n) => (
            <Person
              key={name}
              look={look}
              pose="standing"
              gesture={n === 1 ? "wave" : n === 3 ? "finger" : "rest"}
              mood={n === 3 ? "annoyed" : "fine"}
              className={n > 2 ? "hidden h-full sm:block" : "h-full"}
            />
          ))}
        </div>
      </div>
    ),
    Board: (props: BoardProps<InspectState>) => (
      <InspectBoard {...props} {...looks} text={copy[props.locale]} />
    ),
    create: (round) => createRound(theme, round),
    seen: () => [],
    progress: shareDone,
    step,
    idle: (state) => state.queue.length > 0 && state.scanning === null,
    results: (state, locale) =>
      state.results.map(({ visitor, outcome }) => {
        const bad = badPart(visitor);
        const text = copy[locale];
        return {
          key: String(visitor.key),
          picture: <Person look={visitor.look} pose="bust" className="h-full w-full" />,
          name: visitor.name,
          note: shared[locale].outcomes[outcome],
          why: bad ? text.rules[bad.id].bad : text.allFine,
          ok: isRight(outcome),
        };
      }),
    practice: {
      create: () => createPractice(theme),
      steps: [
        { say: lesson.welcome, focus: ["visitor", "cards"] },
        { say: lesson.broken, focus: [`part-${firstCard}`] },
        {
          say: {
            en: "Drag the stop sign onto the card that is wrong.",
            ms: "Seret tanda henti ke kad yang salah.",
          },
          focus: ["flag", `part-${firstCard}`],
          hand: ["flag", `part-${firstCard}`],
          until: (state) => state.results.length === 1,
        },
        { say: lesson.fine, focus: [`part-${firstCard}`, `part-${secondCard}`] },
        {
          say: {
            en: "Nothing is wrong, so be fair. Drag the person to the door.",
            ms: "Tiada yang salah, jadi berlaku adil. Seret orang ini ke pintu.",
          },
          focus: ["visitor", "gate"],
          hand: ["visitor", "gate"],
          until: (state) => state.results.length === 2,
        },
        {
          say: {
            en: "Every wrong call costs a smile or a shield. Lose all three of either, and the round is over.",
            ms: "Setiap kesilapan menghilangkan satu senyuman atau perisai. Jika habis ketiga-tiganya, pusingan tamat.",
          },
          focus: ["lives"],
        },
      ],
    },
    demos: {
      1: [{ say: lesson.newCard, focus: ["visitor", `part-${newCard}`] }],
      2: [
        { say: lesson.locked, focus: ["scan"] },
        {
          say: {
            en: "You only have three. Save them for people on their first visit.",
            ms: "Anda hanya ada tiga. Simpan untuk orang yang datang kali pertama.",
          },
          focus: ["visitor", `part-${lockedCard}`],
        },
      ],
    },
  };
}

export const CYBER_KIT = makeKit({
  activity: CYBER_GAME,
  theme: CYBER_THEME,
  looks: CYBER_LOOKS,
  copy: cyber,
  lesson: {
    welcome: {
      en: "You guard this network. Everyone who wants in brings cards, and each card has one rule.",
      ms: "Anda menjaga rangkaian ini. Setiap orang membawa kad, dan setiap kad ada satu peraturan.",
    },
    broken: {
      en: "Read this address slowly. One letter is really a number. It's a fake!",
      ms: "Baca alamat ini perlahan-lahan. Satu huruf sebenarnya nombor. Ini palsu!",
    },
    fine: {
      en: "Next person. The address is right, and the file is an ordinary document.",
      ms: "Orang seterusnya. Alamatnya betul, dan failnya dokumen biasa.",
    },
    newCard: {
      en: "New card: where the last two sign-ins came from. Could one person really make that trip?",
      ms: "Kad baharu: tempat dua log masuk terakhir. Bolehkah seorang membuat perjalanan itu?",
    },
    locked: {
      en: "Some files are locked now. Drag the scanner onto one to see inside.",
      ms: "Sesetengah fail kini berkunci. Seret pengimbas ke atasnya untuk melihat isinya.",
    },
  },
});

export const FINTECH_KIT = makeKit({
  activity: FINTECH_GAME,
  theme: FINTECH_THEME,
  looks: FINTECH_LOOKS,
  copy: fintech,
  lesson: {
    welcome: {
      en: "Welcome to the bank! Everyone who wants money brings cards, and each card has one rule.",
      ms: "Selamat datang ke bank! Setiap pemohon membawa kad, dan setiap kad ada satu peraturan.",
    },
    broken: {
      en: "A casino. An Islamic bank cannot fund gambling, even if the rest looks perfect.",
      ms: "Kasino. Bank Islam tidak boleh membiayai judi, walaupun yang lain nampak sempurna.",
    },
    fine: {
      en: "Next person. A cafe is fine, and the bank takes a share of the profit, not interest.",
      ms: "Orang seterusnya. Kafe dibenarkan, dan bank mengambil bahagian untung, bukan faedah.",
    },
    newCard: {
      en: "New card: the ID. Is it the same person? Clothes and glasses may change.",
      ms: "Kad baharu: kad pengenalan. Adakah orang yang sama? Pakaian dan cermin mata boleh berubah.",
    },
    locked: {
      en: "Some people hide where their money comes from. Drag the scanner onto the card to find out.",
      ms: "Ada orang menyembunyikan punca wang mereka. Seret pengimbas ke kad itu untuk mengetahuinya.",
    },
  },
});
