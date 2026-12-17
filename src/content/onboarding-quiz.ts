import type { OnboardingQuizData } from "@/content/schemas";

export const SUBJECT_OPTIONS = [
  "Mathematics",
  "Science",
  "Computing & Tech",
  "Languages",
  "Art & Design",
  "Business & Economics",
] as const;

export const ONBOARDING_QUIZ: OnboardingQuizData = {
  questions: [
    {
      id: "oq-1",
      i18n: {
        en: { prompt: "Your class trip gets rained out. What do you do?" },
        ms: { prompt: "Lawatan kelas anda terganggu kerana hujan. Apakah yang anda buat?" },
      },
      options: [
        {
          id: "oq-1-a",
          icon: "Code2",
          primaryTrait: "BU",
          secondaryTrait: "AN",
          i18n: {
            en: { label: "Set up a game with whatever is on the bus" },
            ms: { label: "Sediakan permainan dengan apa-apa yang ada di dalam bas" },
          },
        },
        {
          id: "oq-1-b",
          icon: "Palette",
          primaryTrait: "CR",
          secondaryTrait: "SO",
          i18n: {
            en: { label: "Start a silly story and let everyone add a line" },
            ms: { label: "Mulakan cerita lucu dan minta semua orang sambung" },
          },
        },
        {
          id: "oq-1-c",
          icon: "Users",
          primaryTrait: "SO",
          secondaryTrait: "EN",
          i18n: {
            en: { label: "Get the quiet ones to join in with the rest" },
            ms: { label: "Ajak rakan yang senyap untuk turut serta" },
          },
        },
        {
          id: "oq-1-d",
          icon: "Search",
          primaryTrait: "AN",
          secondaryTrait: "BU",
          i18n: {
            en: { label: "Work out what we can still fit in before the bus leaves" },
            ms: { label: "Kira apa yang masih sempat dibuat sebelum bas bertolak" },
          },
        },
      ],
    },
    {
      id: "oq-2",
      i18n: {
        en: { prompt: "You and a friend are lost in a new place. What comes first?" },
        ms: { prompt: "Anda dan rakan tersesat di tempat baharu. Apakah tindakan pertama anda?" },
      },
      options: [
        {
          id: "oq-2-a",
          icon: "Cpu",
          primaryTrait: "AN",
          secondaryTrait: "BU",
          i18n: {
            en: { label: "Retrace our steps to find where we went wrong" },
            ms: { label: "Jejak semula langkah untuk cari di mana kami tersilap" },
          },
        },
        {
          id: "oq-2-b",
          icon: "HeartHandshake",
          primaryTrait: "SO",
          secondaryTrait: "AN",
          i18n: {
            en: { label: "Check that my friend is okay, then talk it through" },
            ms: { label: "Pastikan rakan saya okey, kemudian berbincang" },
          },
        },
        {
          id: "oq-2-c",
          icon: "Sparkles",
          primaryTrait: "CR",
          secondaryTrait: "BU",
          i18n: {
            en: { label: "Try an interesting side street and see where it goes" },
            ms: { label: "Cuba lorong yang menarik dan lihat ke mana arahnya" },
          },
        },
        {
          id: "oq-2-d",
          icon: "Briefcase",
          primaryTrait: "EN",
          secondaryTrait: "SO",
          i18n: {
            en: { label: "Pick a direction and get us both moving" },
            ms: { label: "Pilih satu arah dan ajak rakan terus bergerak" },
          },
        },
      ],
    },
    {
      id: "oq-3",
      i18n: {
        en: { prompt: "You suddenly have a free Saturday. What sounds best?" },
        ms: { prompt: "Tiba-tiba hari Sabtu anda lapang. Apakah yang paling menarik?" },
      },
      options: [
        {
          id: "oq-3-a",
          icon: "Terminal",
          primaryTrait: "BU",
          secondaryTrait: "CR",
          i18n: {
            en: { label: "Finally making or fixing the thing I keep putting off" },
            ms: { label: "Akhirnya buat atau baiki benda yang asyik tertangguh" },
          },
        },
        {
          id: "oq-3-b",
          icon: "Hammer",
          primaryTrait: "CR",
          secondaryTrait: "EN",
          i18n: {
            en: { label: "Starting something new just to see how it turns out" },
            ms: { label: "Mulakan sesuatu yang baharu dan lihat hasilnya" },
          },
        },
        {
          id: "oq-3-c",
          icon: "Scale",
          primaryTrait: "AN",
          secondaryTrait: "SO",
          i18n: {
            en: { label: "Guessing the ending of a mystery before my friends do" },
            ms: { label: "Teka penamat cerita misteri sebelum rakan-rakan saya" },
          },
        },
        {
          id: "oq-3-d",
          icon: "HeartPulse",
          primaryTrait: "SO",
          secondaryTrait: "BU",
          i18n: {
            en: { label: "Helping a friend or relative get something done" },
            ms: { label: "Bantu rakan atau saudara siapkan sesuatu" },
          },
        },
      ],
    },
    {
      id: "oq-4",
      i18n: {
        en: { prompt: "What makes you lose track of time?" },
        ms: { prompt: "Apakah yang membuat anda lupa masa?" },
      },
      options: [
        {
          id: "oq-4-a",
          icon: "Puzzle",
          primaryTrait: "AN",
          secondaryTrait: "CR",
          i18n: {
            en: { label: "A puzzle that does not make sense yet" },
            ms: { label: "Teka-teki yang masih belum masuk akal" },
          },
        },
        {
          id: "oq-4-b",
          icon: "MessageCircle",
          primaryTrait: "SO",
          secondaryTrait: "EN",
          i18n: {
            en: { label: "A long talk where someone really opens up" },
            ms: { label: "Perbualan panjang apabila seseorang meluahkan isi hati" },
          },
        },
        {
          id: "oq-4-c",
          icon: "Layers",
          primaryTrait: "CR",
          secondaryTrait: "BU",
          i18n: {
            en: { label: "Changing small details until it looks just right" },
            ms: { label: "Ubah perincian kecil sehingga nampak sempurna" },
          },
        },
        {
          id: "oq-4-d",
          icon: "TrendingUp",
          primaryTrait: "EN",
          secondaryTrait: "BU",
          i18n: {
            en: { label: "Getting a plan going when others say it won't work" },
            ms: { label: "Jayakan rancangan yang orang lain kata mustahil" },
          },
        },
      ],
    },
    {
      id: "oq-5",
      i18n: {
        en: { prompt: "Your friends are all learning a new game. What are you like?" },
        ms: { prompt: "Rakan-rakan anda sedang belajar permainan baharu. Bagaimanakah gaya anda?" },
      },
      options: [
        {
          id: "oq-5-a",
          icon: "Laptop",
          primaryTrait: "BU",
          secondaryTrait: "AN",
          i18n: {
            en: { label: "I try every button until I know how it works" },
            ms: { label: "Saya cuba semua butang sehingga faham caranya" },
          },
        },
        {
          id: "oq-5-b",
          icon: "Stethoscope",
          primaryTrait: "SO",
          secondaryTrait: "AN",
          i18n: {
            en: { label: "I notice who is stuck and help them catch up" },
            ms: { label: "Saya perasan siapa yang tersekat dan bantu mereka" },
          },
        },
        {
          id: "oq-5-c",
          icon: "Landmark",
          primaryTrait: "AN",
          secondaryTrait: "SO",
          i18n: {
            en: { label: "I learn the rules first, then explain them to the others" },
            ms: { label: "Saya fahami peraturan dahulu, kemudian terangkan" },
          },
        },
        {
          id: "oq-5-d",
          icon: "HardHat",
          primaryTrait: "CR",
          secondaryTrait: "EN",
          i18n: {
            en: { label: "I try odd moves nobody else has thought of" },
            ms: { label: "Saya cuba langkah pelik yang tiada orang terfikir" },
          },
        },
      ],
    },
    {
      id: "oq-6",
      i18n: {
        en: { prompt: "You are cooking a dish for the first time. How does it go?" },
        ms: { prompt: "Anda memasak satu hidangan buat kali pertama. Bagaimanakah caranya?" },
      },
      options: [
        {
          id: "oq-6-a",
          icon: "Wrench",
          primaryTrait: "BU",
          secondaryTrait: "CR",
          i18n: {
            en: { label: "I start straight away and fix it as I go" },
            ms: { label: "Saya terus mula dan betulkan sambil memasak" },
          },
        },
        {
          id: "oq-6-b",
          icon: "BookOpen",
          primaryTrait: "AN",
          secondaryTrait: "SO",
          i18n: {
            en: { label: "I follow every step and ask someone if I'm unsure" },
            ms: { label: "Saya ikut setiap langkah dan tanya jika tidak pasti" },
          },
        },
        {
          id: "oq-6-c",
          icon: "Eye",
          primaryTrait: "CR",
          secondaryTrait: "SO",
          i18n: {
            en: { label: "I change the recipe to suit the people eating it" },
            ms: { label: "Saya ubah resipi mengikut selera orang yang makan" },
          },
        },
        {
          id: "oq-6-d",
          icon: "Mic",
          primaryTrait: "EN",
          secondaryTrait: "SO",
          i18n: {
            en: { label: "I get people into the kitchen and share out the jobs" },
            ms: { label: "Saya ajak orang lain ke dapur dan bahagikan tugas" },
          },
        },
      ],
    },
    {
      id: "oq-7",
      i18n: {
        en: { prompt: "What would you most like a friend to say about you?" },
        ms: { prompt: "Apakah yang paling anda suka dengar daripada seorang rakan?" },
      },
      options: [
        {
          id: "oq-7-a",
          icon: "CheckCircle2",
          primaryTrait: "AN",
          secondaryTrait: "BU",
          i18n: {
            en: { label: '"You spot what everyone else missed."' },
            ms: { label: '"Kamu nampak apa yang orang lain terlepas pandang."' },
          },
        },
        {
          id: "oq-7-b",
          icon: "Sparkles",
          primaryTrait: "CR",
          secondaryTrait: "EN",
          i18n: {
            en: { label: '"I never know what you will come up with next."' },
            ms: { label: '"Saya tak pernah dapat teka idea kamu yang seterusnya."' },
          },
        },
        {
          id: "oq-7-c",
          icon: "Heart",
          primaryTrait: "SO",
          secondaryTrait: "AN",
          i18n: {
            en: { label: '"You knew I was upset before I said anything."' },
            ms: { label: '"Kamu tahu saya sedih sebelum saya cakap apa-apa."' },
          },
        },
        {
          id: "oq-7-d",
          icon: "Rocket",
          primaryTrait: "EN",
          secondaryTrait: "BU",
          i18n: {
            en: { label: '"If you say it will happen, it happens."' },
            ms: { label: '"Kalau kamu kata jadi, memang jadi."' },
          },
        },
      ],
    },
    {
      id: "oq-8",
      i18n: {
        en: { prompt: "Your family is planning a holiday. Which part ends up as yours?" },
        ms: {
          prompt: "Keluarga anda merancang percutian. Bahagian manakah yang menjadi tugas anda?",
        },
      },
      options: [
        {
          id: "oq-8-a",
          icon: "Smartphone",
          primaryTrait: "BU",
          secondaryTrait: "AN",
          i18n: {
            en: { label: "Packing the car so that everything fits" },
            ms: { label: "Susun barang dalam kereta supaya semuanya muat" },
          },
        },
        {
          id: "oq-8-b",
          icon: "ShieldCheck",
          primaryTrait: "SO",
          secondaryTrait: "AN",
          i18n: {
            en: { label: "Making sure everyone gets something they enjoy" },
            ms: { label: "Pastikan setiap orang dapat sesuatu yang mereka suka" },
          },
        },
        {
          id: "oq-8-c",
          icon: "Scale",
          primaryTrait: "AN",
          secondaryTrait: "SO",
          i18n: {
            en: { label: "Comparing the options and finding the catch" },
            ms: { label: "Bandingkan pilihan dan cari kelemahannya" },
          },
        },
        {
          id: "oq-8-d",
          icon: "Leaf",
          primaryTrait: "CR",
          secondaryTrait: "EN",
          i18n: {
            en: { label: "Finding a place none of us has heard of" },
            ms: { label: "Cari tempat yang tidak pernah kami dengar" },
          },
        },
      ],
    },
  ],
  // Every career gets the same weight budget (6 subject points, 6 trait points),
  // so no career outranks another just by having more or larger weights.
  careerWeights: {
    "semiconductor-engineer": {
      subjectWeights: {
        Science: 3,
        Mathematics: 2,
        "Computing & Tech": 1,
      },
      traitWeights: {
        AN: 3,
        BU: 2,
        CR: 1,
      },
    },
    "ai-data-scientist": {
      subjectWeights: {
        Mathematics: 3,
        "Computing & Tech": 2,
        Science: 1,
      },
      traitWeights: {
        AN: 3,
        CR: 2,
        BU: 1,
      },
    },
    "cybersecurity-analyst": {
      subjectWeights: {
        "Computing & Tech": 3,
        Mathematics: 2,
        Languages: 1,
      },
      traitWeights: {
        AN: 3,
        BU: 2,
        SO: 1,
      },
    },
    "software-cloud-engineer": {
      subjectWeights: {
        "Computing & Tech": 3,
        Mathematics: 2,
        "Art & Design": 1,
      },
      traitWeights: {
        BU: 3,
        CR: 2,
        AN: 1,
      },
    },
    "healthcare-nursing": {
      subjectWeights: {
        Science: 3,
        Languages: 2,
        Mathematics: 1,
      },
      traitWeights: {
        SO: 3,
        AN: 2,
        BU: 1,
      },
    },
    "islamic-fintech-specialist": {
      subjectWeights: {
        "Business & Economics": 3,
        Mathematics: 2,
        Languages: 1,
      },
      traitWeights: {
        AN: 3,
        EN: 2,
        SO: 1,
      },
    },
    "green-energy-engineer": {
      subjectWeights: {
        Science: 3,
        "Business & Economics": 2,
        "Art & Design": 1,
      },
      traitWeights: {
        CR: 2,
        EN: 2,
        BU: 2,
      },
    },
    "construction-project-manager": {
      subjectWeights: {
        "Art & Design": 3,
        Mathematics: 2,
        Science: 1,
      },
      traitWeights: {
        BU: 3,
        EN: 2,
        CR: 1,
      },
    },
    "data-analytics-bi": {
      subjectWeights: {
        Mathematics: 2,
        "Business & Economics": 2,
        "Computing & Tech": 2,
      },
      traitWeights: {
        AN: 3,
        SO: 2,
        CR: 1,
      },
    },
    "supply-chain-logistics": {
      subjectWeights: {
        "Business & Economics": 3,
        Languages: 2,
        Mathematics: 1,
      },
      traitWeights: {
        EN: 3,
        SO: 2,
        BU: 1,
      },
    },
  },
  matchReasonTemplates: {
    en: {
      twoSubjects:
        "Matches your love for {subject1} and {subject2}, plus your strength in {trait}.",
      oneSubject: "Builds on your interest in {subject1} and your {trait}.",
      traitOnly: "Strong fit for your {trait}.",
      traitPhrases: {
        AN: "analytical problem-solving",
        CR: "creative visual thinking",
        SO: "people-first empathy and communication",
        BU: "hands-on building mindset",
        EN: "initiative and leadership",
      },
      subjectLabels: {
        Mathematics: "Mathematics",
        Science: "Science",
        "Computing & Tech": "Computing & Tech",
        Languages: "Languages",
        "Art & Design": "Art & Design",
        "Business & Economics": "Business & Economics",
      },
    },
    ms: {
      twoSubjects:
        "Padan dengan minat anda dalam {subject1} dan {subject2}, serta kekuatan anda dalam {trait}.",
      oneSubject: "Membina asas minat anda dalam {subject1} serta {trait}.",
      traitOnly: "Sangat sesuai dengan {trait} anda.",
      traitPhrases: {
        AN: "penyelesaian masalah secara analitik",
        CR: "pemikiran kreatif dan visual",
        SO: "empati dan komunikasi mesra insan",
        BU: "semangat membina secara praktikal",
        EN: "inisiatif dan kepimpinan",
      },
      subjectLabels: {
        Mathematics: "Matematik",
        Science: "Sains",
        "Computing & Tech": "Pengkomputeran & Teknologi",
        Languages: "Bahasa",
        "Art & Design": "Seni & Reka Bentuk",
        "Business & Economics": "Perniagaan & Ekonomi",
      },
    },
  },
};
