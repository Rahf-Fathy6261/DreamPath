import type { Locale } from "@/content/schemas";
import type { DreamyPromptKind } from "@/features/dreamy/replies";

/** Ask Dreamy chat screens and cards. Dreamy's written answers live in features/dreamy/replies. */
interface DreamyCopy {
  askDreamy: string;
  greeting: (nickname: string) => string;
  introTip: (nickname: string) => string;
  tips: string[];
  mascotHint: string;
  hide: { button: string; ask: string; yes: string; no: string };
  mascotAlt: string;
  placeholder: string;
  inputLabel: string;
  status: string;
  disclaimer: string;
  newChat: string;
  close: string;
  backHome: string;
  send: string;
  thinking: (activity: string) => string;
  chips: Record<DreamyPromptKind, string>;
  matches: {
    header: string;
    badge: string;
    skillsLabel: (developed: number, total: number) => string;
    seeRoute: string;
    activeTrack: string;
  };
  route: {
    title: (career: string) => string;
    subjects: string;
    degrees: string;
    preUOptions: string;
    publicUni: string;
    privateUni: string;
    spmTitle: string;
    pathwayTitle: string;
    step1: string;
    step2: string;
    duration: string;
  };
  salary: {
    title: (career: string) => string;
    badge: string;
    perMonth: string;
    demand: string;
    entry: string;
    entryYears: string;
    mid: string;
    midYears: string;
    senior: string;
    seniorYears: string;
    compare: string;
    source: string;
  };
}

export const copy: Record<Locale, DreamyCopy> = {
  en: {
    askDreamy: "Ask Dreamy",
    greeting: (nickname) =>
      `Hi ${nickname}! I'm Dreamy. I can match careers to your skills, show you the routes from SPM to university, and tell you what a job pays when you start. What would you like to explore first?`,
    introTip: (nickname) => `Hi ${nickname}! I'm Dreamy.`,
    tips: [
      "Want your top 3 matches?",
      "Ask me what a job pays.",
      "I can map your route from SPM.",
      "You can drag me anywhere.",
    ],
    mascotHint: "Drag Dreamy, or tap to chat",
    hide: {
      button: "Hide Dreamy",
      ask: "Want me to hide? I'll wait in Settings if you miss me.",
      yes: "Yes, hide",
      no: "No, stay",
    },
    mascotAlt: "Dreamy mascot",
    placeholder: "Ask Dreamy a question...",
    inputLabel: "Your question for Dreamy",
    status: "Career guide • online",
    disclaimer: "Dreamy can make mistakes. Check with your teacher or counsellor.",
    newChat: "New chat",
    close: "Close Dreamy",
    backHome: "Back to Dashboard",
    send: "Send message",
    thinking: (activity) => `Dreamy is ${activity}`,
    chips: {
      matches: "Career matches",
      route: "Course pathway",
      salary: "Starting salary",
      demand: "Job demand",
      skills: "Top skills",
    },
    matches: {
      header: "Your top 3 career matches",
      badge: "Based on your Practice skills",
      skillsLabel: (developed, total) => `${developed} of ${total} skills developed`,
      seeRoute: "See pathway",
      activeTrack: "Active Track",
    },
    route: {
      title: (career) => `Pathway: ${career}`,
      subjects: "Key SPM subjects",
      degrees: "Degree options",
      preUOptions: "Pre-U options",
      publicUni: "Public University",
      privateUni: "Private University",
      spmTitle: "From SPM, you'll usually need:",
      pathwayTitle: "Study pathway",
      step1: "Step 1: Pre-U / Foundation",
      step2: "Step 2: University degree",
      duration: "Duration:",
    },
    salary: {
      title: (career) => `Starting salary: ${career}`,
      badge: "Fresh graduate",
      perMonth: "per month, estimated base pay",
      demand: "Job market",
      entry: "Entry level",
      entryYears: "0–2 years",
      mid: "Mid level",
      midYears: "3–5 years",
      senior: "Senior level",
      seniorYears: "6+ years",
      compare: "Compare with another track:",
      source: "Source:",
    },
  },
  ms: {
    askDreamy: "Tanya Dreamy",
    greeting: (nickname) =>
      `Hai ${nickname}! Saya Dreamy. Saya boleh padankan kerjaya dengan kemahiran anda, tunjukkan laluan dari SPM ke universiti, dan beritahu anggaran gaji permulaan. Apa yang anda ingin terokai dahulu?`,
    introTip: (nickname) => `Hai ${nickname}! Saya Dreamy.`,
    tips: [
      "Ingin tahu 3 padanan anda?",
      "Tanya anggaran gaji kerjaya.",
      "Saya boleh petakan laluan SPM.",
      "Anda boleh seret saya ke mana-mana.",
    ],
    mascotHint: "Seret Dreamy, atau ketik untuk berbual",
    hide: {
      button: "Sembunyikan Dreamy",
      ask: "Nak saya sembunyi? Saya tunggu di Tetapan kalau rindu.",
      yes: "Ya, sembunyi",
      no: "Tak, kekal",
    },
    mascotAlt: "Maskot Dreamy",
    placeholder: "Tanya Dreamy sebarang soalan...",
    inputLabel: "Soalan anda untuk Dreamy",
    status: "Pembimbing kerjaya • dalam talian",
    disclaimer: "Dreamy boleh tersilap. Sahkan dengan guru atau kaunselor anda.",
    newChat: "Perbualan baharu",
    close: "Tutup Dreamy",
    backHome: "Kembali ke Papan Pemuka",
    send: "Hantar mesej",
    thinking: (activity) => `Dreamy sedang ${activity}`,
    chips: {
      matches: "Padanan kerjaya",
      route: "Laluan kursus",
      salary: "Gaji permulaan",
      demand: "Permintaan kerja",
      skills: "Kemahiran utama",
    },
    matches: {
      header: "3 padanan kerjaya terbaik anda",
      badge: "Berdasarkan kemahiran Latihan anda",
      skillsLabel: (developed, total) => `${developed} daripada ${total} kemahiran dibina`,
      seeRoute: "Lihat laluan",
      activeTrack: "Laluan Aktif",
    },
    route: {
      title: (career) => `Laluan: ${career}`,
      subjects: "Subjek SPM utama",
      degrees: "Pilihan ijazah",
      preUOptions: "Pilihan Pra-U",
      publicUni: "Universiti Awam",
      privateUni: "Universiti Swasta",
      spmTitle: "Kelayakan lazim lepasan SPM:",
      pathwayTitle: "Laluan pengajian",
      step1: "Langkah 1: Pra-U / Asasi / Diploma",
      step2: "Langkah 2: Ijazah Sarjana Muda",
      duration: "Tempoh:",
    },
    salary: {
      title: (career) => `Gaji permulaan: ${career}`,
      badge: "Graduan baharu",
      perMonth: "sebulan, anggaran gaji asas",
      demand: "Pasaran kerja",
      entry: "Peringkat permulaan",
      entryYears: "0–2 tahun",
      mid: "Peringkat pertengahan",
      midYears: "3–5 tahun",
      senior: "Peringkat kanan",
      seniorYears: "6+ tahun",
      compare: "Bandingkan dengan laluan lain:",
      source: "Sumber:",
    },
  },
};
