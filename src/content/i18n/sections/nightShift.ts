import type { Locale } from "@/content/schemas";
import type { Vitals } from "@/content/shifts/night-shift";
import type { GameCopy } from "@/features/practice/games/types";
import type { EventKind, Outcome } from "@/features/practice/night-shift/engine";

interface NightShiftCopy extends GameCopy {
  vitals: Record<keyof Vitals, string>;
  /** Each result in one short word. */
  levels: Record<keyof Vitals, Record<"low" | "ok" | "high", string>>;
  waiting: string;
  beds: string;
  bed: (n: number) => string;
  bedFree: string;
  sideRoom: string;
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
  leavingSoon: string;
  alarm: string;
  ambulance: (seconds: number) => string;
  hints: { idle: string; nurse: string };
  events: Record<EventKind, (name: string) => string>;
  outcomes: Record<Outcome, string>;
  returned: string;
  spread: string;
}

export const copy: Record<Locale, NightShiftCopy> = {
  en: {
    subtitle: "One ward, four beds, two nurses. You decide who gets help first.",
    intro:
      "Ten at night, and the emergency ward is filling up. The loudest patient is rarely the sickest one.",
    length: "Three rounds, about 7 minutes",
    briefings: [
      {
        rule: "Check before you choose",
        text: "Beds are for people who are really sick. Using one for a small problem is a mistake.",
      },
      {
        rule: "Keep infections apart",
        text: "Patients who can infect others belong in the glass side room. In an open bed, they make the others sicker.",
      },
      {
        rule: "Two nurses for an ambulance",
        text: "Ambulance patients need a bed and both nurses together. Everyone else has to wait, so choose the moment.",
      },
    ],
    lost: {
      title: "The ward sister steps in",
      text: "Two patients needed intensive care, so she took over. Try again with new patients.",
    },
    resultsIntro: "This is what your patients really had.",
    end: {
      title: "The sun is up",
      verdicts: {
        1: "You got through a hard night. Check the quiet patients sooner next time.",
        2: "Good judgement under pressure. A few calls could have gone the other way.",
        3: "Excellent. You read the patients, not the noise.",
      },
    },
    vitals: {
      heart: "Heart",
      oxygen: "Oxygen",
      breathing: "Breathing",
      temperature: "Temperature",
    },
    levels: {
      heart: { low: "Slow", ok: "OK", high: "Fast" },
      oxygen: { low: "Low", ok: "OK", high: "High" },
      breathing: { low: "Slow", ok: "OK", high: "Fast" },
      temperature: { low: "Cold", ok: "OK", high: "Hot" },
    },
    waiting: "Waiting area",
    beds: "Beds",
    bed: (n) => `Bed ${n}`,
    bedFree: "Free",
    sideRoom: "Side room",
    nurses: "Nurses",
    you: "You",
    partner: "Farah",
    nurseFree: "Free",
    nurseWith: (name) => `With ${name}`,
    clinic: "Morning clinic",
    clinicHint: "For anyone who can wait",
    station: "Back to a chair",
    notChecked: "Not checked yet",
    checking: "Checking",
    treating: "Treating",
    needsNurse: "Needs a nurse",
    needsTwo: "Needs both nurses",
    leavingSoon: "About to walk out",
    alarm: "Getting worse",
    ambulance: (seconds) => `Ambulance in ${seconds} s`,
    hints: {
      idle: "Pick up a nurse or a patient.",
      nurse: "Now choose a patient for this nurse.",
    },
    events: {
      ambulance: () => "An ambulance is coming. Get a bed ready.",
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
    outcomes: {
      treated: "Treated in time",
      clinic: "Sent to the clinic, safely",
      bedWasted: "Safe, but used a bed for nothing",
      left: "Waited too long and walked out",
      transferred: "Went to intensive care",
    },
    returned: "The clinic sent them back first",
    spread: "Infected the open beds",
  },
  ms: {
    subtitle: "Satu wad, empat katil, dua jururawat. Anda tentukan siapa dibantu dahulu.",
    intro:
      "Pukul sepuluh malam, dan wad kecemasan semakin penuh. Pesakit yang paling bising jarang yang paling sakit.",
    length: "Tiga pusingan, kira-kira 7 minit",
    briefings: [
      {
        rule: "Periksa sebelum memilih",
        text: "Katil adalah untuk orang yang benar-benar sakit. Menggunakannya untuk masalah kecil dikira satu kesilapan.",
      },
      {
        rule: "Asingkan jangkitan",
        text: "Pesakit yang boleh menjangkiti orang lain perlu ke bilik asingan berkaca. Di katil terbuka, mereka membuat pesakit lain bertambah sakit.",
      },
      {
        rule: "Dua jururawat untuk ambulans",
        text: "Pesakit ambulans perlukan katil dan kedua-dua jururawat serentak. Orang lain terpaksa menunggu, jadi pilih masa yang sesuai.",
      },
    ],
    lost: {
      title: "Ketua jururawat mengambil alih",
      text: "Dua pesakit memerlukan rawatan rapi, jadi beliau mengambil alih. Cuba lagi dengan pesakit baharu.",
    },
    resultsIntro: "Inilah keadaan sebenar pesakit anda.",
    end: {
      title: "Matahari sudah terbit",
      verdicts: {
        1: "Anda berjaya mengharungi malam yang sukar. Lain kali, periksa pesakit yang senyap lebih awal.",
        2: "Pertimbangan yang baik di bawah tekanan. Beberapa keputusan boleh diperbaiki.",
        3: "Cemerlang. Anda membaca keadaan pesakit, bukan bunyi bisingnya.",
      },
    },
    vitals: { heart: "Jantung", oxygen: "Oksigen", breathing: "Nafas", temperature: "Suhu" },
    levels: {
      heart: { low: "Lemah", ok: "OK", high: "Laju" },
      oxygen: { low: "Turun", ok: "OK", high: "Tinggi" },
      breathing: { low: "Lemah", ok: "OK", high: "Laju" },
      temperature: { low: "Sejuk", ok: "OK", high: "Panas" },
    },
    waiting: "Ruang menunggu",
    beds: "Katil",
    bed: (n) => `Katil ${n}`,
    bedFree: "Kosong",
    sideRoom: "Bilik asingan",
    nurses: "Jururawat",
    you: "Anda",
    partner: "Farah",
    nurseFree: "Lapang",
    nurseWith: (name) => `Bersama ${name}`,
    clinic: "Klinik pagi",
    clinicHint: "Untuk yang boleh menunggu",
    station: "Kembali ke kerusi",
    notChecked: "Belum diperiksa",
    checking: "Memeriksa",
    treating: "Merawat",
    needsNurse: "Perlu jururawat",
    needsTwo: "Perlu dua jururawat",
    leavingSoon: "Hampir beredar",
    alarm: "Semakin teruk",
    ambulance: (seconds) => `Ambulans dalam ${seconds} saat`,
    hints: {
      idle: "Pilih seorang jururawat atau pesakit.",
      nurse: "Sekarang pilih pesakit untuk jururawat ini.",
    },
    events: {
      ambulance: () => "Ambulans sedang datang. Sediakan katil.",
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
    outcomes: {
      treated: "Dirawat tepat pada masanya",
      clinic: "Dihantar ke klinik dengan selamat",
      bedWasted: "Selamat, tetapi katil digunakan sia-sia",
      left: "Terlalu lama menunggu lalu beredar",
      transferred: "Dihantar ke rawatan rapi",
    },
    returned: "Klinik menghantarnya semula dahulu",
    spread: "Menjangkiti katil terbuka",
  },
};
