import type { Locale } from "@/content/schemas";
import type { GameCopy } from "@/features/practice/games/types";

/** Words the three detective games share. */
interface InvestigateWords {
  idle: string;
  ready: (count: number) => string;
  noTests: string;
  clean: string;
  /** When two causes only work together, one of them alone looks fine. */
  cleanTogether: string;
  found: (signs: string[]) => string;
  harmless: (noise: string) => string;
  caseOf: (now: number, total: number) => string;
  lives: (left: number) => string;
  testsLeft: (left: number) => string;
  testNumber: (number: number) => string;
  history: string;
  problem: string;
  ignore: string;
  whenSure: string;
  twoCauses: (found: number) => string;
  notIt: string;
  gotIt: string;
  events: Record<"right" | "wrong" | "solved", (name: string) => string>;
  solvedClean: (tests: number) => string;
  solvedLate: (wrong: number) => string;
  unsolved: string;
}

/** What one detective game adds. */
export interface InvestigateGameCopy extends GameCopy {
  stage: string;
  line: string;
  run: string;
  accuse: string;
  accuseHint: string;
  /** What the two signs look like, in a few words. */
  signs: [string, string];
  noise: string;
  /** The AI model's wrong answer. Empty in the other games. */
  answer: string;
  suspects: Record<string, string>;
  /** What the case shows about the work, after the names of the causes. */
  why: (names: string) => string;
}

const upperFirst = (words: string) => words[0].toUpperCase() + words.slice(1);

export const copy: Record<Locale, InvestigateWords> = {
  en: {
    idle: "Tap a few to put them in one test.",
    ready: (count) => (count === 1 ? "1 in this test. Run it?" : `${count} in this test. Run it?`),
    noTests: "No tests left. Work it out from the ones you did.",
    clean: "All clear. The cause is not in this group.",
    cleanTogether: "Not fooled. At least one of the two is missing from this photo.",
    found: (signs) => `${upperFirst(signs.join(" and "))}. The cause is in this group.`,
    harmless: (noise) => `Only ${noise}. That is harmless.`,
    caseOf: (now, total) => `Case ${now} of ${total}`,
    lives: (left) => `${left} of 3 chances left`,
    testsLeft: (left) => `${left} left`,
    testNumber: (number) => `Test ${number}`,
    history: "Tests so far",
    problem: "Problem",
    ignore: "Harmless",
    whenSure: "When you are sure",
    twoCauses: (found) => `${found} of 2 found`,
    notIt: "not the cause",
    gotIt: "found",
    events: {
      right: (name) => `${name} is one of the two. Who is the other?`,
      wrong: (name) => `${name} is fine. That costs one chance.`,
      solved: (name) => `It was ${name}. Next case!`,
    },
    solvedClean: (tests) => (tests === 1 ? "Solved with 1 test" : `Solved with ${tests} tests`),
    solvedLate: (wrong) =>
      wrong === 1 ? "Solved after 1 wrong guess" : `Solved after ${wrong} wrong guesses`,
    unsolved: "Not solved",
  },
  ms: {
    idle: "Tekan beberapa untuk memasukkannya dalam satu ujian.",
    ready: (count) => `${count} dalam ujian ini. Jalankan?`,
    noTests: "Ujian sudah habis. Fikirkan daripada ujian yang telah dibuat.",
    clean: "Semuanya baik. Puncanya tiada dalam kumpulan ini.",
    cleanTogether: "Tidak terkeliru. Sekurang-kurangnya satu daripada dua punca tiada di sini.",
    found: (signs) => `${upperFirst(signs.join(" dan "))}. Puncanya ada dalam kumpulan ini.`,
    harmless: (noise) => `Hanya ${noise}. Itu tidak berbahaya.`,
    caseOf: (now, total) => `Kes ${now} daripada ${total}`,
    lives: (left) => `Tinggal ${left} daripada 3 peluang`,
    testsLeft: (left) => `${left} lagi`,
    testNumber: (number) => `Ujian ${number}`,
    history: "Ujian setakat ini",
    problem: "Masalah",
    ignore: "Abaikan",
    whenSure: "Apabila anda pasti",
    twoCauses: (found) => `${found} daripada 2 dijumpai`,
    notIt: "bukan punca",
    gotIt: "dijumpai",
    events: {
      right: (name) => `${name} ialah satu daripada dua. Apa yang satu lagi?`,
      wrong: (name) => `${name} tiada masalah. Anda hilang satu peluang.`,
      solved: (name) => `Puncanya ${name}. Kes seterusnya!`,
    },
    solvedClean: (tests) => `Selesai dengan ${tests} ujian`,
    solvedLate: (wrong) => `Selesai selepas ${wrong} tekaan salah`,
    unsolved: "Tidak selesai",
  },
};

