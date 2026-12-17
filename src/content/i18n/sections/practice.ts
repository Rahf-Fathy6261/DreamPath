import type { Locale } from "@/content/schemas";

interface ModeCopy {
  badge: string;
  kicker: string;
  description: string;
  count: (completed: number, total: number) => string;
  progressLabel: string;
}

/** Practice hub and player copy that is not already in the shared UI dictionary. */
interface PracticeCopy {
  loading: { hub: string; study: string; quiz: string; scenario: string };
  hub: {
    eyebrow: string;
    title: string;
    subtitle: (career: string) => string;
    levelTitle: (level: number) => string;
    totalXp: string;
    xpToLevel: (xp: number, level: number) => string;
    levelProgressLabel: string;
    completed: string;
    study: ModeCopy;
    quiz: ModeCopy;
    scenario: ModeCopy;
  };
  picker: { study: string; quiz: string; scenario: string };
  minutes: (count: number) => string;
  quizProgressLabel: string;
}

export const copy: Record<Locale, PracticeCopy> = {
  en: {
    loading: {
      hub: "Loading practice modes...",
      study: "Loading study lesson...",
      quiz: "Loading quiz...",
      scenario: "Loading simulation...",
    },
    hub: {
      eyebrow: "Interactive Learning Hubs · Nebula Tier",
      title: "Practice Modes & Skill Labs",
      subtitle: (career) =>
        `Learn the basics, test yourself with 5-question quizzes, or try workplace simulations for ${career}.`,
      levelTitle: (level) => `Level ${level}`,
      totalXp: "Total XP",
      xpToLevel: (xp, level) => `${xp} XP to Level ${level}`,
      levelProgressLabel: "XP progress to next level",
      completed: "Completed",
      study: {
        badge: "+30 XP / lesson",
        kicker: "Theory & Context",
        description: "Read short lessons, explore key terms, and listen with read-aloud.",
        count: (completed, total) => `${completed} / ${total} lessons`,
        progressLabel: "Study lessons completed",
      },
      quiz: {
        badge: "+20–60 XP · 5 questions",
        kicker: "Knowledge Checkpoint",
        description: "5-question checkpoints with instant feedback and star ratings.",
        count: (completed, total) => `${completed} / ${total} quizzes`,
        progressLabel: "Quizzes completed",
      },
      scenario: {
        badge: "Workplace · up to 120 XP",
        kicker: "Branching Story",
        description: "Handle situations from a real working day and see where your choices lead.",
        count: (completed, total) => `${completed} / ${total} scenarios`,
        progressLabel: "Scenarios completed",
      },
    },
    picker: { study: "Choose a lesson", quiz: "Choose a quiz", scenario: "Choose a scenario" },
    minutes: (count) => `${count} min`,
    quizProgressLabel: "Quiz progress",
  },
  ms: {
    loading: {
      hub: "Memuatkan mod latihan...",
      study: "Memuatkan nota pelajaran...",
      quiz: "Memuatkan kuiz...",
      scenario: "Memuatkan simulasi...",
    },
    hub: {
      eyebrow: "Hab Pembelajaran Interaktif · Tahap Nebula",
      title: "Mod Latihan & Makmal Kemahiran",
      subtitle: (career) =>
        `Pelajari asasnya, uji diri dengan kuiz 5 soalan, atau cuba simulasi tempat kerja untuk ${career}.`,
      levelTitle: (level) => `Tahap ${level}`,
      totalXp: "Jumlah XP",
      xpToLevel: (xp, level) => `${xp} XP lagi ke Tahap ${level}`,
      levelProgressLabel: "Kemajuan XP ke tahap seterusnya",
      completed: "Selesai",
      study: {
        badge: "+30 XP / pelajaran",
        kicker: "Teori & Konteks",
        description: "Baca pelajaran ringkas, fahami istilah penting, dan dengar bacaan kuat.",
        count: (completed, total) => `${completed} / ${total} pelajaran`,
        progressLabel: "Pelajaran yang selesai",
      },
      quiz: {
        badge: "+20–60 XP · 5 soalan",
        kicker: "Uji Pengetahuan",
        description: "Kuiz 5 soalan dengan maklum balas segera dan penilaian bintang.",
        count: (completed, total) => `${completed} / ${total} kuiz`,
        progressLabel: "Kuiz yang selesai",
      },
      scenario: {
        badge: "Tempat kerja · hingga 120 XP",
        kicker: "Cerita Bercabang",
        description: "Hadapi situasi sebenar hari bekerja dan lihat ke mana pilihan anda membawa.",
        count: (completed, total) => `${completed} / ${total} senario`,
        progressLabel: "Senario yang selesai",
      },
    },
    picker: { study: "Pilih pelajaran", quiz: "Pilih kuiz", scenario: "Pilih senario" },
    minutes: (count) => `${count} minit`,
    quizProgressLabel: "Kemajuan kuiz",
  },
};
