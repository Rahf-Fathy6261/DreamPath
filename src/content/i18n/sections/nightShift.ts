import type { Locale } from "@/content/schemas";
import type { EventKind, Outcome } from "@/features/practice/night-shift/engine";

type Feeling = "yes" | "some" | "no";

interface NightShiftCopy {
  subtitle: string;
  intro: string;
  length: string;
  start: string;
  relaxed: { label: string; hint: string };
  round: (round: number, total: number) => string;
  startRound: (round: number) => string;
  sister: string;
  briefings: { story: string; rule: string; ruleText: string }[];
  howTo: string[];
  controls: string;
  normal: { title: string; heart: string; oxygen: string; breathing: string; temperature: string };
  vitals: { heart: string; oxygen: string; breathing: string; temperature: string };
  waiting: string;
  waitingEmpty: string;
  beds: string;
  bed: (n: number) => string;
  bedFree: string;
  sideRoom: string;
  sideRoomFree: string;
  nurses: string;
  you: string;
  partner: string;
  nurseFree: string;
  nurseWith: (name: string) => string;
  clinic: string;
  clinicHint: string;
  station: string;
  notChecked: string;
  checking: string;
  treating: string;
  needsNurse: string;
  needsTwo: string;
  checkedAgo: (seconds: number) => string;
  slumped: string;
  leavingSoon: string;
  alarm: string;
  mistakes: (count: number) => string;
  progress: string;
  hints: { idle: string; nurse: string; patient: string; stopped: string };
  wait: string;
  pause: string;
  paused: string;
  resume: string;
  leave: string;
  leaveNote: string;
  events: Record<EventKind, (name: string) => string>;
  debrief: {
    won: (round: number) => string;
    lost: string;
    lostText: string;
    intro: string;
    outcomes: Record<Outcome, string>;
    returned: string;
    spread: string;
    next: string;
    retry: string;
    finish: string;
  };
  end: {
    title: string;
    stars: (stars: number) => string;
    verdicts: Record<1 | 2 | 3, string>;
    question: string;
    feelings: Record<Feeling, string>;
    replies: Record<Feeling, string>;
    notSaved: string;
    career: string;
    otherCareers: string;
    again: string;
  };
}

