import type { Locale } from "@/content/schemas";

interface SettingsCopy {
  title: string;
  subtitle: string;
  stageTitle: string;
  tier: string;
  ages: string;
  accessibilityTitle: string;
  language: string;
  languageHint: string;
  readAloud: string;
  readAloudHint: string;
  soundEffects: string;
  soundEffectsHint: string;
  reduceMotion: string;
  reduceMotionHint: string;
  hideDreamy: string;
  hideDreamyHint: string;
  replayGuide: string;
  replayGuideHint: string;
  replayGuideButton: string;
  dreamyHiddenTitle: string;
  dreamyHiddenHint: string;
  openSettings: string;
  theme: string;
  themeHint: string;
  themes: Record<"light" | "dark" | "system", string>;
  accountTitle: string;
  identity: string;
  identityHint: string;
  cloudSynced: string;
  localMode: string;
  view: string;
  hide: string;
  nickname: string;
  educationLevel: string;
  signOut: string;
  signingOut: string;
  signOutCloudHint: string;
  signOutLocalHint: string;
  deleteAccount: string;
  deleteLocal: string;
  deleteModal: {
    cloudWarning: string;
    localWarning: string;
    passwordLabel: string;
    passwordPlaceholder: string;
    cancel: string;
    confirmCloud: string;
    confirmLocal: string;
    deleting: string;
    errors: {
      missingPassword: string;
      badRequest: string;
      unauthorized: string;
      unavailable: string;
      sharedAccount: string;
      failed: string;
      network: string;
    };
  };
}

