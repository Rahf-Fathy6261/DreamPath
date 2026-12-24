import type { Locale } from "@/content/schemas";
import type { GuideStepId } from "@/features/guide/steps";

interface GuideCopy {
  label: string;
  parts: [string, string, string];
  steps: Record<GuideStepId, string>;
  readAsk: string;
  readYes: string;
  readNo: string;
  voiceNote: string;
  start: string;
  next: string;
  back: string;
  done: string;
  skip: string;
  later: string;
  progress: (index: number, total: number) => string;
}

export const copy: Record<Locale, GuideCopy> = {
  en: {
    label: "Dreamy's guide",
    parts: ["Get started", "Practise", "Make it yours"],
    steps: {
      welcome:
        "Hi, I'm Dreamy! Let me show you around DreamPath. Three quick parts, about a minute.",
      career:
        "This is your career track. Your personality quiz picked it. Not feeling it? Try other careers any time.",
      explore:
        "All 10 careers live here. Tap one to see what it pays and which SPM subjects you need.",
      practice:
        "This is where you level up. Read a lesson, take the quiz, then try a workplace scenario.",
      leaderboard: "Want to see where you stand? No pressure. Okay, a little pressure.",
      profile: "Your skills grow every time you practise. Watch these bars fill up.",
      settings:
        "Read aloud, dark mode, less motion: it's all here. And if you don't want me on the page? Hide me! I won't take it personally. Much.",
      finish: "You're all set! Stuck anywhere? Just tap me and ask.",
    },
    readAsk: "Want me to read things out loud?",
    readYes: "Yes, read to me",
    readNo: "No, I'll read",
    voiceNote: "My voice is computer-generated.",
    start: "Let's go",
    next: "Next",
    back: "Back",
    done: "Start exploring",
    skip: "Skip guide",
    later: "Finish later",
    progress: (index, total) => `${index} of ${total}`,
  },
  ms: {
    label: "Panduan Dreamy",
    parts: ["Mula", "Berlatih", "Milik anda"],
    steps: {
      welcome:
        "Hai, saya Dreamy! Jom saya tunjukkan DreamPath. Tiga bahagian ringkas, kira-kira seminit.",
      career:
        "Ini laluan kerjaya anda. Kuiz personaliti yang pilih. Tak berkenan? Cuba kerjaya lain bila-bila masa.",
      explore:
        "Kesemua 10 kerjaya ada di sini. Ketik satu untuk lihat gajinya dan subjek SPM yang diperlukan.",
      practice:
        "Di sinilah anda naik tahap. Baca pelajaran, jawab kuiz, kemudian cuba senario tempat kerja.",
      leaderboard: "Nak tahu kedudukan anda? Tiada tekanan. Okey, sikit tekanan.",
      profile: "Kemahiran anda bertambah setiap kali berlatih. Tengok bar ini penuh.",
      settings:
        "Bacaan kuat, mod gelap, kurang gerakan: semua ada di sini. Kalau tak nak saya di skrin? Sembunyikan saya! Saya tak kecil hati. Sikit je.",
      finish: "Semua dah siap! Tersekat di mana-mana? Ketik saya dan tanya.",
    },
    readAsk: "Nak saya bacakan dengan kuat?",
    readYes: "Ya, bacakan",
    readNo: "Tak, saya baca sendiri",
    voiceNote: "Suara saya dijana komputer.",
    start: "Jom",
    next: "Seterusnya",
    back: "Kembali",
    done: "Mula meneroka",
    skip: "Langkau panduan",
    later: "Sambung nanti",
    progress: (index, total) => `${index} daripada ${total}`,
  },
};
