import type { Locale } from "@/content/schemas";

type Kind = "study" | "quiz" | "scenario";

/** Home screen copy that is not already in the shared UI dictionary. */
interface DashboardCopy {
  loading: string;
  levelProgressLabel: string;
  xpToLevel: (xp: number, level: number) => string;
  activitiesCount: (completed: number, total: number) => string;
  activitiesCaption: string;
  quest: {
    title: string;
    description: (career: string) => string;
    progressLabel: string;
    progress: (done: number) => string;
    locked: string;
    ready: string;
    claim: (xp: number) => string;
    claimed: (xp: number) => string;
  };
  roadmap: {
    completedLabel: string;
    progressLabel: string;
    spmSubjects: string;
    universities: string;
  };
  skills: {
    subtitle: (career: string) => string;
    competencyLabel: (skill: string) => string;
  };
  recommended: {
    subtitle: (career: string) => string;
    allDone: string;
    again: string;
    kinds: Record<Kind, { badge: string; cta: string }>;
  };
}

export const copy: Record<Locale, DashboardCopy> = {
  en: {
    loading: "Loading your dashboard...",
    levelProgressLabel: "XP progress to next level",
    xpToLevel: (xp, level) => `${xp} XP to Lv. ${level}`,
    activitiesCount: (completed, total) => `${completed} / ${total} activities`,
    activitiesCaption: "Completed in your career track",
    quest: {
      title: "Take one real step",
      description: (career) =>
        `Finish any lesson, quiz, or workplace scenario in ${career}, then claim your reward.`,
      progressLabel: "Quest progress",
      progress: (done) => `${done} / 1 activity`,
      locked: "In progress",
      ready: "Ready to claim",
      claim: (xp) => `Claim +${xp} XP`,
      claimed: (xp) => `Mission Completed (+${xp} XP)`,
    },
    roadmap: {
      completedLabel: "Completed activities",
      progressLabel: "Career activities completed",
      spmSubjects: "Key SPM Subjects",
      universities: "Malaysian Universities",
    },
    skills: {
      subtitle: (career) => `Core skills for ${career}, built through your practice activities.`,
      competencyLabel: (skill) => `${skill} competency`,
    },
    recommended: {
      subtitle: (career) => `Your next activities for ${career}.`,
      allDone: "All completed. Practise again any time.",
      again: "Practise again",
      kinds: {
        study: { badge: "Read · +30 XP", cta: "Read a lesson" },
        quiz: { badge: "Quiz · +20–60 XP", cta: "Take the quiz" },
        scenario: { badge: "Workplace scenario · up to 120 XP", cta: "Start scenario" },
      },
    },
  },
  ms: {
    loading: "Memuatkan papan pemuka anda...",
    levelProgressLabel: "Kemajuan XP ke tahap seterusnya",
    xpToLevel: (xp, level) => `${xp} XP lagi ke Thp. ${level}`,
    activitiesCount: (completed, total) => `${completed} / ${total} aktiviti`,
    activitiesCaption: "Selesai dalam laluan kerjaya anda",
    quest: {
      title: "Ambil satu langkah sebenar",
      description: (career) =>
        `Selesaikan mana-mana pelajaran, kuiz, atau senario tempat kerja dalam ${career}, kemudian tuntut ganjaran anda.`,
      progressLabel: "Kemajuan misi",
      progress: (done) => `${done} / 1 aktiviti`,
      locked: "Belum selesai",
      ready: "Sedia dituntut",
      claim: (xp) => `Tuntut +${xp} XP`,
      claimed: (xp) => `Misi Selesai (+${xp} XP)`,
    },
    roadmap: {
      completedLabel: "Aktiviti selesai",
      progressLabel: "Aktiviti kerjaya yang selesai",
      spmSubjects: "Subjek SPM Utama",
      universities: "Universiti di Malaysia",
    },
    skills: {
      subtitle: (career) =>
        `Kemahiran teras untuk ${career}, dibina melalui aktiviti latihan anda.`,
      competencyLabel: (skill) => `Tahap kemahiran ${skill}`,
    },
    recommended: {
      subtitle: (career) => `Aktiviti anda yang seterusnya untuk ${career}.`,
      allDone: "Semua sudah selesai. Berlatih semula bila-bila masa.",
      again: "Latih semula",
      kinds: {
        study: { badge: "Baca · +30 XP", cta: "Baca pelajaran" },
        quiz: { badge: "Kuiz · +20–60 XP", cta: "Jawab kuiz" },
        scenario: { badge: "Senario tempat kerja · hingga 120 XP", cta: "Mula senario" },
      },
    },
  },
};