export const chips: Record<Locale, InvestigateGameCopy> = {
  en: {
    subtitle: "You run a chip factory. Somewhere in the line, one machine is ruining wafers.",
    intro:
      "Every wafer passes eight machines before it becomes chips. Stopping the line is expensive, so you only get a few test wafers to find the broken one.",
    length: "Three rounds, about 6 minutes",
    briefings: [
      {
        rule: "Test a group, not one machine",
        text: "Send one wafer through several machines at once. If it comes out clean, all of them are fine. That tells you more than testing one.",
      },
      {
        rule: "Not every mark matters",
        text: "Now dust lands on some wafers. Dust is scattered everywhere and harmless. A broken machine leaves a shape.",
      },
      {
        rule: "Two broken machines",
        text: "One leaves a ring, the other leaves a scratch. One test can show both at once, so read the shapes carefully.",
      },
    ],
    lost: {
      title: "The line has to stop",
      text: "You shut down three machines that worked. Try again with a new fault, and let the tests decide.",
    },
    resultsIntro: "The faults you were looking for.",
    end: {
      title: "The line is running again",
      verdicts: {
        1: "You got there. Next time, put half of the machines in your first test.",
        2: "Good detective work. Only a few good machines were blamed.",
        3: "Excellent. You let the evidence decide every time.",
      },
    },
    stage: "Test wafer",
    line: "Machines in the line",
    run: "Run test wafer",
    accuse: "Repair",
    accuseHint: "Now choose the broken machine.",
    signs: ["a ring", "a scratch"],
    noise: "dust",
    answer: "",
    suspects: {
      coat: "Coating",
      print: "Printing",
      etch: "Etching",
      wash: "Washing",
      heat: "Heating",
      metal: "Metal",
      polish: "Polishing",
      cut: "Cutting",
    },
    why: (names) =>
      `The fault was in: ${names}. Engineers read the shape on a wafer to find the machine, and testing half of the line at a time gets there fastest.`,
  },
  ms: {
    subtitle: "Anda mengurus kilang cip. Di suatu tempat, satu mesin sedang merosakkan wafer.",
    intro:
      "Setiap wafer melalui lapan mesin sebelum menjadi cip. Menghentikan barisan sangat mahal, jadi anda hanya ada beberapa wafer ujian untuk mencari mesin yang rosak.",
    length: "Tiga pusingan, kira-kira 6 minit",
    briefings: [
      {
        rule: "Uji satu kumpulan, bukan satu mesin",
        text: "Hantar satu wafer melalui beberapa mesin sekali gus. Jika ia keluar bersih, semua mesin itu baik. Itu lebih berguna daripada menguji satu mesin.",
      },
      {
        rule: "Tidak semua tanda penting",
        text: "Kini habuk jatuh pada sesetengah wafer. Habuk bertaburan di merata tempat dan tidak berbahaya. Mesin yang rosak meninggalkan bentuk.",
      },
      {
        rule: "Dua mesin rosak",
        text: "Satu meninggalkan gelang, satu lagi meninggalkan calar. Satu ujian boleh menunjukkan kedua-duanya, jadi baca bentuknya dengan teliti.",
      },
    ],
    lost: {
      title: "Barisan terpaksa dihentikan",
      text: "Anda menutup tiga mesin yang berfungsi. Cuba lagi dengan kerosakan baharu, dan biar ujian yang menentukan.",
    },
    resultsIntro: "Kerosakan yang anda cari.",
    end: {
      title: "Barisan berjalan semula",
      verdicts: {
        1: "Anda berjaya. Lain kali, masukkan separuh daripada mesin dalam ujian pertama.",
        2: "Siasatan yang baik. Hanya beberapa mesin yang baik dipersalahkan.",
        3: "Cemerlang. Anda membiarkan bukti menentukan setiap kali.",
      },
    },
    stage: "Wafer ujian",
    line: "Mesin dalam barisan",
    run: "Uji wafer",
    accuse: "Baiki",
    accuseHint: "Sekarang pilih mesin yang rosak.",
    signs: ["gelang", "calar"],
    noise: "habuk",
    answer: "",
    suspects: {
      coat: "Salutan",
      print: "Cetakan",
      etch: "Punaran",
      wash: "Cucian",
      heat: "Pemanasan",
      metal: "Logam",
      polish: "Gilapan",
      cut: "Potongan",
    },
    why: (names) =>
      `Kerosakannya pada: ${names}. Jurutera membaca bentuk pada wafer untuk mencari mesinnya, dan menguji separuh barisan setiap kali ialah cara terpantas.`,
  },
};

