import type { Locale } from "@/content/schemas";

interface NotificationText {
  label: string;
  title: (detail: string) => string;
  body: string;
  action: string;
}

interface NotificationsCopy {
  title: string;
  subtitle: string;
  all: string;
  unread: string;
  newBadge: string;
  readBadge: string;
  categories: Record<"learn" | "scenario" | "progress", string>;
  markAllRead: string;
  emptyAll: string;
  emptyUnread: string;
  kinds: Record<
    "lesson" | "quiz" | "scenario" | "quest" | "level" | "careerDone",
    NotificationText
  >;
}

export const copy: Record<Locale, NotificationsCopy> = {
  en: {
    title: "Notification Center",
    subtitle: "Alerts based on your own progress in DreamPath.",
    all: "All Alerts",
    unread: "Unread",
    newBadge: "New",
    readBadge: "Read",
    categories: {
      learn: "Lessons & Quizzes",
      scenario: "Workplace scenarios",
      progress: "Progress",
    },
    markAllRead: "Mark all as read",
    emptyAll: "No notifications right now. Come back after your next activity.",
    emptyUnread: "You have read everything.",
    kinds: {
      lesson: {
        label: "Lesson",
        title: (name) => `Next lesson: ${name}`,
        body: "Read it to earn 30 XP.",
        action: "Open lesson",
      },
      quiz: {
        label: "Quiz",
        title: (name) => `Quiz waiting: ${name}`,
        body: "Answer 5 questions to earn 20 to 60 XP.",
        action: "Start quiz",
      },
      scenario: {
        label: "Workplace scenario",
        title: (name) => `Try this scenario: ${name}`,
        body: "Make decisions in a workplace situation and see what happens.",
        action: "Start scenario",
      },
      quest: {
        label: "Daily quest",
        title: () => "Your daily quest is ready",
        body: "Complete it for 80 XP.",
        action: "Go to Home",
      },
      level: {
        label: "Level up",
        title: (level) => `You reached level ${level}`,
        body: "See how your XP and skills have grown.",
        action: "View profile",
      },
      careerDone: {
        label: "Well done",
        title: () => "You finished every activity in this career",
        body: "Explore another career to keep learning.",
        action: "Explore careers",
      },
    },
  },
  ms: {
    title: "Pemberitahuan",
    subtitle: "Makluman berdasarkan kemajuan anda sendiri dalam DreamPath.",
    all: "Semua",
    unread: "Belum dibaca",
    newBadge: "Baharu",
    readBadge: "Sudah dibaca",
    categories: {
      learn: "Pelajaran & Kuiz",
      scenario: "Senario tempat kerja",
      progress: "Kemajuan",
    },
    markAllRead: "Tanda semua sudah dibaca",
    emptyAll: "Tiada pemberitahuan buat masa ini. Datang semula selepas aktiviti seterusnya.",
    emptyUnread: "Anda sudah membaca semuanya.",
    kinds: {
      lesson: {
        label: "Pelajaran",
        title: (name) => `Pelajaran seterusnya: ${name}`,
        body: "Baca untuk mendapat 30 XP.",
        action: "Buka pelajaran",
      },
      quiz: {
        label: "Kuiz",
        title: (name) => `Kuiz menanti: ${name}`,
        body: "Jawab 5 soalan untuk mendapat 20 hingga 60 XP.",
        action: "Mula kuiz",
      },
      scenario: {
        label: "Senario tempat kerja",
        title: (name) => `Cuba senario ini: ${name}`,
        body: "Buat keputusan dalam situasi tempat kerja dan lihat apa yang berlaku.",
        action: "Mula senario",
      },
      quest: {
        label: "Misi harian",
        title: () => "Misi harian anda sudah sedia",
        body: "Selesaikannya untuk 80 XP.",
        action: "Ke Laman Utama",
      },
      level: {
        label: "Naik tahap",
        title: (level) => `Anda mencapai tahap ${level}`,
        body: "Lihat perkembangan XP dan kemahiran anda.",
        action: "Lihat profil",
      },
      careerDone: {
        label: "Syabas",
        title: () => "Anda sudah selesaikan semua aktiviti kerjaya ini",
        body: "Terokai kerjaya lain untuk terus belajar.",
        action: "Terokai kerjaya",
      },
    },
  },
};
