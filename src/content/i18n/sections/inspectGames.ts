import type { Locale } from "@/content/schemas";
import type { GameCopy } from "@/features/practice/games/types";
import type { EventKind, Outcome } from "@/features/practice/inspect/engine";

/** Words both queue games share. */
interface InspectWords {
  flag: string;
  flagHint: string;
  scan: string;
  scansLeft: (count: number) => string;
  trust: (left: number) => string;
  safety: (left: number) => string;
  known: string;
  stranger: string;
  queue: string;
  sealed: string;
  hints: { idle: string; visitor: string; flag: string; scan: string };
  events: Record<EventKind, (name: string) => string>;
  outcomes: Record<Outcome, string>;
}

/** What one queue game adds. Rules are by part id. */
export interface InspectGameCopy extends GameCopy {
  gate: string;
  rules: Record<string, { name: string; rule: string; bad: string }>;
  allFine: string;
  words: string[];
  /** Small labels on the cards. */
  labels: Record<string, string>;
}

export const copy: Record<Locale, InspectWords> = {
  en: {
    flag: "Stop",
    flagHint: "Put it on the problem",
    scan: "Scan",
    scansLeft: (count) => `${count} left`,
    trust: (left) => `Trust: ${left} of 3 left`,
    safety: (left) => `Safety: ${left} of 3 left`,
    known: "Regular",
    stranger: "First visit",
    queue: "People waiting",
    sealed: "Locked. Scan it to look inside.",
    hints: {
      idle: "Check every card, then choose.",
      visitor: "Drop them at the door to let them in.",
      flag: "Now choose the card that breaks its rule.",
      scan: "Now choose a locked card.",
    },
    events: {
      welcomed: (name) => `${name} is in. Nothing wrong there.`,
      stopped: (name) => `Good catch. ${name} was stopped for the right reason.`,
      letIn: (name) => `${name} got in, and that was trouble.`,
      turnedAway: (name) => `${name} did nothing wrong and left upset.`,
      gaveUp: (name) => `The queue got too long. ${name} gave up.`,
      partFine: () => "That card is fine. Look again.",
      scanning: () => "Scanning. This takes a few seconds.",
      scanned: () => "The scan is done. Look at the card.",
    },
    outcomes: {
      welcomed: "Let in, rightly",
      stopped: "Stopped for the right reason",
      letIn: "You let trouble in",
      turnedAway: "You turned an honest person away",
      gaveUp: "Waited too long and gave up",
    },
  },
  ms: {
    flag: "Henti",
    flagHint: "Letak pada masalahnya",
    scan: "Imbas",
    scansLeft: (count) => `${count} lagi`,
    trust: (left) => `Kepercayaan: tinggal ${left} daripada 3`,
    safety: (left) => `Keselamatan: tinggal ${left} daripada 3`,
    known: "Biasa datang",
    stranger: "Kali pertama",
    queue: "Orang yang menunggu",
    sealed: "Berkunci. Imbas untuk melihat isinya.",
    hints: {
      idle: "Periksa setiap kad, kemudian buat pilihan.",
      visitor: "Letakkan di pintu untuk membenarkan masuk.",
      flag: "Sekarang pilih kad yang melanggar peraturannya.",
      scan: "Sekarang pilih kad yang berkunci.",
    },
    events: {
      welcomed: (name) => `${name} sudah masuk. Tiada masalah.`,
      stopped: (name) => `Tangkapan bagus. ${name} dihentikan atas sebab yang betul.`,
      letIn: (name) => `${name} berjaya masuk, dan itu membawa masalah.`,
      turnedAway: (name) => `${name} tidak bersalah dan pergi dengan kecewa.`,
      gaveUp: (name) => `Barisan terlalu panjang. ${name} berputus asa.`,
      partFine: () => "Kad itu tiada masalah. Lihat semula.",
      scanning: () => "Sedang mengimbas. Tunggu beberapa saat.",
      scanned: () => "Imbasan selesai. Lihat kad itu.",
    },
    outcomes: {
      welcomed: "Dibenarkan masuk, dan itu betul",
      stopped: "Dihentikan atas sebab yang betul",
      letIn: "Anda membenarkan masalah masuk",
      turnedAway: "Anda menolak orang yang jujur",
      gaveUp: "Terlalu lama menunggu lalu berputus asa",
    },
  },
};