export const data: Record<Locale, InvestigateGameCopy> = {
  en: {
    subtitle: "Sales are falling at a chain of eight shops. The boss wants to know where.",
    intro:
      "You can put any shops together in one chart. Each report takes time, and the meeting is soon, so choose your charts well.",
    length: "Three rounds, about 6 minutes",
    briefings: [
      {
        rule: "Chart a group of shops",
        text: "Put several shops in one chart. If the line stays level, none of them is the problem, and you can forget about all of them at once.",
      },
      {
        rule: "One bad day is not a trend",
        text: "A holiday closes shops for a day, and the line comes right back. A real problem stays.",
      },
      {
        rule: "Two problems at once",
        text: "In one shop, sales fall and stay down. In another, the till counts wrongly, so the line jumps up and down every day.",
      },
    ],
    lost: {
      title: "The meeting went badly",
      text: "You blamed three shops that did nothing wrong. Try again with new numbers, and check before you name one.",
    },
    resultsIntro: "The problems behind the numbers.",
    end: {
      title: "The boss has an answer",
      verdicts: {
        1: "You found them. Next time, start with half of the shops in one chart.",
        2: "Clear thinking. Only a few shops were blamed by mistake.",
        3: "Excellent. Every answer was backed by data.",
      },
    },
    stage: "Sales chart",
    line: "Shops in the chain",
    run: "Make the chart",
    accuse: "Report",
    accuseHint: "Now choose the shop with the problem.",
    signs: ["a fall that stays", "a line that jumps"],
    noise: "one holiday",
    answer: "",
    suspects: {
      bakery: "Bakery",
      clothes: "Clothes",
      books: "Books",
      flowers: "Flowers",
      games: "Games",
      fish: "Fish",
      coffee: "Coffee",
      toys: "Toys",
    },
    why: (names) =>
      `The problem was at: ${names}. Analysts split the numbers into groups until only one explanation is left, and they ignore one-off dips.`,
  },
  ms: {
    subtitle: "Jualan menurun di rangkaian lapan kedai. Bos mahu tahu di mana.",
    intro:
      "Anda boleh menggabungkan mana-mana kedai dalam satu carta. Setiap laporan mengambil masa, dan mesyuarat semakin hampir, jadi pilih carta dengan bijak.",
    length: "Tiga pusingan, kira-kira 6 minit",
    briefings: [
      {
        rule: "Cartakan sekumpulan kedai",
        text: "Masukkan beberapa kedai dalam satu carta. Jika garisnya rata, tiada antara kedai itu yang bermasalah, dan semuanya boleh diketepikan sekali gus.",
      },
      {
        rule: "Satu hari buruk bukan trend",
        text: "Cuti umum menutup kedai sehari, dan garis itu terus pulih. Masalah sebenar akan kekal.",
      },
      {
        rule: "Dua masalah serentak",
        text: "Di satu kedai, jualan jatuh dan terus rendah. Di kedai lain, mesin wang salah kira, jadi garisnya naik turun setiap hari.",
      },
    ],
    lost: {
      title: "Mesyuarat tidak berjalan lancar",
      text: "Anda menyalahkan tiga kedai yang tidak bersalah. Cuba lagi dengan nombor baharu, dan semak sebelum menamakan kedai.",
    },
    resultsIntro: "Masalah di sebalik nombor.",
    end: {
      title: "Bos mendapat jawapan",
      verdicts: {
        1: "Anda menjumpainya. Lain kali, mulakan dengan separuh daripada kedai dalam satu carta.",
        2: "Pemikiran yang jelas. Hanya beberapa kedai tersalah dipersalahkan.",
        3: "Cemerlang. Setiap jawapan disokong oleh data.",
      },
    },
    stage: "Carta jualan",
    line: "Kedai dalam rangkaian",
    run: "Buat carta",
    accuse: "Laporkan",
    accuseHint: "Sekarang pilih kedai yang bermasalah.",
    signs: ["kejatuhan yang kekal", "garis yang melompat-lompat"],
    noise: "satu hari cuti",
    answer: "",
    suspects: {
      bakery: "Bakeri",
      clothes: "Pakaian",
      books: "Buku",
      flowers: "Bunga",
      games: "Permainan",
      fish: "Ikan",
      coffee: "Kopi",
      toys: "Mainan",
    },
    why: (names) =>
      `Masalahnya di: ${names}. Penganalisis membahagikan nombor kepada kumpulan sehingga hanya satu penjelasan yang tinggal, dan mengabaikan kejatuhan sekali sahaja.`,
  },
};

