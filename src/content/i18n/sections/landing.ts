import type { Locale } from "@/content/schemas";

interface Feature {
  badge: string;
  title: string;
  body: string;
  footer: string;
}

interface LandingCopy {
  signIn: string;
  getStarted: string;
  tierBadge: string;
  heroTitle: string;
  heroBody: string;
  start: string;
  demo: string;
  demoLoading: string;
  featuresTitle: string;
  featuresSubtitle: string;
  match: Feature;
  practice: Feature;
  dreamy: Feature;
  careersTitle: (count: number) => string;
  careersSubtitle: string;
  startExploring: string;
  privacyTitle: string;
  privacyBody: string;
  register: string;
}

export const copy: Record<Locale, LandingCopy> = {
  en: {
    signIn: "Sign In",
    getStarted: "Get Started",
    tierBadge: "Nebula Tier · Form 1–5 (Ages 13–17)",
    heroTitle: "DreamPath",
    heroBody:
      "An encouraging, gamified career exploration journey tailored for Malaysian secondary students. Play realistic workplace scenarios, test your skills, and plan your SPM subject pathways.",
    start: "Start Your Career Adventure",
    demo: "Try Demo Student",
    demoLoading: "Loading Demo...",
    featuresTitle: "Everything You Need to Explore Your Future",
    featuresSubtitle:
      "Tailored specifically for Malaysian secondary students choosing subjects and planning what comes after SPM.",
    match: {
      badge: "10 Careers",
      title: "8-Question Personality Match",
      body: "Find your top 3 matches across 10 Malaysian career tracks, from software and cybersecurity to nursing, green energy and logistics, based on your favourite subjects and work style.",
      footer: "Based on Your Strengths",
    },
    practice: {
      badge: "Interactive & Gamified",
      title: "Lessons, 5-question quizzes and workplace scenarios",
      body: "Master concepts with bite-sized lessons, test your understanding through 5-question quizzes with instant feedback, and solve branching workplace dilemmas to earn XP and level up.",
      footer: "Bite-Sized & Rewarding",
    },
    dreamy: {
      badge: "SPM & Local Uni Routes",
      title: "Ask Dreamy Guidance",
      body: "Get instant guidance on key SPM subjects, Pre-U routes, Malaysian universities, and estimated starting salaries in Ringgit (RM).",
      footer: "Realistic & Localized",
    },
    careersTitle: (count) => `${count} Featured Malaysian Career Tracks`,
    careersSubtitle:
      "Each track includes realistic scenarios, quizzes, and Malaysian university pathways.",
    startExploring: "Start Exploring",
    privacyTitle: "Built with Student Privacy in Mind",
    privacyBody:
      "DreamPath is made for Malaysian students aged 13–17 (Form 1–5). An account needs your parent or guardian's permission and saves only a nickname, email, learning choices and progress. There are no third-party ads, and you can delete your account at any time in Settings.",
    register: "Register",
  },
  ms: {
    signIn: "Log Masuk",
    getStarted: "Mula Sekarang",
    tierBadge: "Tahap Nebula · Tingkatan 1–5 (Umur 13–17)",
    heroTitle: "DreamPath",
    heroBody:
      "Perjalanan penerokaan kerjaya interaktif yang direka khas untuk pelajar sekolah menengah di Malaysia. Main senario tempat kerja realistik, uji kemahiran anda, dan rancang laluan subjek SPM dengan yakin.",
    start: "Mulakan Pengembaraan Kerjaya",
    demo: "Cuba Sebagai Pelajar Demo",
    demoLoading: "Memuatkan Demo...",
    featuresTitle: "Segala Yang Anda Perlukan Untuk Meneroka Masa Depan",
    featuresSubtitle:
      "Direka khusus untuk pelajar Tingkatan 1–5 memilih subjek dan merancang masa depan selepas SPM.",
    match: {
      badge: "10 Kerjaya",
      title: "Padanan Personaliti 8 Soalan",
      body: "Temui 3 padanan terbaik anda daripada 10 kerjaya di Malaysia, daripada perisian dan keselamatan siber hingga kejururawatan, tenaga hijau dan logistik, berdasarkan subjek kegemaran dan gaya kerja anda.",
      footer: "Berdasarkan Minat Anda",
    },
    practice: {
      badge: "Interaktif & Gamifikasi",
      title: "Pelajaran, kuiz 5 soalan dan senario tempat kerja",
      body: "Kuasai konsep asas dengan pelajaran ringkas, uji ingatan dengan kuiz 5 soalan berserta maklum balas serta-merta, dan selesaikan dilema tempat kerja bercabang untuk kumpul XP.",
      footer: "Ringkas & Menyeronokkan",
    },
    dreamy: {
      badge: "Panduan SPM & IPTA/IPTS",
      title: "Bimbingan Kerjaya Ask Dreamy",
      body: "Dapatkan panduan segera tentang subjek utama SPM, laluan pra-universiti, universiti di Malaysia, dan anggaran gaji permulaan dalam Ringgit (RM).",
      footer: "Relevan & Kontekstual",
    },
    careersTitle: (count) => `${count} Bidang Kerjaya Malaysia`,
    careersSubtitle:
      "Setiap kerjaya dilengkapi senario tempat kerja, kuiz dan laluan universiti tempatan.",
    startExploring: "Mula Meneroka",
    privacyTitle: "Dibina dengan Mengutamakan Privasi Pelajar",
    privacyBody:
      "DreamPath dibuat untuk pelajar Malaysia berumur 13–17 tahun (Tingkatan 1–5). Akaun memerlukan kebenaran ibu bapa atau penjaga dan hanya menyimpan nama panggilan, e-mel, pilihan pembelajaran dan kemajuan. Tiada iklan pihak ketiga, dan anda boleh memadam akaun pada bila-bila masa di Tetapan.",
    register: "Daftar",
  },
};
