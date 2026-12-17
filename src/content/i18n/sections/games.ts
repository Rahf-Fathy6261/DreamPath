import type { Locale } from "@/content/schemas";

type Feeling = "yes" | "some" | "no";

/** Words every simulation game shares. Each game keeps its own in its own file. */
interface GamesCopy {
  start: string;
  showMe: string;
  skip: string;
  gotIt: string;
  practice: string;
  relaxed: { label: string; hint: string };
  round: (round: number, total: number) => string;
  startRound: (round: number) => string;
  mistakes: (count: number) => string;
  progress: string;
  wait: string;
  stopped: string;
  pause: string;
  paused: string;
  resume: string;
  leave: string;
  leaveNote: string;
  won: (round: number) => string;
  failedNote: string;
  right: string;
  wrong: string;
  tapResults: string;
  next: string;
  retry: string;
  finish: string;
  stars: (stars: number) => string;
  question: string;
  feelings: Record<Feeling, string>;
  replies: Record<Feeling, string>;
  notSaved: string;
  career: string;
  otherCareers: string;
  again: string;
}

export const copy: Record<Locale, GamesCopy> = {
  en: {
    start: "Start",
    showMe: "Show me how",
    skip: "Skip the lesson",
    gotIt: "Got it",
    practice: "Practice with Dreamy",
    relaxed: {
      label: "Relaxed mode",
      hint: "Time stops while you decide. The decisions are just as hard.",
    },
    round: (round, total) => `Round ${round} of ${total}`,
    startRound: (round) => `Start round ${round}`,
    mistakes: (count) => (count === 1 ? "1 mistake" : `${count} mistakes`),
    progress: "Game progress",
    wait: "Let time pass",
    stopped: "Time has stopped. Make a move, or let time pass.",
    pause: "Pause",
    paused: "Paused",
    resume: "Continue",
    leave: "Leave",
    leaveNote: "If you leave now, you start again from round 1.",
    won: (round) => `Round ${round} complete`,
    failedNote: "This attempt counts as 2 mistakes.",
    right: "Good call",
    wrong: "Mistake",
    tapResults: "Tap one to see why.",
    next: "Next round",
    retry: "Try again",
    finish: "Finish",
    stars: (stars) => `${stars} out of 3 stars`,
    question: "Would you enjoy this kind of work?",
    feelings: { yes: "Yes, I think so", some: "Some of it", no: "Not really" },
    replies: {
      yes: "Good to know. Look at how people get into this career.",
      some: "Which part did you like? Other careers may have more of it.",
      no: "That helps too. It is one career you can cross off for now.",
    },
    notSaved: "Your answer is not saved.",
    career: "See this career",
    otherCareers: "Look at other careers",
    again: "Play again",
  },
  ms: {
    start: "Mula",
    showMe: "Tunjukkan caranya",
    skip: "Langkau tunjuk ajar",
    gotIt: "Faham",
    practice: "Latihan bersama Dreamy",
    relaxed: {
      label: "Mod santai",
      hint: "Masa berhenti semasa anda membuat keputusan. Keputusannya tetap sukar.",
    },
    round: (round, total) => `Pusingan ${round}/${total}`,
    startRound: (round) => `Mulakan pusingan ${round}`,
    mistakes: (count) => `${count} kesilapan`,
    progress: "Kemajuan permainan",
    wait: "Biar masa berjalan",
    stopped: "Masa terhenti. Buat satu tindakan, atau biar masa berjalan.",
    pause: "Jeda",
    paused: "Dijeda",
    resume: "Teruskan",
    leave: "Keluar",
    leaveNote: "Jika anda keluar sekarang, anda perlu bermula semula dari pusingan 1.",
    won: (round) => `Pusingan ${round} selesai`,
    failedNote: "Cubaan ini dikira sebagai 2 kesilapan.",
    right: "Keputusan yang baik",
    wrong: "Kesilapan",
    tapResults: "Ketik satu untuk melihat sebabnya.",
    next: "Pusingan seterusnya",
    retry: "Cuba lagi",
    finish: "Tamat",
    stars: (stars) => `${stars} daripada 3 bintang`,
    question: "Adakah anda akan suka kerja seperti ini?",
    feelings: { yes: "Ya, rasanya", some: "Sebahagiannya", no: "Tidak sangat" },
    replies: {
      yes: "Bagus. Lihat cara orang memasuki kerjaya ini.",
      some: "Bahagian mana yang anda suka? Kerjaya lain mungkin ada lebih banyak.",
      no: "Itu pun membantu. Satu kerjaya boleh diketepikan buat masa ini.",
    },
    notSaved: "Jawapan anda tidak disimpan.",
    career: "Lihat kerjaya ini",
    otherCareers: "Lihat kerjaya lain",
    again: "Main lagi",
  },
};