export const ai: Record<Locale, InvestigateGameCopy> = {
  en: {
    subtitle: "This AI keeps calling a pet dog a wolf. Find out what it is really looking at.",
    intro:
      "An AI learns from photos, and sometimes it learns the wrong thing. Change the photo, ask the AI again, and find the detail that fools it.",
    length: "Three rounds, about 6 minutes",
    briefings: [
      {
        rule: "Change the photo, watch the answer",
        text: "Choose what is in the photo, then ask the AI. If it says wolf, one of those things is fooling it.",
      },
      {
        rule: "Unsure is not fooled",
        text: "Sometimes the AI is a little unsure for no reason. Only an answer past the middle line counts.",
      },
      {
        rule: "Only together",
        text: "This AI is trickier. Two things fool it, but only when both are in the photo. Start with many, then take some away.",
      },
    ],
    lost: {
      title: "The AI is still wrong",
      text: "You removed three things that did no harm. Try again with a new model, and test before you decide.",
    },
    resultsIntro: "What each model was really looking at.",
    end: {
      title: "The AI sees the dog",
      verdicts: {
        1: "You got there. Next time, put half of the things in your first photo.",
        2: "Sharp thinking. Only a few harmless things were blamed.",
        3: "Excellent. You read the model like an open book.",
      },
    },
    stage: "Photo and the AI's answer",
    line: "Things in the photo",
    run: "Ask the AI",
    accuse: "This fools it",
    accuseHint: "Now choose what fools the AI.",
    signs: ["the AI says wolf", "the AI says wolf"],
    noise: "a little unsure",
    answer: "Wolf",
    suspects: {
      snow: "Snow",
      tree: "Tree",
      moon: "Moon",
      collar: "Collar",
      ball: "Ball",
      bowl: "Bowl",
      fence: "Fence",
      flower: "Flowers",
    },
    why: (names) =>
      `It was looking at: ${names}. Its training photos of wolves must have had the same thing in them. In a famous study, a model told wolves from huskies by the snow behind them.`,
  },
  ms: {
    subtitle:
      "AI ini asyik memanggil anjing peliharaan sebagai serigala. Cari apa yang dilihatnya.",
    intro:
      "AI belajar daripada gambar, dan kadang-kadang ia belajar perkara yang salah. Ubah gambar, tanya AI sekali lagi, dan cari butiran yang mengelirukannya.",
    length: "Tiga pusingan, kira-kira 6 minit",
    briefings: [
      {
        rule: "Ubah gambar, lihat jawapannya",
        text: "Pilih apa yang ada dalam gambar, kemudian tanya AI. Jika ia menjawab serigala, salah satu benda itu mengelirukannya.",
      },
      {
        rule: "Kurang pasti bukan terkeliru",
        text: "Kadang-kadang AI kurang pasti tanpa sebab. Hanya jawapan yang melepasi garis tengah dikira.",
      },
      {
        rule: "Hanya apabila bersama",
        text: "AI ini lebih rumit. Dua benda mengelirukannya, tetapi hanya apabila kedua-duanya ada dalam gambar. Mulakan dengan banyak, kemudian buang sebahagian.",
      },
    ],
    lost: {
      title: "AI masih salah",
      text: "Anda membuang tiga benda yang tidak bersalah. Cuba lagi dengan model baharu, dan uji sebelum membuat keputusan.",
    },
    resultsIntro: "Apa yang sebenarnya dilihat oleh setiap model.",
    end: {
      title: "AI sudah nampak anjing itu",
      verdicts: {
        1: "Anda berjaya. Lain kali, masukkan separuh daripada benda itu dalam gambar pertama.",
        2: "Pemikiran yang tajam. Hanya beberapa benda tersalah dipersalahkan.",
        3: "Cemerlang. Anda membaca model itu seperti buku yang terbuka.",
      },
    },
    stage: "Gambar dan jawapan AI",
    line: "Benda dalam gambar",
    run: "Tanya AI",
    accuse: "Ini puncanya",
    accuseHint: "Sekarang pilih apa yang mengelirukan AI.",
    signs: ["AI menjawab serigala", "AI menjawab serigala"],
    noise: "kurang pasti",
    answer: "Serigala",
    suspects: {
      snow: "Salji",
      tree: "Pokok",
      moon: "Bulan",
      collar: "Kolar",
      ball: "Bola",
      bowl: "Mangkuk",
      fence: "Pagar",
      flower: "Bunga",
    },
    why: (names) =>
      `Ia melihat: ${names}. Gambar serigala yang digunakan untuk melatihnya pasti mempunyai benda yang sama. Dalam satu kajian terkenal, sebuah model membezakan serigala dengan husky melalui salji di belakangnya.`,
  },
};
