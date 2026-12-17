import type { ComponentType } from "react";
import { Factory } from "lucide-react";
import { CLOUD_GAME, ENERGY_GAME, LOGISTICS_GAME } from "@/content/games/activities";
import { CLOUD_THEME, ENERGY_THEME, LOGISTICS_THEME } from "@/content/games/networks";
import {
  cloud,
  copy as shared,
  energy,
  logistics,
  type NetworkGameCopy,
} from "@/content/i18n/sections/networkGames";
import type { Locale } from "@/content/schemas";
import type { BoardProps, CoachStep, GameActivity, GameKit } from "@/features/practice/games/types";
import { CloudGround, EnergyGround, LogisticsGround } from "@/features/practice/network/grounds";
import { NetworkBoard } from "@/features/practice/network/NetworkBoard";
import { Sprite, Town } from "@/features/practice/network/sprites";
import {
  createPractice,
  createRound,
  linkBetween,
  shareDone,
  step,
  type NetworkState,
  type NetworkTheme,
} from "@/features/practice/network/engine";

type Say = CoachStep<NetworkState>["say"];

interface NetworkGame {
  activity: GameActivity;
  theme: NetworkTheme;
  Ground: ComponentType;
  copy: Record<Locale, NetworkGameCopy>;
  /** Dreamy's words about this game's own map, and what each later round adds. */
  lesson: { welcome: Say; strong: Say; build: Say; round2: Say; round3: Say };
  /** The part of the board each later round is about. */
  focus: { round2: string[]; round3: string[] };
}

function makeKit(game: NetworkGame): GameKit<NetworkState> {
  const { activity, theme, Ground, copy, lesson, focus } = game;
  return {
    activity,
    copy,
    Cover: () => (
      <div className="relative h-full overflow-hidden bg-scene-wall">
        <Ground />
        <svg
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          className="absolute inset-0 h-full w-full"
        >
          {["M50 52L18 60", "M50 52L82 58"].map((d) => (
            <g key={d} fill="none" strokeLinecap="round">
              <path
                d={d}
                className="stroke-scene-metal"
                strokeWidth="9"
                vectorEffect="non-scaling-stroke"
              />
              <path
                d={d}
                className="animate-path stroke-person-ink"
                strokeWidth="4"
                strokeDasharray="0.1 11.9"
                vectorEffect="non-scaling-stroke"
              />
            </g>
          ))}
        </svg>
        <div className="absolute inset-0 flex items-center justify-around px-4">
          <span className="h-20 w-24 sm:h-32 sm:w-40">
            <Town lit={1} />
          </span>
          <span className="h-24 w-30 sm:h-40 sm:w-50">
            <Sprite id={theme.start} off={false} full={1} />
          </span>
          <span className="h-20 w-24 sm:h-32 sm:w-40">
            <Town lit={0.6} />
          </span>
        </div>
      </div>
    ),
    Board: (props: BoardProps<NetworkState>) => (
      <NetworkBoard {...props} theme={theme} text={copy[props.locale]} Ground={Ground} />
    ),
    create: (round) => createRound(theme, round),
    seen: () => [],
    progress: shareDone,
    step: (state, seconds) => step(theme, state, seconds),
    // Time to think whenever somebody is short and there is money to fix it.
    idle: (state) =>
      state.money >= 25 && state.nodes.some((n) => n.kind === "home" && n.served < n.demand - 0.01),
    results: (state, locale) => {
      const text = copy[locale];
      const words = shared[locale];
      const towns = state.nodes
        .filter((node) => node.kind === "home")
        .map((node) => ({
          key: String(node.id),
          picture: <Town lit={node.outages > 0 ? 0 : 1} />,
          name: text.places[node.id % text.places.length],
          note: node.outages > 0 ? words.wentDark(node.outages) : words.neverDark,
          why: node.why ? text.reasons[node.why] : words.fine,
          ok: node.outages === 0,
        }));
      if (state.limit === null || !text.limit) return towns;
      const ok = state.overLimit === 0;
      return [
        ...towns,
        {
          key: "limit",
          picture: <Factory className="m-auto h-10 w-10" />,
          name: text.limit.name,
          note: ok ? text.limit.good : text.limit.bad,
          why: text.limit.why,
          ok,
        },
      ];
    },
    practice: {
      create: () => createPractice(theme),
      steps: [
        { say: lesson.welcome, focus: ["node-0", "node-1", "node-2"] },
        {
          say: {
            en: "Drag from here to the first town. The number shows what the link costs.",
            ms: "Seret dari sini ke pekan pertama. Nombor itu menunjukkan harga sambungan.",
          },
          focus: ["node-0", "node-1"],
          hand: ["node-0", "node-1"],
          until: (state) => !!linkBetween(state, 0, 1),
        },
        {
          say: {
            en: "Windows on! Now link the next town to this one. It gets its share through here.",
            ms: "Tingkap sudah menyala! Sambungkan pekan seterusnya ke pekan ini. Bekalannya lalu di sini.",
          },
          focus: ["node-1", "node-2"],
          hand: ["node-1", "node-2"],
          until: (state) => !!linkBetween(state, 1, 2),
        },
        {
          say: lesson.strong,
          focus: ["node-0", "node-1"],
          hand: ["node-0", "node-1"],
          until: (state) => linkBetween(state, 0, 1)!.level > 1,
        },
        {
          say: {
            en: "Both towns are happy. The red bar under a town fills while it waits. Full three times, and you lose.",
            ms: "Kedua-dua pekan gembira. Bar merah di bawah pekan bertambah semasa ia menunggu. Penuh tiga kali, anda kalah.",
          },
          focus: ["node-1", "node-2", "lives"],
        },
        {
          say: {
            en: "Happy towns pay you. Save a little, because new towns will join.",
            ms: "Pekan yang gembira membayar anda. Simpan sedikit, kerana pekan baharu akan menyertai.",
          },
          focus: ["money"],
        },
      ],
    },
    demos: {
      0: [{ say: lesson.build, focus: ["builds", "pads"] }],
      1: [{ say: lesson.round2, focus: focus.round2 }],
      2: [{ say: lesson.round3, focus: focus.round3 }],
    },
  };
}