export const cyber: Record<Locale, InspectGameCopy> = {
  en: {
    subtitle: "You guard the door to a company's network. Not everyone is who they say.",
    intro:
      "Let a fake in and the company is hacked. Block real staff and nobody can work. You decide, one visitor at a time.",
    length: "Three rounds, about 6 minutes",
    briefings: [
      {
        rule: "Trust the evidence, not the story",
        text: "Check the address and the file. Anyone can write a friendly message, or an urgent one.",
      },
      {
        rule: "Nobody can be in two places",
        text: "Now you also see the last two sign-ins. If the trip between them is impossible, the password was stolen.",
      },
      {
        rule: "Only three scans",
        text: "Some files are locked, and you cannot scan them all. Regulars with a locked file have always been safe. Strangers might not be.",
      },
    ],
    lost: {
      title: "The network is shut down",
      text: "Either too much trouble got in, or too many real people were kept out. Try again with a new queue.",
    },
    resultsIntro: "Everyone who came to your door.",
    end: {
      title: "The network is safe",
      verdicts: {
        1: "You held the line, with some gaps. Next time, read the whole address letter by letter.",
        2: "Sharp eyes. Only a few slipped past you.",
        3: "Excellent. Strict with fakes, fair to everyone else.",
      },
    },
    gate: "Let in",
    rules: {
      sender: {
        name: "Address",
        rule: "Must end with @bintang.my",
        bad: "The address only looked like the company's. Attackers swap one letter, or add a word.",
      },
      file: {
        name: "File",
        rule: "No programs: .exe or .bat",
        bad: "The file was a program. A name like photo.png.exe hides its real ending, which is the last one.",
      },
      login: {
        name: "Last two sign-ins",
        rule: "The trip must be possible",
        bad: "Nobody travels that far that fast. Two people were using the same password.",
      },
      locked: {
        name: "Locked file",
        rule: "Scan it, or judge the person",
        bad: "The locked file hid a virus. Locking a file is a common way past security checks.",
      },
    },
    allFine: "Every card followed its rule. Urgent or friendly words prove nothing either way.",
    words: [
      "Please hurry, the boss is waiting!",
      "Hi! Just the usual.",
      "Open it now or lose your account!",
      "Thanks for helping me yesterday.",
      "I'm from the IT team.",
      "Sorry, it's my first day here.",
    ],
    labels: { minutes: "min later", hours: "h later", clean: "Clean", virus: "Virus found" },
  },
  ms: {
    subtitle: "Anda menjaga pintu rangkaian syarikat. Bukan semua orang seperti yang didakwa.",
    intro:
      "Benarkan yang palsu, syarikat digodam. Sekat kakitangan sebenar, tiada siapa boleh bekerja. Anda yang menentukan, seorang demi seorang.",
    length: "Tiga pusingan, kira-kira 6 minit",
    briefings: [
      {
        rule: "Percaya bukti, bukan cerita",
        text: "Periksa alamat dan fail. Sesiapa sahaja boleh menulis mesej yang mesra atau mendesak.",
      },
      {
        rule: "Tiada siapa berada di dua tempat",
        text: "Kini anda juga melihat dua log masuk terakhir. Jika perjalanan itu mustahil, kata laluan telah dicuri.",
      },
      {
        rule: "Hanya tiga imbasan",
        text: "Sesetengah fail berkunci, dan anda tidak boleh mengimbas semuanya. Orang yang biasa datang dengan fail berkunci sentiasa selamat. Orang baharu belum tentu.",
      },
    ],
    lost: {
      title: "Rangkaian ditutup",
      text: "Sama ada terlalu banyak masalah masuk, atau terlalu ramai orang sebenar disekat. Cuba lagi dengan barisan baharu.",
    },
    resultsIntro: "Semua orang yang datang ke pintu anda.",
    end: {
      title: "Rangkaian selamat",
      verdicts: {
        1: "Anda bertahan, tetapi ada kelemahan. Lain kali, baca seluruh alamat huruf demi huruf.",
        2: "Mata yang tajam. Hanya beberapa yang terlepas.",
        3: "Cemerlang. Tegas dengan yang palsu, adil kepada yang lain.",
      },
    },
    gate: "Benarkan",
    rules: {
      sender: {
        name: "Alamat",
        rule: "Mesti berakhir dengan @bintang.my",
        bad: "Alamat itu hanya kelihatan seperti alamat syarikat. Penggodam menukar satu huruf, atau menambah perkataan.",
      },
      file: {
        name: "Fail",
        rule: "Tiada program: .exe atau .bat",
        bad: "Fail itu ialah program. Nama seperti photo.png.exe menyembunyikan penghujung sebenar, iaitu yang terakhir.",
      },
      login: {
        name: "Dua log masuk terakhir",
        rule: "Perjalanan mesti munasabah",
        bad: "Tiada siapa boleh pergi sejauh itu sepantas itu. Dua orang menggunakan kata laluan yang sama.",
      },
      locked: {
        name: "Fail berkunci",
        rule: "Imbas, atau nilai orangnya",
        bad: "Fail berkunci itu menyembunyikan virus. Mengunci fail ialah cara biasa untuk melepasi pemeriksaan.",
      },
    },
    allFine:
      "Setiap kad mematuhi peraturannya. Kata-kata mendesak atau mesra tidak membuktikan apa-apa.",
    words: [
      "Cepat sikit, bos sedang menunggu!",
      "Hai! Macam biasa sahaja.",
      "Buka sekarang atau akaun anda hilang!",
      "Terima kasih kerana membantu semalam.",
      "Saya daripada pasukan IT.",
      "Maaf, ini hari pertama saya.",
    ],
    labels: {
      minutes: "minit kemudian",
      hours: "jam kemudian",
      clean: "Selamat",
      virus: "Virus dijumpai",
    },
  },
};