export const copy: Record<Locale, NightShiftCopy> = {
  en: {
    subtitle: "One ward, four beds, two nurses. You decide who gets help first.",
    intro:
      "It is ten at night and the emergency ward is filling up. The loudest patient is rarely the sickest one, so check before you choose.",
    length: "Three rounds, about 7 minutes",
    start: "Start the shift",
    relaxed: {
      label: "Relaxed mode",
      hint: "Time stops whenever a nurse is free, so you can think. The decisions are just as hard.",
    },
    round: (round, total) => `Round ${round} of ${total}`,
    startRound: (round) => `Start round ${round}`,
    sister: "Sister Aminah, ward sister",
    briefings: [
      {
        story:
          "Welcome to the night shift. People will tell you how they feel. The readings tell you more.",
        rule: "Check first",
        ruleText:
          "A bed used for a small problem is a bed someone sicker can't have. That counts as a mistake.",
      },
      {
        story: "We have infections coming in tonight. Keep them away from everyone else.",
        rule: "Use the side room",
        ruleText:
          "Patients who could infect others belong in the side room. In an open bed, they make the others sicker.",
      },
      {
        story: "Ambulances are on the way. You won't be able to help everyone at the same time.",
        rule: "Two nurses for an ambulance",
        ruleText:
          "Ambulance patients need a bed and both nurses together. Everyone else waits while you do it, so choose the moment.",
      },
    ],
    howTo: [
      "Put a nurse on a waiting patient to check their readings.",
      "Move sick patients to a bed, then give them a nurse.",
      "Send patients with normal readings to the morning clinic.",
    ],
    controls:
      "Drag a nurse or a patient to where they should go. You can also tap one, then tap the place.",
    normal: {
      title: "Normal readings",
      heart: "60 to 100",
      oxygen: "95 or more",
      breathing: "12 to 20",
      temperature: "36 to 37.5",
    },
    vitals: { heart: "Heart", oxygen: "Oxygen", breathing: "Breaths", temperature: "Temp" },
    waiting: "Waiting area",
    waitingEmpty: "Nobody is waiting right now.",
    beds: "Beds",
    bed: (n) => `Bed ${n}`,
    bedFree: "Free",
    sideRoom: "Side room",
    sideRoomFree: "Free, keeps infections in",
    nurses: "Nurses",
    you: "You",
    partner: "Farah",
    nurseFree: "Free",
    nurseWith: (name) => `With ${name}`,
    clinic: "Morning clinic",
    clinicHint: "For anyone who can safely wait",
    station: "Back to waiting area",
    notChecked: "Not checked yet",
    checking: "Checking",
    treating: "Treating",
    needsNurse: "Needs a nurse",
    needsTwo: "Needs both nurses",
    checkedAgo: (seconds) => (seconds < 5 ? "Checked just now" : `Checked ${seconds} s ago`),
    slumped: "Slumped over",
    leavingSoon: "About to walk out",
    alarm: "Alarm",
    mistakes: (count) => (count === 1 ? "1 mistake" : `${count} mistakes`),
    progress: "Shift progress",
    hints: {
      idle: "Pick up a nurse or a patient.",
      nurse: "Now choose a patient for this nurse.",
      patient: "Now choose a bed, a nurse or the clinic.",
      stopped: "Time has stopped. Make a move, or wait.",
    },
    wait: "Wait",
    pause: "Pause",
    paused: "Shift paused",
    resume: "Continue",
    leave: "Leave the shift",
    leaveNote: "If you leave now, this shift starts again from round 1.",
    events: {
      ambulance: () => "Ambulance arriving in 20 seconds. Get a bed ready.",
      arrived: (name) => `${name} has arrived.`,
      checked: (name) => `Readings are in for ${name}.`,
      returned: (name) => `The clinic sent ${name} back. They are worse now.`,
      spreading: (name) => `${name} is infecting the other beds. Use the side room.`,
      needsBoth: (name) => `${name} needs both nurses.`,
      treated: (name) => `${name} is stable and has moved to the ward.`,
      clinic: (name) => `${name} will go to the morning clinic. Good call.`,
      bedWasted: (name) => `${name} is fine, but didn't need a bed.`,
      left: (name) => `${name} got tired of waiting and walked out.`,
      transferred: (name) => `${name} got worse and went to intensive care.`,
    },
    debrief: {
      won: (round) => `Round ${round} complete`,
      lost: "Sister Aminah steps in",
      lostText:
        "Two patients needed intensive care, so she took over the ward. Try the round again with new patients. This attempt counts as 2 mistakes.",
      intro: "This is what your patients really had.",
      outcomes: {
        treated: "Treated in time",
        clinic: "Sent to the clinic, safely",
        bedWasted: "Safe, but used a bed for nothing",
        left: "Waited too long and walked out",
        transferred: "Went to intensive care",
      },
      returned: "The clinic sent them back first",
      spread: "Infected the open beds",
      next: "Next round",
      retry: "Try again",
      finish: "Finish the shift",
    },
    end: {
      title: "The sun is up",
      stars: (stars) => `${stars} out of 3 stars`,
      verdicts: {
        1: "You got through a hard night. Check the quiet patients sooner next time.",
        2: "Good judgement under pressure. A few calls could have gone the other way.",
        3: "Excellent. You read the patients, not the noise.",
      },
      question: "Would you enjoy this kind of work?",
      feelings: { yes: "Yes, I think so", some: "Some of it", no: "Not really" },
      replies: {
        yes: "Good to know. Nursing needs people who stay calm and notice small things. See what the path looks like.",
        some: "That's useful. Think about which part you liked: solving the puzzle, or looking after people. Both lead somewhere.",
        no: "That is just as useful. Finding out what doesn't suit you is how you get closer to what does.",
      },
      notSaved: "Your answer is only for you. We don't save it.",
      career: "Read about nursing",
      otherCareers: "Explore other careers",
      again: "Play again",
    },
  },
  ms: {
    subtitle: "Satu wad, empat katil, dua jururawat. Anda tentukan siapa dibantu dahulu.",
    intro:
      "Pukul sepuluh malam dan wad kecemasan semakin penuh. Pesakit yang paling bising jarang yang paling sakit, jadi periksa sebelum memilih.",
    length: "Tiga pusingan, kira-kira 7 minit",
    start: "Mulakan syif",
    relaxed: {
      label: "Mod santai",
      hint: "Masa berhenti apabila ada jururawat yang lapang, jadi anda boleh berfikir. Keputusannya tetap sukar.",
    },
    round: (round, total) => `Pusingan ${round} daripada ${total}`,
    startRound: (round) => `Mulakan pusingan ${round}`,
    sister: "Sister Aminah, ketua jururawat wad",
    briefings: [
      {
        story:
          "Selamat datang ke syif malam. Pesakit akan beritahu apa yang mereka rasa. Bacaan memberitahu lebih banyak.",
        rule: "Periksa dahulu",
        ruleText:
          "Katil yang diguna untuk masalah kecil tidak dapat diguna oleh pesakit yang lebih sakit. Itu dikira satu kesilapan.",
      },
      {
        story: "Malam ini ada pesakit berjangkit. Jauhkan mereka daripada orang lain.",
        rule: "Guna bilik asingan",
        ruleText:
          "Pesakit yang boleh menjangkiti orang lain perlu ke bilik asingan. Di katil terbuka, mereka membuat pesakit lain bertambah sakit.",
      },
      {
        story: "Ambulans sedang dalam perjalanan. Anda tidak dapat membantu semua orang serentak.",
        rule: "Dua jururawat untuk ambulans",
        ruleText:
          "Pesakit ambulans perlukan katil dan kedua-dua jururawat serentak. Orang lain terpaksa menunggu, jadi pilih masa yang sesuai.",
      },
    ],
    howTo: [
      "Letakkan jururawat pada pesakit yang menunggu untuk memeriksa bacaan.",
      "Pindahkan pesakit yang sakit ke katil, kemudian beri seorang jururawat.",
      "Hantar pesakit dengan bacaan normal ke klinik pagi.",
    ],
    controls:
      "Seret jururawat atau pesakit ke tempat yang sesuai. Anda juga boleh ketik satu, kemudian ketik tempatnya.",
    normal: {
      title: "Bacaan normal",
      heart: "60 hingga 100",
      oxygen: "95 ke atas",
      breathing: "12 hingga 20",
      temperature: "36 hingga 37.5",
    },
    vitals: { heart: "Nadi", oxygen: "Oksigen", breathing: "Nafas", temperature: "Suhu" },
    waiting: "Ruang menunggu",
    waitingEmpty: "Tiada sesiapa menunggu sekarang.",
    beds: "Katil",
    bed: (n) => `Katil ${n}`,
    bedFree: "Kosong",
    sideRoom: "Bilik asingan",
    sideRoomFree: "Kosong, menyekat jangkitan",
    nurses: "Jururawat",
    you: "Anda",
    partner: "Farah",
    nurseFree: "Lapang",
    nurseWith: (name) => `Bersama ${name}`,
    clinic: "Klinik pagi",
    clinicHint: "Untuk yang selamat menunggu",
    station: "Kembali ke ruang menunggu",
    notChecked: "Belum diperiksa",
    checking: "Memeriksa",
    treating: "Merawat",
    needsNurse: "Perlu jururawat",
    needsTwo: "Perlu dua jururawat",
    checkedAgo: (seconds) => (seconds < 5 ? "Baru diperiksa" : `Diperiksa ${seconds} saat lalu`),
    slumped: "Terkulai",
    leavingSoon: "Hampir beredar",
    alarm: "Amaran",
    mistakes: (count) => `${count} kesilapan`,
    progress: "Kemajuan syif",
    hints: {
      idle: "Pilih seorang jururawat atau pesakit.",
      nurse: "Sekarang pilih pesakit untuk jururawat ini.",
      patient: "Sekarang pilih katil, jururawat atau klinik.",
      stopped: "Masa berhenti. Buat keputusan, atau tunggu.",
    },
    wait: "Tunggu",
    pause: "Jeda",
    paused: "Syif dijeda",
    resume: "Sambung",
    leave: "Tinggalkan syif",
    leaveNote: "Jika anda keluar sekarang, syif ini bermula semula dari pusingan 1.",
    events: {
      ambulance: () => "Ambulans tiba dalam 20 saat. Sediakan katil.",
      arrived: (name) => `${name} telah tiba.`,
      checked: (name) => `Bacaan ${name} sudah ada.`,
      returned: (name) => `Klinik menghantar ${name} semula. Keadaannya bertambah teruk.`,
      spreading: (name) => `${name} menjangkiti katil lain. Guna bilik asingan.`,
      needsBoth: (name) => `${name} perlukan kedua-dua jururawat.`,
      treated: (name) => `${name} sudah stabil dan dipindahkan ke wad.`,
      clinic: (name) => `${name} akan ke klinik pagi. Keputusan yang baik.`,
      bedWasted: (name) => `${name} selamat, tetapi tidak perlukan katil.`,
      left: (name) => `${name} bosan menunggu lalu beredar.`,
      transferred: (name) => `${name} bertambah teruk dan dihantar ke rawatan rapi.`,
    },
    debrief: {
      won: (round) => `Pusingan ${round} selesai`,
      lost: "Sister Aminah mengambil alih",
      lostText:
        "Dua pesakit memerlukan rawatan rapi, jadi beliau mengambil alih wad. Cuba semula pusingan ini dengan pesakit baharu. Cubaan ini dikira 2 kesilapan.",
      intro: "Inilah keadaan sebenar pesakit anda.",
      outcomes: {
        treated: "Dirawat tepat pada masanya",
        clinic: "Dihantar ke klinik dengan selamat",
        bedWasted: "Selamat, tetapi katil digunakan sia-sia",
        left: "Terlalu lama menunggu lalu beredar",
        transferred: "Dihantar ke rawatan rapi",
      },
      returned: "Klinik menghantarnya semula dahulu",
      spread: "Menjangkiti katil terbuka",
      next: "Pusingan seterusnya",
      retry: "Cuba semula",
      finish: "Tamatkan syif",
    },
    end: {
      title: "Matahari sudah terbit",
      stars: (stars) => `${stars} daripada 3 bintang`,
      verdicts: {
        1: "Anda berjaya mengharungi malam yang sukar. Lain kali, periksa pesakit yang senyap lebih awal.",
        2: "Pertimbangan yang baik di bawah tekanan. Beberapa keputusan boleh diperbaiki.",
        3: "Cemerlang. Anda membaca keadaan pesakit, bukan bunyi bisingnya.",
      },
      question: "Adakah anda suka kerja seperti ini?",
      feelings: { yes: "Ya, rasanya", some: "Sebahagiannya", no: "Tidak sangat" },
      replies: {
        yes: "Bagus. Kejururawatan memerlukan orang yang tenang dan peka. Lihat bagaimana laluannya.",
        some: "Itu berguna. Fikirkan bahagian yang anda suka: menyelesaikan teka-teki, atau menjaga orang. Kedua-duanya ada laluan.",
        no: "Itu pun sama berguna. Mengetahui apa yang tidak sesuai membawa anda lebih dekat kepada yang sesuai.",
      },
      notSaved: "Jawapan ini hanya untuk anda. Kami tidak menyimpannya.",
      career: "Baca tentang kejururawatan",
      otherCareers: "Teroka kerjaya lain",
      again: "Main lagi",
    },
  },
};
