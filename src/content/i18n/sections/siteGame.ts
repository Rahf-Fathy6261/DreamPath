import type { Locale } from "@/content/schemas";
import type { GameCopy } from "@/features/practice/games/types";
import type { EventKind, Outcome, ProblemKind, Stage } from "@/features/practice/site/engine";

interface SiteGameCopy extends GameCopy {
  floor: (n: number) => string;
  stages: Record<Stage, string>;
  finished: string;
  notYet: string;
  working: string;
  problems: Record<ProblemKind | "rain" | "deadline", { name: string; why: string }>;
  outcomes: Record<Outcome, string>;
  teams: string;
  teamNames: [string, string, string];
  free: string;
  fixing: string;
  office: string;
  rush: string;
  rushHint: string;
  rainIn: (seconds: number) => string;
  raining: string;
  closed: string;
  timeLeft: string;
  hints: { idle: string; team: string; rush: string };
  events: Record<EventKind, string>;
}

export const copy: Record<Locale, SiteGameCopy> = {
  en: {
    subtitle: "Three teams, one tower, one deadline. Build fast, but not faster than it is safe.",
    intro:
      "You run the building site. Every floor needs a frame, concrete and inside work. Meanwhile, things go wrong.",
    length: "Three rounds, about 7 minutes",
    briefings: [
      {
        rule: "Fix danger before it spreads",
        text: "A red ring means a problem is close to an accident. An accident closes the whole site.",
      },
      {
        rule: "Watch the sky",
        text: "Nobody works outside in the rain. Do the inside work while it pours, and the frames before it starts.",
      },
      {
        rule: "Rush, and pay for it",
        text: "Bigger floors, not enough time. A rushed job goes three times faster, but leaves a new problem behind.",
      },
    ],
    lost: {
      title: "The safety officer stops the work",
      text: "Either three accidents happened or time ran out. Try the round again.",
    },
    resultsIntro: "What went wrong on your site, and how you handled it.",
    end: {
      title: "The tower is open",
      verdicts: {
        1: "It stands, but it was a bumpy build. Deal with the red rings earlier next time.",
        2: "Solid work. You balanced speed and safety most of the time.",
        3: "Excellent. On time, and everyone went home safe.",
      },
    },
    floor: (n) => `Floor ${n}`,
    stages: { frame: "Steel frame", concrete: "Concrete", inside: "Inside work" },
    finished: "Finished",
    notYet: "Needs concrete below first",
    working: "Working",
    problems: {
      gas: {
        name: "Gas leak",
        why: "Gas can catch fire from one spark. It is always the most urgent problem on a site.",
      },
      crack: {
        name: "Crack in a beam",
        why: "A beam carries the floors above it. A small crack grows with every bit of extra weight.",
      },
      wire: {
        name: "Bare wire",
        why: "Electricity and wet concrete do not mix. Covering a wire takes minutes.",
      },
      scaffold: {
        name: "Loose scaffolding",
        why: "Falls are the most common serious accident in construction.",
      },
      client: {
        name: "Request from the client",
        why: "Loud and annoying, but nothing gets worse while it waits. Urgent and important are different things.",
      },
      rain: {
        name: "Work in the rain",
        why: "Wet steel is slippery, and rain weakens fresh concrete. Good managers plan around the forecast.",
      },
      deadline: {
        name: "The deadline",
        why: "Every day late costs money. The frame and concrete hold up all the floors above, so do them first.",
      },
    },
    outcomes: {
      fixed: "Fixed in time",
      accident: "Became an accident",
      ignoredClient: "You let it wait, rightly",
      didClient: "Done, but it could have waited",
      slipped: "A worker slipped",
      late: "Not finished in time",
    },
    teams: "Teams",
    teamNames: ["Hadi", "Mei", "Siva"],
    free: "Free",
    fixing: "Fixing",
    office: "Site office",
    rush: "Rush",
    rushHint: "3 times faster",
    rainIn: (seconds) => `Rain in ${seconds} s`,
    raining: "Raining",
    closed: "Accident. The site is closed for a moment.",
    timeLeft: "Time left",
    hints: {
      idle: "Pick up a team.",
      team: "Now choose a floor or a problem.",
      rush: "Now choose a floor where a team is working.",
    },
    events: {
      "new-gas": "Gas leak! That one is fast.",
      "new-crack": "A beam has cracked.",
      "new-wire": "There is a bare wire.",
      "new-scaffold": "The scaffolding is loose.",
      "new-client": 'The client: "Can the lobby be pink? I need it now!"',
      fixed: "Fixed. Well done.",
      clientDone: "The client is happy. The tower is not any higher.",
      accident: "Accident! Everyone off the site.",
      reopened: "The site is open again.",
      rainSoon: "Dark clouds. Get ready to move your teams inside.",
      rain: "It is raining. Inside work only.",
      slipped: "A worker slipped in the rain and went home.",
      floorDone: "One floor finished!",
      rushLeft: "Rushed work left a problem behind.",
      late: "Time is up.",
    },
  },
  ms: {
    subtitle:
      "Tiga pasukan, satu menara, satu tarikh akhir. Bina dengan pantas, tetapi tetap selamat.",
    intro:
      "Anda menguruskan tapak bina. Setiap tingkat perlukan rangka, konkrit dan kerja dalaman. Sementara itu, ada sahaja yang tidak kena.",
    length: "Tiga pusingan, kira-kira 7 minit",
    briefings: [
      {
        rule: "Atasi bahaya sebelum merebak",
        text: "Gelang merah bermaksud masalah itu hampir menjadi kemalangan. Satu kemalangan menutup seluruh tapak.",
      },
      {
        rule: "Perhatikan langit",
        text: "Tiada sesiapa bekerja di luar semasa hujan. Buat kerja dalaman ketika hujan, dan siapkan rangka sebelum hujan turun.",
      },
      {
        rule: "Cepat, tetapi ada harganya",
        text: "Tingkat lebih besar, masa tidak cukup. Kerja yang dipercepatkan siap tiga kali lebih pantas, tetapi meninggalkan masalah baharu.",
      },
    ],
    lost: {
      title: "Pegawai keselamatan menghentikan kerja",
      text: "Sama ada tiga kemalangan berlaku atau masa sudah tamat. Cuba pusingan ini sekali lagi.",
    },
    resultsIntro: "Masalah di tapak anda, dan cara anda mengendalikannya.",
    end: {
      title: "Menara sudah dibuka",
      verdicts: {
        1: "Menara berdiri, tetapi pembinaannya sukar. Lain kali, atasi gelang merah lebih awal.",
        2: "Kerja yang mantap. Anda mengimbangi kelajuan dan keselamatan hampir setiap masa.",
        3: "Cemerlang. Siap tepat pada masanya, dan semua orang pulang dengan selamat.",
      },
    },
    floor: (n) => `Tingkat ${n}`,
    stages: { frame: "Rangka keluli", concrete: "Konkrit", inside: "Kerja dalaman" },
    finished: "Siap",
    notYet: "Perlu konkrit di bawah dahulu",
    working: "Sedang bekerja",
    problems: {
      gas: {
        name: "Kebocoran gas",
        why: "Gas boleh terbakar dengan satu percikan api. Ini sentiasa masalah paling segera di tapak.",
      },
      crack: {
        name: "Rasuk retak",
        why: "Rasuk menanggung semua tingkat di atasnya. Retakan kecil membesar apabila beban bertambah.",
      },
      wire: {
        name: "Wayar terdedah",
        why: "Elektrik dan konkrit basah tidak boleh bercampur. Menutup wayar hanya mengambil beberapa minit.",
      },
      scaffold: {
        name: "Perancah longgar",
        why: "Jatuh dari tempat tinggi ialah kemalangan serius yang paling kerap dalam pembinaan.",
      },
      client: {
        name: "Permintaan pelanggan",
        why: "Bising dan menjengkelkan, tetapi tiada apa yang bertambah teruk jika ditangguhkan. Segera dan penting adalah dua perkara berbeza.",
      },
      rain: {
        name: "Bekerja dalam hujan",
        why: "Keluli basah licin, dan hujan melemahkan konkrit baharu. Pengurus yang baik merancang mengikut ramalan cuaca.",
      },
      deadline: {
        name: "Tarikh akhir",
        why: "Setiap hari lewat menelan belanja. Rangka dan konkrit menanggung semua tingkat di atas, jadi siapkannya dahulu.",
      },
    },
    outcomes: {
      fixed: "Dibaiki tepat pada masanya",
      accident: "Menjadi kemalangan",
      ignoredClient: "Anda tangguhkan, dan itu betul",
      didClient: "Siap, tetapi boleh ditangguhkan",
      slipped: "Seorang pekerja tergelincir",
      late: "Tidak siap pada masanya",
    },
    teams: "Pasukan",
    teamNames: ["Hadi", "Mei", "Siva"],
    free: "Lapang",
    fixing: "Membaiki",
    office: "Pejabat tapak",
    rush: "Cepatkan",
    rushHint: "3 kali lebih pantas",
    rainIn: (seconds) => `Hujan dalam ${seconds} saat`,
    raining: "Hujan",
    closed: "Kemalangan. Tapak ditutup seketika.",
    timeLeft: "Masa yang tinggal",
    hints: {
      idle: "Pilih satu pasukan.",
      team: "Sekarang pilih tingkat atau masalah.",
      rush: "Sekarang pilih tingkat yang sedang dikerjakan.",
    },
    events: {
      "new-gas": "Gas bocor! Yang ini cepat merebak.",
      "new-crack": "Satu rasuk sudah retak.",
      "new-wire": "Ada wayar terdedah.",
      "new-scaffold": "Perancah longgar.",
      "new-client": 'Pelanggan: "Boleh lobi warna merah jambu? Saya mahu sekarang!"',
      fixed: "Sudah dibaiki. Syabas.",
      clientDone: "Pelanggan gembira. Menara tidak bertambah tinggi.",
      accident: "Kemalangan! Semua orang keluar dari tapak.",
      reopened: "Tapak dibuka semula.",
      rainSoon: "Awan gelap. Bersedia memindahkan pasukan ke dalam.",
      rain: "Hujan turun. Kerja dalaman sahaja.",
      slipped: "Seorang pekerja tergelincir dalam hujan dan pulang.",
      floorDone: "Satu tingkat siap!",
      rushLeft: "Kerja tergesa-gesa meninggalkan masalah.",
      late: "Masa sudah tamat.",
    },
  },
};