export const CLOUD_KIT = makeKit({
  activity: CLOUD_GAME,
  theme: CLOUD_THEME,
  Ground: CloudGround,
  copy: cloud,
  focus: { round2: ["nodes"], round3: ["builds", "pads", "nodes"] },
  lesson: {
    welcome: {
      en: "This is your data centre, and these towns want to use your app. They are still offline.",
      ms: "Ini pusat data anda, dan pekan-pekan ini mahu menggunakan aplikasi anda. Semuanya masih luar talian.",
    },
    strong: {
      en: "The cable turned red, so it is full. Drag along it again to make it thicker.",
      ms: "Kabel itu menjadi merah, maksudnya penuh. Seret di sepanjangnya sekali lagi untuk menebalkannya.",
    },
    build: {
      en: "One data centre is not enough for long. Drag a server onto an empty plot, then link it.",
      ms: "Satu pusat data tidak cukup untuk masa yang lama. Seret pelayan ke tapak kosong, kemudian sambungkan.",
    },
    round2: {
      en: "When a town gets a flame, it will go viral soon. Make every cable on its way thicker.",
      ms: "Apabila sebuah pekan ada tanda api, ia bakal tular. Tebalkan setiap kabel ke situ.",
    },
    round3: {
      en: "One of your buildings will crash, usually the busiest. Have a second server linked before that.",
      ms: "Salah satu bangunan anda akan rosak, biasanya yang paling sibuk. Sambungkan pelayan kedua sebelum itu.",
    },
  },
});

export const LOGISTICS_KIT = makeKit({
  activity: LOGISTICS_GAME,
  theme: LOGISTICS_THEME,
  Ground: LogisticsGround,
  copy: logistics,
  focus: { round2: ["build-warehouse", "builds"], round3: ["nodes"] },
  lesson: {
    welcome: {
      en: "Your port is full of goods, and these towns have empty shelves.",
      ms: "Pelabuhan anda penuh dengan barang, tetapi rak di pekan-pekan ini kosong.",
    },
    strong: {
      en: "The road turned red, so it is full. Drag along it again to make it wider.",
      ms: "Jalan itu menjadi merah, maksudnya penuh. Seret di sepanjangnya sekali lagi untuk melebarkannya.",
    },
    build: {
      en: "The port alone won't be enough for long. Drag a supplier onto an empty plot, then link it.",
      ms: "Pelabuhan sahaja tidak cukup untuk masa yang lama. Seret pembekal ke tapak kosong, kemudian sambungkan.",
    },
    round2: {
      en: "New: the warehouse. It fills up on quiet days, and empties when a festival comes.",
      ms: "Baharu: gudang. Ia diisi pada hari biasa, dan dikosongkan apabila perayaan tiba.",
    },
    round3: {
      en: "When a road blinks, it will flood soon. Build another way to the towns behind it.",
      ms: "Apabila sebatang jalan berkelip, ia akan banjir. Bina jalan lain ke pekan di hujungnya.",
    },
  },
});

export const ENERGY_KIT = makeKit({
  activity: ENERGY_GAME,
  theme: ENERGY_THEME,
  Ground: EnergyGround,
  copy: energy,
  focus: { round2: ["build-battery", "build-wind", "builds"], round3: ["limit"] },
  lesson: {
    welcome: {
      en: "This is your solar farm, and these towns are waiting for power.",
      ms: "Ini ladang suria anda, dan pekan-pekan ini sedang menunggu bekalan kuasa.",
    },
    strong: {
      en: "Drag along a line again to make it stronger. A line that turns red is full.",
      ms: "Seret di sepanjang talian sekali lagi untuk menguatkannya. Talian yang menjadi merah sudah penuh.",
    },
    build: {
      en: "Towns keep growing. Drag a solar farm onto an empty plot, then link it.",
      ms: "Pekan terus berkembang. Seret ladang suria ke tapak kosong, kemudian sambungkan.",
    },
    round2: {
      en: "Night is coming, and panels stop in the dark. A battery saves up by day. Wind always helps a little.",
      ms: "Malam akan tiba, dan panel berhenti dalam gelap. Bateri menyimpan kuasa pada siang hari. Angin sentiasa membantu.",
    },
    round3: {
      en: "A gas plant always works, but it fills this carbon bar. If the bar is full, you lose a chance.",
      ms: "Loji gas sentiasa berfungsi, tetapi ia mengisi bar karbon ini. Jika bar penuh, anda hilang satu peluang.",
    },
  },
});