export const copy: Record<Locale, SettingsCopy> = {
  en: {
    title: "Settings",
    subtitle: "Manage your language, accessibility choices and student account.",
    stageTitle: "Your Learning Stage",
    tier: "Nebula Tier",
    ages: "Ages 13–17",
    accessibilityTitle: "Language & Accessibility",
    language: "App language",
    languageHint: "Use the app and lessons in English or Bahasa Malaysia",
    readAloud: "Read questions aloud",
    readAloudHint: "Voice reading for lessons, quiz questions and scenarios",
    soundEffects: "Sound effects",
    soundEffectsHint: "Sounds when you finish activities and reach milestones",
    reduceMotion: "Reduce motion",
    reduceMotionHint: "Fewer animations and moving effects",
    hideDreamy: "Hide Dreamy",
    hideDreamyHint: "Hides the AI chatbot and the mascot",
    replayGuide: "Dreamy's guide",
    replayGuideHint: "Take the tour of DreamPath again",
    replayGuideButton: "Replay",
    dreamyHiddenTitle: "Dreamy is hidden",
    dreamyHiddenHint: "Turn off Hide Dreamy in Settings to chat with Dreamy again.",
    openSettings: "Open Settings",
    theme: "Theme",
    themeHint: "Light, or a soft pastel purple for the evening",
    themes: { light: "Light", dark: "Dark", system: "Match device" },
    accountTitle: "Account & Security",
    identity: "Student profile",
    identityHint: "We keep very little about you to protect your privacy",
    cloudSynced: "Saved online",
    localMode: "This device only",
    view: "View",
    hide: "Hide",
    nickname: "Nickname",
    educationLevel: "Form level",
    signOut: "Sign Out",
    signingOut: "Signing out...",
    signOutCloudHint:
      "Your progress stays saved in your account. It is removed from this device when you sign out.",
    signOutLocalHint: "Your progress stays on this device.",
    deleteAccount: "Delete My Account",
    deleteLocal: "Delete My Data",
    deleteModal: {
      cloudWarning:
        "This permanently deletes your DreamPath account, XP, skills and saved progress. You cannot undo this.",
      localWarning:
        "This clears your nickname, XP, skills, saved progress and settings from this device. You cannot undo this.",
      passwordLabel: "Type your password again to confirm",
      passwordPlaceholder: "Your current password",
      cancel: "Cancel",
      confirmCloud: "Delete Permanently",
      confirmLocal: "Clear This Device",
      deleting: "Deleting...",
      errors: {
        missingPassword: "Enter your password to confirm.",
        badRequest: "We could not read your password. Please enter it again.",
        unauthorized: "Wrong password, or you have been signed out. Try again or sign in again.",
        unavailable: "Account deletion is not available right now. Please tell your teacher.",
        sharedAccount: "The demo account is shared by everyone, so it cannot be deleted.",
        failed: "We could not delete your account. Please try again.",
        network: "Network problem. Check your internet connection and try again.",
      },
    },
  },
  ms: {
    title: "Tetapan",
    subtitle: "Urus bahasa, pilihan kebolehcapaian dan akaun pelajar anda.",
    stageTitle: "Peringkat Pembelajaran Anda",
    tier: "Tahap Nebula",
    ages: "Umur 13–17",
    accessibilityTitle: "Bahasa & Kebolehcapaian",
    language: "Bahasa aplikasi",
    languageHint: "Guna aplikasi dan pelajaran dalam Bahasa Inggeris atau Bahasa Malaysia",
    readAloud: "Baca soalan dengan kuat",
    readAloudHint: "Bacaan suara untuk pelajaran, soalan kuiz dan senario",
    soundEffects: "Kesan bunyi",
    soundEffectsHint: "Bunyi apabila anda menamatkan aktiviti dan mencapai sasaran",
    reduceMotion: "Kurangkan animasi",
    reduceMotionHint: "Kurangkan animasi dan kesan bergerak",
    hideDreamy: "Sembunyikan Dreamy",
    hideDreamyHint: "Menyembunyikan chatbot AI dan maskot",
    replayGuide: "Panduan Dreamy",
    replayGuideHint: "Ikuti lawatan DreamPath sekali lagi",
    replayGuideButton: "Main semula",
    dreamyHiddenTitle: "Dreamy disembunyikan",
    dreamyHiddenHint: "Matikan Sembunyikan Dreamy di Tetapan untuk berbual dengan Dreamy semula.",
    openSettings: "Buka Tetapan",
    theme: "Tema",
    themeHint: "Tema cerah, atau ungu pastel yang lembut untuk waktu malam",
    themes: { light: "Cerah", dark: "Gelap", system: "Ikut peranti" },
    accountTitle: "Akaun & Keselamatan",
    identity: "Profil pelajar",
    identityHint: "Kami menyimpan sangat sedikit maklumat untuk melindungi privasi anda",
    cloudSynced: "Disimpan dalam talian",
    localMode: "Peranti ini sahaja",
    view: "Lihat",
    hide: "Sembunyi",
    nickname: "Nama panggilan",
    educationLevel: "Tingkatan",
    signOut: "Log Keluar",
    signingOut: "Sedang log keluar...",
    signOutCloudHint:
      "Kemajuan anda kekal disimpan dalam akaun anda. Ia dipadam daripada peranti ini apabila anda log keluar.",
    signOutLocalHint: "Kemajuan anda kekal pada peranti ini.",
    deleteAccount: "Padam Akaun Saya",
    deleteLocal: "Padam Data Saya",
    deleteModal: {
      cloudWarning:
        "Tindakan ini memadam akaun DreamPath, XP, kemahiran dan kemajuan anda secara kekal. Ia tidak boleh dibatalkan.",
      localWarning:
        "Tindakan ini mengosongkan nama panggilan, XP, kemahiran, kemajuan dan tetapan anda daripada peranti ini. Ia tidak boleh dibatalkan.",
      passwordLabel: "Taip semula kata laluan anda untuk mengesahkan",
      passwordPlaceholder: "Kata laluan semasa anda",
      cancel: "Batal",
      confirmCloud: "Padam Selamanya",
      confirmLocal: "Kosongkan Peranti Ini",
      deleting: "Sedang memadam...",
      errors: {
        missingPassword: "Masukkan kata laluan anda untuk mengesahkan.",
        badRequest: "Kami tidak dapat membaca kata laluan anda. Sila masukkannya semula.",
        unauthorized:
          "Kata laluan salah, atau anda telah dilog keluar. Cuba lagi atau log masuk semula.",
        unavailable: "Pemadaman akaun tidak tersedia buat masa ini. Sila beritahu guru anda.",
        sharedAccount: "Akaun demo dikongsi oleh semua orang, jadi ia tidak boleh dipadam.",
        failed: "Kami tidak dapat memadam akaun anda. Sila cuba lagi.",
        network: "Masalah rangkaian. Semak sambungan internet anda dan cuba lagi.",
      },
    },
  },
};
