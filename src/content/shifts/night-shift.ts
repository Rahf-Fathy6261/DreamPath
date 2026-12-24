import type { Locale } from "@/content/schemas";

export interface Vitals {
  heart: number;
  oxygen: number;
  breathing: number;
  temperature: number;
}

/** How serious a case really is. Students never see this; they work it out from the readings. */
export type CaseTier = "danger" | "urgent" | "minor";

export interface ShiftCase {
  id: string;
  tier: CaseTier;
  /** Spreads to other beds unless the patient is in the side room. */
  contagious?: true;
  /** Arrives by ambulance and needs both nurses to treat. */
  ambulance?: true;
  vitals: Vitals;
  i18n: Record<
    Locale,
    {
      name: string;
      /** What the patient (or the crew) says. Loud does not mean serious. */
      words: string;
      /** What a nurse would notice from across the room. */
      sign: string;
      /** Shown after the round: what it really was and why. */
      truth: string;
    }
  >;
}

const v = (heart: number, oxygen: number, breathing: number, temperature: number): Vitals => ({
  heart,
  oxygen,
  breathing,
  temperature,
});

/** Made-up patients. The medicine is simplified for students and needs a nurse's review. */
export const SHIFT_CASES: ShiftCase[] = [
  // Seriously ill, but quiet about it.
  {
    id: "heart",
    tier: "danger",
    vitals: v(116, 93, 23, 36.8),
    i18n: {
      en: {
        name: "Mr Raju, 58",
        words: "Just indigestion. See the others first.",
        sign: "Sweating, rubbing his chest",
        truth: "Early heart attack. Low oxygen and a fast heart mattered more than his calm words.",
      },
      ms: {
        name: "Encik Raju, 58",
        words: "Cuma angin. Tengoklah orang lain dulu.",
        sign: "Berpeluh, mengusap dada",
        truth:
          "Serangan jantung awal. Oksigen rendah dan nadi laju lebih penting daripada kata-katanya yang tenang.",
      },
    },
  },
  {
    id: "asthma",
    tier: "danger",
    vitals: v(124, 90, 29, 36.9),
    i18n: {
      en: {
        name: "Nurul, 16",
        words: "Can't... talk much.",
        sign: "Leaning forward, very still",
        truth: "Severe asthma. Being too breathless to speak is a warning sign by itself.",
      },
      ms: {
        name: "Nurul, 16",
        words: "Susah... nak cakap.",
        sign: "Membongkok ke depan, diam sahaja",
        truth: "Asma teruk. Terlalu sesak untuk bercakap sudah menjadi tanda amaran.",
      },
    },
  },
  {
    id: "sepsis",
    tier: "danger",
    vitals: v(120, 93, 25, 38.9),
    i18n: {
      en: {
        name: "Madam Lim, 71",
        words: "I'm only tired, dear.",
        sign: "Her son says she seems confused",
        truth: "Sepsis, an infection affecting her whole body. Sudden confusion is easy to miss.",
      },
      ms: {
        name: "Puan Lim, 71",
        words: "Saya cuma letih, nak.",
        sign: "Anaknya kata dia nampak keliru",
        truth:
          "Sepsis, jangkitan yang menjejaskan seluruh badan. Kekeliruan mendadak mudah terlepas.",
      },
    },
  },
  {
    id: "bleed",
    tier: "danger",
    vitals: v(126, 94, 25, 36.3),
    i18n: {
      en: {
        name: "Hafiz, 19",
        words: "Fell off my bike. I'm okay, really.",
        sign: "Pale, holding his stomach",
        truth: "Bleeding inside after a fall. A racing heart in a pale patient needs help fast.",
      },
      ms: {
        name: "Hafiz, 19",
        words: "Jatuh motor. Saya okey, betul.",
        sign: "Pucat, memegang perut",
        truth:
          "Pendarahan dalaman selepas jatuh. Nadi laju pada pesakit pucat perlu bantuan segera.",
      },
    },
  },
  {
    id: "allergy",
    tier: "danger",
    vitals: v(122, 91, 27, 36.9),
    i18n: {
      en: {
        name: "Kavitha, 24",
        words: "My lips feel funny since dinner.",
        sign: "Voice getting hoarse",
        truth: "Serious allergic reaction. Swelling can close the airway within minutes.",
      },
      ms: {
        name: "Kavitha, 24",
        words: "Bibir saya rasa pelik lepas makan malam.",
        sign: "Suara semakin serak",
        truth: "Alahan serius. Bengkak boleh menutup saluran pernafasan dalam beberapa minit.",
      },
    },
  },
  {
    id: "clot",
    tier: "danger",
    vitals: v(118, 91, 26, 37.1),
    i18n: {
      en: {
        name: "Grace, 32",
        words: "Bit puffed. I just got off a long flight.",
        sign: "One leg is swollen",
        truth: "Blood clot in the lung. The long flight and swollen leg were the clues.",
      },
      ms: {
        name: "Grace, 32",
        words: "Mengah sikit. Baru turun dari penerbangan jauh.",
        sign: "Sebelah kaki bengkak",
        truth: "Darah beku di paru-paru. Penerbangan jauh dan kaki bengkak ialah petunjuknya.",
      },
    },
  },
  {
    id: "appendix",
    tier: "danger",
    vitals: v(117, 94, 24, 38.7),
    i18n: {
      en: {
        name: "Wei Jie, 14",
        words: "The pain suddenly stopped, so I'm fine?",
        sign: "Curled up, not moving",
        truth: "Burst appendix. Pain that suddenly stops can mean things got worse.",
      },
      ms: {
        name: "Wei Jie, 14",
        words: "Sakit tiba-tiba hilang, jadi okeylah?",
        sign: "Mengerekot, tidak bergerak",
        truth:
          "Apendiks pecah. Sakit yang hilang tiba-tiba boleh bermakna keadaan bertambah teruk.",
      },
    },
  },
  {
    id: "heatstroke",
    tier: "danger",
    vitals: v(128, 94, 26, 40.1),
    i18n: {
      en: {
        name: "Encik Rahim, 47",
        words: "Worked outside all day. Need a nap.",
        sign: "Hot skin, answers slowly",
        truth: "Heatstroke. A temperature above 40 can harm the brain and organs.",
      },
      ms: {
        name: "Encik Rahim, 47",
        words: "Kerja luar seharian. Nak tidur sekejap.",
        sign: "Kulit panas, lambat menjawab",
        truth: "Strok haba. Suhu melebihi 40 boleh merosakkan otak dan organ.",
      },
    },
  },

  // Need a bed, with a little more time.
  {
    id: "vomiting",
    tier: "urgent",
    vitals: v(111, 97, 21, 37.4),
    i18n: {
      en: {
        name: "Aisyah, 12",
        words: "I can't keep any water down.",
        sign: "Dry lips, sleepy",
        truth: "Dehydrated after food poisoning. She needed fluids through a drip.",
      },
      ms: {
        name: "Aisyah, 12",
        words: "Minum air pun muntah balik.",
        sign: "Bibir kering, mengantuk",
        truth: "Kekurangan air selepas keracunan makanan. Dia perlukan cecair melalui drip.",
      },
    },
  },
  {
    id: "arm",
    tier: "urgent",
    vitals: v(109, 98, 21, 36.7),
    i18n: {
      en: {
        name: "Jason, 17",
        words: "Landed badly playing futsal.",
        sign: "Forearm bent the wrong way",
        truth: "Broken forearm. It needed setting soon to protect the nerves.",
      },
      ms: {
        name: "Jason, 17",
        words: "Tersalah jatuh masa main futsal.",
        sign: "Lengan bengkok tidak kena",
        truth: "Lengan patah. Perlu dibetulkan segera untuk melindungi saraf.",
      },
    },
  },
  {
    id: "sugar",
    tier: "urgent",
    vitals: v(112, 97, 20, 36.4),
    i18n: {
      en: {
        name: "Mr Osman, 63",
        words: "Took my insulin but skipped dinner.",
        sign: "Shaky hands",
        truth: "Low blood sugar. Insulin without food can make someone pass out.",
      },
      ms: {
        name: "Encik Osman, 63",
        words: "Dah ambil insulin, tapi tak makan malam.",
        sign: "Tangan menggeletar",
        truth: "Gula darah rendah. Insulin tanpa makanan boleh menyebabkan pengsan.",
      },
    },
  },
  {
    id: "cut",
    tier: "urgent",
    vitals: v(108, 98, 21, 36.8),
    i18n: {
      en: {
        name: "Mei Ling, 34",
        words: "The knife slipped. It won't stop.",
        sign: "Towel soaked with blood",
        truth: "Deep cut. It needed pressure and stitches before she lost more blood.",
      },
      ms: {
        name: "Mei Ling, 34",
        words: "Pisau tergelincir. Darah tak berhenti.",
        sign: "Tuala basah dengan darah",
        truth: "Luka dalam. Perlu ditekan dan dijahit sebelum lebih banyak darah hilang.",
      },
    },
  },
  {
    id: "kidney",
    tier: "urgent",
    vitals: v(114, 98, 23, 37.2),
    i18n: {
      en: {
        name: "Puan Salmah, 45",
        words: "Pain in my back. It comes in waves.",
        sign: "Can't sit still",
        truth: "Kidney stone. Very painful, and it can block urine if left alone.",
      },
      ms: {
        name: "Puan Salmah, 45",
        words: "Sakit belakang. Datang dan pergi.",
        sign: "Tidak boleh duduk diam",
        truth: "Batu karang. Sangat sakit dan boleh menyekat air kencing jika dibiarkan.",
      },
    },
  },
  {
    id: "burn",
    tier: "urgent",
    vitals: v(110, 98, 22, 37.0),
    i18n: {
      en: {
        name: "Arif, 20",
        words: "Hot oil from the fryer at work.",
        sign: "Blisters from wrist to elbow",
        truth: "Serious burn. It needed cooling, cleaning and strong pain relief.",
      },
      ms: {
        name: "Arif, 20",
        words: "Terkena minyak panas di tempat kerja.",
        sign: "Melepuh dari pergelangan ke siku",
        truth: "Luka bakar serius. Perlu disejukkan, dicuci dan diberi ubat tahan sakit.",
      },
    },
  },
  {
    id: "concussion",
    tier: "urgent",
    vitals: v(107, 97, 21, 36.6),
    i18n: {
      en: {
        name: "Priya, 15",
        words: "Why am I here again?",
        sign: "Bump on her head",
        truth: "Concussion. Asking the same thing again means her brain needs watching.",
      },
      ms: {
        name: "Priya, 15",
        words: "Kenapa saya di sini ya?",
        sign: "Benjol di kepala",
        truth: "Gegaran otak. Bertanya soalan sama berulang kali bermakna dia perlu dipantau.",
      },
    },
  },
  {
    id: "dengue",
    tier: "urgent",
    vitals: v(113, 96, 22, 38.6),
    i18n: {
      en: {
        name: "Mr Chong, 52",
        words: "Fever for four days. Now my gums bleed.",
        sign: "Small red dots on his arms",
        truth: "Dengue with bleeding. It spreads through mosquitoes, not from person to person.",
      },
      ms: {
        name: "Encik Chong, 52",
        words: "Demam empat hari. Sekarang gusi berdarah.",
        sign: "Bintik merah kecil di lengan",
        truth: "Denggi dengan pendarahan. Ia merebak melalui nyamuk, bukan antara manusia.",
      },
    },
  },

  // Need the side room.
  {
    id: "chickenpox",
    tier: "urgent",
    contagious: true,
    vitals: v(108, 97, 21, 38.4),
    i18n: {
      en: {
        name: "Daniel, 15",
        words: "Itchy spots everywhere since yesterday.",
        sign: "Blisters on his face and arms",
        truth: "Chickenpox. It spreads through the air, so he needed the side room.",
      },
      ms: {
        name: "Daniel, 15",
        words: "Bintik gatal seluruh badan sejak semalam.",
        sign: "Lepuh di muka dan lengan",
        truth: "Cacar air. Ia merebak melalui udara, jadi dia perlukan bilik asingan.",
      },
    },
  },
  {
    id: "flu",
    tier: "urgent",
    contagious: true,
    vitals: v(110, 95, 23, 38.9),
    i18n: {
      en: {
        name: "Puan Zainab, 39",
        words: "My son had flu. Now I can't stop coughing.",
        sign: "Coughing and shivering",
        truth: "Influenza. One cough in an open ward can reach several beds.",
      },
      ms: {
        name: "Puan Zainab, 39",
        words: "Anak saya selesema teruk. Sekarang saya pula batuk.",
        sign: "Batuk dan menggigil",
        truth: "Influenza. Satu batuk di wad terbuka boleh sampai ke beberapa katil.",
      },
    },
  },
  {
    id: "measles",
    tier: "urgent",
    contagious: true,
    vitals: v(112, 96, 22, 39.2),
    i18n: {
      en: {
        name: "Kumar, 25",
        words: "Fever first. The rash came today.",
        sign: "Red eyes, rash on his neck",
        truth: "Measles, one of the easiest diseases to catch.",
      },
      ms: {
        name: "Kumar, 25",
        words: "Mula-mula demam. Ruam keluar hari ini.",
        sign: "Mata merah, ruam di leher",
        truth: "Campak, antara penyakit yang paling mudah berjangkit.",
      },
    },
  },
  {
    id: "whooping",
    tier: "urgent",
    contagious: true,
    vitals: v(115, 95, 24, 37.8),
    i18n: {
      en: {
        name: "Sofia, 13",
        words: "I cough until I can't breathe in.",
        sign: "Long coughing fits",
        truth: "Whooping cough. It is very dangerous for any baby on the same ward.",
      },
      ms: {
        name: "Sofia, 13",
        words: "Batuk sampai tak boleh tarik nafas.",
        sign: "Batuk panjang berulang kali",
        truth: "Batuk kokol. Sangat berbahaya untuk bayi di wad yang sama.",
      },
    },
  },

  // Loud, but safe to send to the clinic.
  {
    id: "wrist",
    tier: "minor",
    vitals: v(88, 99, 17, 36.7),
    i18n: {
      en: {
        name: "Mr Tan, 41",
        words: "I've waited an hour! Who's in charge here?",
        sign: "Waving his sore wrist",
        truth: "Sprained wrist. Loud, but every reading was normal.",
      },
      ms: {
        name: "Encik Tan, 41",
        words: "Saya tunggu sejam! Siapa bertugas di sini?",
        sign: "Melambai tangan yang sakit",
        truth: "Pergelangan terseliuh. Suaranya kuat, tetapi semua bacaan normal.",
      },
    },
  },
  {
    id: "toe",
    tier: "minor",
    vitals: v(96, 99, 18, 36.6),
    i18n: {
      en: {
        name: "Zul, 22",
        words: "This is the worst pain of my life!",
        sign: "Hopping on one foot",
        truth: "Bruised toe. Painful, but not dangerous.",
      },
      ms: {
        name: "Zul, 22",
        words: "Ini sakit paling teruk dalam hidup saya!",
        sign: "Melompat sebelah kaki",
        truth: "Jari kaki lebam. Sakit, tetapi tidak berbahaya.",
      },
    },
  },
  {
    id: "refill",
    tier: "minor",
    vitals: v(76, 98, 15, 36.8),
    i18n: {
      en: {
        name: "Puan Rohani, 50",
        words: "I need my medicine refilled, now please.",
        sign: "Tapping on the counter",
        truth: "Medicine refill. The clinic could do this in the morning.",
      },
      ms: {
        name: "Puan Rohani, 50",
        words: "Saya nak ubat saya sekarang, tolong.",
        sign: "Mengetuk kaunter",
        truth: "Tambahan ubat. Klinik boleh uruskan pada waktu pagi.",
      },
    },
  },
  {
    id: "ankle",
    tier: "minor",
    vitals: v(92, 99, 17, 36.9),
    i18n: {
      en: {
        name: "Arvind, 18",
        words: "It's definitely broken. Look at it!",
        sign: "Walked in by himself",
        truth: "Mild ankle sprain. Walking in normally was a good sign.",
      },
      ms: {
        name: "Arvind, 18",
        words: "Memang patah ni. Tengoklah!",
        sign: "Berjalan masuk sendiri",
        truth: "Buku lali terseliuh ringan. Boleh berjalan seperti biasa ialah tanda baik.",
      },
    },
  },
  {
    id: "bite",
    tier: "minor",
    vitals: v(84, 99, 16, 36.7),
    i18n: {
      en: {
        name: "Siti, 27",
        words: "Can you hurry? I start work at eight.",
        sign: "Scratching one small bump",
        truth: "Insect bite. No swelling or breathing trouble, so a cream was enough.",
      },
      ms: {
        name: "Siti, 27",
        words: "Boleh cepat? Saya kerja pukul lapan.",
        sign: "Menggaru satu benjol kecil",
        truth: "Gigitan serangga. Tiada bengkak atau sesak nafas, jadi krim sudah cukup.",
      },
    },
  },
  {
    id: "splinter",
    tier: "minor",
    vitals: v(94, 98, 18, 36.8),
    i18n: {
      en: {
        name: "Bryan, 30",
        words: "There's wood in me! Do something!",
        sign: "Holding up one finger",
        truth: "A splinter. The clinic could remove it safely.",
      },
      ms: {
        name: "Bryan, 30",
        words: "Ada kayu dalam jari saya! Buatlah sesuatu!",
        sign: "Mengangkat sebatang jari",
        truth: "Terkena selumbar. Klinik boleh keluarkan dengan selamat.",
      },
    },
  },
  {
    id: "sunburn",
    tier: "minor",
    vitals: v(90, 99, 17, 37.3),
    i18n: {
      en: {
        name: "Chloe, 19",
        words: "I'm burning! Why is nobody helping me?",
        sign: "Pink shoulders, no blisters",
        truth: "Mild sunburn. Her temperature was normal and there were no blisters.",
      },
      ms: {
        name: "Chloe, 19",
        words: "Panasnya! Kenapa tiada siapa tolong saya?",
        sign: "Bahu merah, tiada lepuh",
        truth: "Selaran matahari ringan. Suhunya normal dan tiada lepuh.",
      },
    },
  },
  {
    id: "hiccups",
    tier: "minor",
    vitals: v(82, 98, 19, 36.6),
    i18n: {
      en: {
        name: "Mr Fernandez, 44",
        words: "Two hours of hiccups! It must be serious!",
        sign: "Filming himself",
        truth: "Just hiccups. Annoying, but all his readings were normal.",
      },
      ms: {
        name: "Encik Fernandez, 44",
        words: "Dua jam tersedu! Mesti serius ni!",
        sign: "Merakam diri sendiri",
        truth: "Tersedu biasa. Mengganggu, tetapi semua bacaannya normal.",
      },
    },
  },

  // Ambulance: both nurses at once.
  {
    id: "crash",
    tier: "danger",
    ambulance: true,
    vitals: v(132, 90, 29, 36.0),
    i18n: {
      en: {
        name: "Motorcyclist, 23",
        words: "Crew: hit by a car, losing blood.",
        sign: "Unconscious",
        truth: "Major injuries. Both nurses were needed to stop the bleeding and help him breathe.",
      },
      ms: {
        name: "Penunggang motosikal, 23",
        words: "Krew: dilanggar kereta, banyak darah hilang.",
        sign: "Tidak sedarkan diri",
        truth:
          "Kecederaan teruk. Kedua-dua jururawat diperlukan untuk hentikan darah dan bantu pernafasan.",
      },
    },
  },
  {
    id: "collapse",
    tier: "danger",
    ambulance: true,
    vitals: v(46, 89, 9, 36.1),
    i18n: {
      en: {
        name: "Grandfather, 68",
        words: "Crew: found on the kitchen floor.",
        sign: "Barely answers",
        truth: "Dangerously slow heartbeat. Readings can be too low as well as too high.",
      },
      ms: {
        name: "Datuk, 68",
        words: "Krew: ditemui di lantai dapur.",
        sign: "Hampir tidak menjawab",
        truth:
          "Denyutan jantung terlalu perlahan. Bacaan boleh terlalu rendah, bukan hanya tinggi.",
      },
    },
  },
  {
    id: "smoke",
    tier: "danger",
    ambulance: true,
    vitals: v(126, 87, 31, 37.2),
    i18n: {
      en: {
        name: "Factory worker, 37",
        words: "Crew: pulled out of a fire.",
        sign: "Soot around the nose",
        truth: "Smoke in the lungs. Soot around the nose means the airway may swell.",
      },
      ms: {
        name: "Pekerja kilang, 37",
        words: "Krew: diselamatkan daripada kebakaran.",
        sign: "Jelaga di sekitar hidung",
        truth: "Asap dalam paru-paru. Jelaga di hidung bermakna saluran nafas boleh membengkak.",
      },
    },
  },
  {
    id: "river",
    tier: "danger",
    ambulance: true,
    vitals: v(52, 86, 9, 34.2),
    i18n: {
      en: {
        name: "Hiker, 26",
        words: "Crew: pulled from the river, very cold.",
        sign: "Blue lips",
        truth:
          "Nearly drowned and too cold. One nurse warmed him while the other helped him breathe.",
      },
      ms: {
        name: "Pendaki, 26",
        words: "Krew: ditarik dari sungai, sangat sejuk.",
        sign: "Bibir kebiruan",
        truth:
          "Hampir lemas dan terlalu sejuk. Seorang jururawat memanaskannya, seorang lagi membantu pernafasan.",
      },
    },
  },
];

/** The shift as an activity: XP is awarded once, under this id, like any other simulation. */
export const NIGHT_SHIFT = {
  id: "nurse-shift-1",
  careerId: "healthcare-nursing",
  i18n: {
    en: { title: "Night Shift" },
    ms: { title: "Syif Malam" },
  },
  /** Paid for finishing the shift, whatever the stars. Includes the skill XP below. */
  xpReward: 115,
  skillImpacts: [
    { skillId: "problem-solving" as const, xp: 45, competencyDelta: 10 },
    { skillId: "communication" as const, xp: 35, competencyDelta: 7 },
  ],
};
