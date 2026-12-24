import type { Locale } from "@/content/schemas";

interface ProfileCopy {
  targetCareer: (career: string) => string;
  retakeQuiz: string;
  switchCareer: string;
  settings: string;
  totalXp: string;
  xpProgressLabel: string;
  xpToNextLevel: (xp: number, level: number) => string;
  simulatedSalary: string;
  activitiesDone: string;
  activitiesHint: string;
  academicTitle: string;
  academicHint: string;
  optInTitle: string;
  optInHint: string;
  optInLabel: string;
  skillsTitle: string;
  skillsHint: string;
  competencyLabel: (skill: string) => string;
}

export const copy: Record<Locale, ProfileCopy> = {
  en: {
    targetCareer: (career) => `Target career: ${career}`,
    retakeQuiz: "Retake Personality Quiz",
    switchCareer: "Switch Career",
    settings: "Settings",
    totalXp: "Total XP",
    xpProgressLabel: "XP to next level",
    xpToNextLevel: (xp, level) => `${xp} XP to Level ${level}`,
    simulatedSalary: "Virtual salary",
    activitiesDone: "Activities done",
    activitiesHint: "Lessons, quizzes and scenarios",
    academicTitle: "Academic Focus",
    academicHint:
      "We only save your form level and favourite subjects. We never save quiz answers or school names.",
    optInTitle: "Join the Public Leaderboard",
    optInHint:
      "Others see only your nickname, avatar letter, career, XP and virtual salary. It is private unless you turn this on.",
    optInLabel: "Show me on the public leaderboard",
    skillsTitle: "Skills You Are Building",
    skillsHint: "Updated automatically from your lessons, quizzes and scenarios.",
    competencyLabel: (skill) => `${skill} level`,
  },
  ms: {
    targetCareer: (career) => `Kerjaya sasaran: ${career}`,
    retakeQuiz: "Ambil Semula Kuiz Personaliti",
    switchCareer: "Tukar Kerjaya",
    settings: "Tetapan",
    totalXp: "Jumlah XP",
    xpProgressLabel: "XP ke tahap seterusnya",
    xpToNextLevel: (xp, level) => `${xp} XP lagi ke Tahap ${level}`,
    simulatedSalary: "Gaji maya",
    activitiesDone: "Aktiviti selesai",
    activitiesHint: "Pelajaran, kuiz dan senario",
    academicTitle: "Fokus Akademik",
    academicHint:
      "Kami hanya menyimpan tingkatan dan subjek kegemaran anda. Jawapan kuiz dan nama sekolah tidak disimpan.",
    optInTitle: "Sertai Papan Pendahulu Awam",
    optInHint:
      "Orang lain hanya melihat nama panggilan, huruf avatar, kerjaya, XP dan gaji maya anda. Ia peribadi melainkan anda menghidupkannya.",
    optInLabel: "Paparkan saya di papan pendahulu awam",
    skillsTitle: "Kemahiran yang Anda Bina",
    skillsHint: "Dikemas kini secara automatik daripada pelajaran, kuiz dan senario anda.",
    competencyLabel: (skill) => `Tahap ${skill}`,
  },
};