export const fintech: Record<Locale, InspectGameCopy> = {
  en: {
    subtitle: "You approve funding at an Islamic digital bank. Good ideas in, bad deals out.",
    intro:
      "People come to your bank for money to grow a business. An Islamic bank shares the risk and does not charge interest, so you check every deal.",
    length: "Three rounds, about 6 minutes",
    briefings: [
      {
        rule: "Check the business and the deal",
        text: "The bank cannot fund gambling or alcohol, and it cannot earn interest. Sharing profit, reselling and renting are fine.",
      },
      {
        rule: "Know who you are dealing with",
        text: "Now compare the ID photo with the person. Clothes and glasses can change. The person cannot.",
      },
      {
        rule: "Follow the money",
        text: "Some people will not say where their money comes from, and you only have three scans. Regulars have always been fine. Strangers might not be.",
      },
    ],
    lost: {
      title: "The Shariah committee steps in",
      text: "Either too many bad deals went through, or too many honest people were refused. Try again with new customers.",
    },
    resultsIntro: "Everyone who asked your bank for money.",
    end: {
      title: "The books are clean",
      verdicts: {
        1: "The bank survived, but some deals need a second look. Always ask how the bank earns.",
        2: "Good judgement. Only a few deals went the wrong way.",
        3: "Excellent. Fair to honest people, firm about the rules.",
      },
    },
    gate: "Approve",
    rules: {
      business: {
        name: "Business",
        rule: "No gambling, no alcohol",
        bad: "An Islamic bank cannot put money into gambling or alcohol, however well it pays.",
      },
      deal: {
        name: "How the bank earns",
        rule: "No interest",
        bad: "Money that grows just because time passes is interest, called riba. Earning more when a customer pays late is not allowed either.",
      },
      id: {
        name: "ID card",
        rule: "Must be the same person",
        bad: "The photo showed somebody else. Checking identity stops stolen names from being used.",
      },
      money: {
        name: "Source of the money",
        rule: "Scan it, or judge the person",
        bad: "Many payments just under a reporting limit is a classic way to hide dirty money.",
      },
    },
    allFine: "Every card followed its rule. A nervous or noisy customer can still be honest.",
    words: [
      "This will make us both rich!",
      "It's a family business.",
      "I need it today. Please!",
      "My friends all use this bank.",
      "No questions, okay?",
      "I've planned this for two years.",
    ],
    labels: {
      cafe: "Cafe",
      farm: "Farm",
      books: "Bookshop",
      clothes: "Clothes shop",
      repair: "Repair shop",
      casino: "Online casino",
      bar: "Bar",
      share: "The bank takes {n}% of the profit",
      resale: "The bank buys it and resells it for {n}% more, once",
      lease: "The bank owns it and rents it out",
      interest: "The debt grows {n}% every month",
      lateInterest: "The bank earns {n}% more if you pay late",
      samePerson: "The photo matches",
      otherPerson: "The photo shows somebody else",
      split: "12 payments of RM 9,900",
      savings: "Savings from a salary",
    },
  },
  ms: {
    subtitle: "Anda meluluskan dana di bank digital Islam. Idea baik masuk, urusan buruk keluar.",
    intro:
      "Orang datang ke bank anda untuk mendapatkan modal perniagaan. Bank Islam berkongsi risiko dan tidak mengenakan faedah, jadi anda memeriksa setiap urusan.",
    length: "Tiga pusingan, kira-kira 6 minit",
    briefings: [
      {
        rule: "Periksa perniagaan dan urusannya",
        text: "Bank tidak boleh membiayai judi atau arak, dan tidak boleh mengambil faedah. Berkongsi untung, menjual semula dan menyewa dibenarkan.",
      },
      {
        rule: "Kenali pelanggan anda",
        text: "Sekarang bandingkan gambar kad pengenalan dengan orangnya. Pakaian dan cermin mata boleh berubah. Orangnya tidak.",
      },
      {
        rule: "Jejaki wang itu",
        text: "Sesetengah orang tidak mahu memberitahu punca wang mereka, dan anda hanya ada tiga imbasan. Pelanggan biasa sentiasa baik. Orang baharu belum tentu.",
      },
    ],
    lost: {
      title: "Jawatankuasa Syariah mengambil alih",
      text: "Sama ada terlalu banyak urusan buruk diluluskan, atau terlalu ramai orang jujur ditolak. Cuba lagi dengan pelanggan baharu.",
    },
    resultsIntro: "Semua orang yang memohon dana daripada bank anda.",
    end: {
      title: "Akaun bank bersih",
      verdicts: {
        1: "Bank bertahan, tetapi beberapa urusan perlu disemak semula. Sentiasa tanya bagaimana bank mendapat untung.",
        2: "Pertimbangan yang baik. Hanya beberapa urusan tersilap.",
        3: "Cemerlang. Adil kepada yang jujur, tegas tentang peraturan.",
      },
    },
    gate: "Luluskan",
    rules: {
      business: {
        name: "Perniagaan",
        rule: "Tiada judi, tiada arak",
        bad: "Bank Islam tidak boleh melabur dalam judi atau arak, walau setinggi mana pulangannya.",
      },
      deal: {
        name: "Cara bank mendapat untung",
        rule: "Tiada faedah",
        bad: "Wang yang bertambah hanya kerana masa berlalu ialah faedah, atau riba. Mengambil untung apabila pelanggan lewat membayar juga tidak dibenarkan.",
      },
      id: {
        name: "Kad pengenalan",
        rule: "Mesti orang yang sama",
        bad: "Gambar itu menunjukkan orang lain. Semakan identiti menghalang nama curi daripada digunakan.",
      },
      money: {
        name: "Punca wang",
        rule: "Imbas, atau nilai orangnya",
        bad: "Banyak bayaran sedikit di bawah had laporan ialah cara biasa untuk menyembunyikan wang haram.",
      },
    },
    allFine:
      "Setiap kad mematuhi peraturannya. Pelanggan yang gelisah atau bising masih boleh jujur.",
    words: [
      "Ini akan buat kita berdua kaya!",
      "Ini perniagaan keluarga.",
      "Saya perlukannya hari ini. Tolonglah!",
      "Semua kawan saya guna bank ini.",
      "Jangan banyak tanya, boleh?",
      "Saya rancang ini selama dua tahun.",
    ],
    labels: {
      cafe: "Kafe",
      farm: "Ladang",
      books: "Kedai buku",
      clothes: "Kedai pakaian",
      repair: "Kedai baiki",
      casino: "Kasino dalam talian",
      bar: "Bar arak",
      share: "Bank mengambil {n}% daripada keuntungan",
      resale: "Bank membelinya dan menjual semula {n}% lebih, sekali sahaja",
      lease: "Bank memilikinya dan menyewakannya",
      interest: "Hutang bertambah {n}% setiap bulan",
      lateInterest: "Bank mendapat {n}% lebih jika anda lewat membayar",
      samePerson: "Gambar sepadan",
      otherPerson: "Gambar menunjukkan orang lain",
      split: "12 bayaran RM 9,900",
      savings: "Simpanan daripada gaji",
    },
  },
};
