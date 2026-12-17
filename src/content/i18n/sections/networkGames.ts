import type { Locale } from "@/content/schemas";
import type { GameCopy } from "@/features/practice/games/types";
import type { EventKind, Reason, TroubleKind } from "@/features/practice/network/engine";

type Events = Partial<Record<EventKind, (name: string) => string>>;

/** Words the three map games share. */
interface NetworkWords {
  idle: string;
  pickNode: string;
  pad: string;
  money: (amount: number) => string;
  lives: (left: number) => string;
  limit: (percent: number) => string;
  seconds: (seconds: number) => string;
  home: (name: string, served: number, demand: number) => string;
  building: (name: string) => string;
  gives: (output: number) => string;
  stores: (amount: number) => string;
  neverDark: string;
  wentDark: (times: number) => string;
  fine: string;
  events: Record<
    "newHome" | "short" | "outage" | "linked" | "upgraded" | "built" | "overLimit",
    (name: string) => string
  >;
}

/** What one map game adds. */
export interface NetworkGameCopy extends GameCopy {
  map: string;
  places: string[];
  buildings: Record<string, { name: string; hint: string }>;
  troubles: Partial<Record<TroubleKind, string>>;
  events: Events;
  reasons: Record<Reason, string>;
  /** The round that limits dirty output. */
  limit?: { name: string; good: string; bad: string; why: string };
}

/** Made-up towns, one for each spot on the map. */
const PLACES = [
  "Melur",
  "Baiduri",
  "Damai",
  "Cempaka",
  "Kenanga",
  "Seroja",
  "Mawar",
  "Delima",
  "Intan",
  "Permata",
  "Angsana",
  "Meranti",
  "Cengal",
  "Bayu",
  "Suria",
];

export const copy: Record<Locale, NetworkWords> = {
  en: {
    idle: "Drag from one place to another to link them.",
    pickNode: "Now choose where the link goes. The number is the price.",
    pad: "Empty plot",
    money: (amount) => `Money: ${amount}`,
    lives: (left) => `${left} of 3 chances left`,
    limit: (percent) => `Carbon limit: ${percent}% used`,
    seconds: (seconds) => `${seconds} s`,
    home: (name, served, demand) => `${name} gets ${served} of the ${demand} it needs`,
    building: (name) => name,
    gives: (output) => `gives ${output}`,
    stores: (amount) => `holds ${amount}`,
    neverDark: "Always supplied",
    wentDark: (times) => (times === 1 ? "Cut off once" : `Cut off ${times} times`),
    fine: "It got what it needed all the way through.",
    events: {
      newHome: (name) => `${name} wants to join. Link it up!`,
      short: (name) => `${name} is not getting enough.`,
      outage: (name) => `${name} went dark. That costs one chance.`,
      linked: (name) => `Linked to ${name}. Link the same two again to make it stronger.`,
      upgraded: (name) => `The link to ${name} now carries more.`,
      built: (name) => `${name} is ready. Link it to the network.`,
      overLimit: () => "The carbon limit is passed. That costs one chance.",
    },
  },
  ms: {
    idle: "Seret dari satu tempat ke tempat lain untuk menyambungkannya.",
    pickNode: "Sekarang pilih hujung sambungan. Nombor itu ialah harganya.",
    pad: "Tapak kosong",
    money: (amount) => `Wang: ${amount}`,
    lives: (left) => `Tinggal ${left} daripada 3 peluang`,
    limit: (percent) => `Had karbon: ${percent}% digunakan`,
    seconds: (seconds) => `${seconds} s`,
    home: (name, served, demand) => `${name} mendapat ${served} daripada ${demand} yang diperlukan`,
    building: (name) => name,
    gives: (output) => `memberi ${output}`,
    stores: (amount) => `muat ${amount}`,
    neverDark: "Sentiasa dibekalkan",
    wentDark: (times) => `Terputus ${times} kali`,
    fine: "Ia mendapat semua yang diperlukan sepanjang masa.",
    events: {
      newHome: (name) => `${name} mahu menyertai. Sambungkan!`,
      short: (name) => `${name} tidak mendapat bekalan yang cukup.`,
      outage: (name) => `${name} terputus. Anda hilang satu peluang.`,
      linked: (name) =>
        `Disambung ke ${name}. Sambung dua tempat yang sama sekali lagi untuk menguatkannya.`,
      upgraded: (name) => `Sambungan ke ${name} kini membawa lebih banyak.`,
      built: (name) => `${name} sudah siap. Sambungkan ke rangkaian.`,
      overLimit: () => "Had karbon dilepasi. Anda hilang satu peluang.",
    },
  },
};

export const cloud: Record<Locale, NetworkGameCopy> = {
  en: {
    subtitle: "You run the cloud behind a popular app. Every town must stay online.",
    intro:
      "More people open your app every minute. Lay the cables, add servers and spend wisely, because users will not wait for a slow app.",
    length: "Three rounds, about 5 minutes",
    briefings: [
      {
        rule: "Grow with your users",
        text: "Link every town to the data centre. Towns can pass data on, so you don't need a cable from the centre to each one.",
      },
      {
        rule: "Going viral",
        text: "Now a town can suddenly need far more than usual. You get a warning first, so make its cables stronger in time.",
      },
      {
        rule: "Plan for failure",
        text: "Data centres and servers can crash. If everything depends on one building, everything goes down with it.",
      },
    ],
    lost: {
      title: "The app is down",
      text: "Too many towns were cut off, and users are leaving. Try again on a new map.",
    },
    resultsIntro: "Every town that used your app.",
    end: {
      title: "The app stayed online",
      verdicts: {
        1: "It held, but users noticed. Watch for red cables, and widen them before the rush.",
        2: "A solid network. Only a few towns had a bad moment.",
        3: "Excellent. Nobody even knew there was a crash.",
      },
    },
    map: "Map of your network",
    places: PLACES,
    buildings: {
      centre: { name: "Data centre", hint: "" },
      server: { name: "Server", hint: "Choose an empty plot. Close to busy towns is best." },
    },
    troubles: { spike: "Viral", crash: "Crash" },
    events: {
      spikeWarning: (name) => `${name} is about to go viral. Make its cables stronger!`,
      spike: (name) => `${name} has gone viral!`,
      crashWarning: (name) => `${name} is overheating and may crash. Is there another source?`,
      crash: (name) => `${name} has crashed!`,
    },
    reasons: {
      noRoute: "It had no cable to a working server.",
      linkFull: "The cables on the way were full. A red cable needs to be made stronger.",
      noSupply: "All servers were busy. More users need more servers.",
      trouble:
        "The servers that were left could not cope. Engineers keep spare capacity for a day like this.",
    },
  },
  ms: {
    subtitle: "Anda mengurus awan untuk aplikasi popular. Setiap pekan mesti kekal dalam talian.",
    intro:
      "Semakin ramai orang membuka aplikasi anda setiap minit. Pasang kabel, tambah pelayan dan berbelanja dengan bijak, kerana pengguna tidak akan menunggu aplikasi yang perlahan.",
    length: "Tiga pusingan, kira-kira 5 minit",
    briefings: [
      {
        rule: "Berkembang bersama pengguna",
        text: "Sambungkan setiap pekan ke pusat data. Pekan boleh menghantar data seterusnya, jadi tidak semua memerlukan kabel terus dari pusat.",
      },
      {
        rule: "Menjadi tular",
        text: "Kini sebuah pekan boleh tiba-tiba memerlukan jauh lebih banyak. Anda diberi amaran dahulu, jadi kuatkan kabelnya tepat pada masanya.",
      },
      {
        rule: "Bersedia untuk kegagalan",
        text: "Pusat data dan pelayan boleh rosak. Jika semuanya bergantung pada satu bangunan, semuanya akan terputus.",
      },
    ],
    lost: {
      title: "Aplikasi tergendala",
      text: "Terlalu banyak pekan terputus, dan pengguna mula pergi. Cuba lagi pada peta baharu.",
    },
    resultsIntro: "Setiap pekan yang menggunakan aplikasi anda.",
    end: {
      title: "Aplikasi kekal dalam talian",
      verdicts: {
        1: "Ia bertahan, tetapi pengguna perasan. Perhatikan kabel merah, dan kuatkannya sebelum sibuk.",
        2: "Rangkaian yang kukuh. Hanya beberapa pekan terganggu seketika.",
        3: "Cemerlang. Tiada siapa pun sedar ada kerosakan.",
      },
    },
    map: "Peta rangkaian anda",
    places: PLACES,
    buildings: {
      centre: { name: "Pusat data", hint: "" },
      server: {
        name: "Pelayan",
        hint: "Pilih tapak kosong. Berdekatan pekan yang sibuk lebih baik.",
      },
    },
    troubles: { spike: "Tular", crash: "Rosak" },
    events: {
      spikeWarning: (name) => `${name} bakal tular. Kuatkan kabelnya!`,
      spike: (name) => `${name} sudah tular!`,
      crashWarning: (name) => `${name} terlalu panas dan mungkin rosak. Ada sumber lain?`,
      crash: (name) => `${name} sudah rosak!`,
    },
    reasons: {
      noRoute: "Tiada kabel ke pelayan yang berfungsi.",
      linkFull: "Kabel di sepanjang laluan sudah penuh. Kabel merah perlu dikuatkan.",
      noSupply: "Semua pelayan sibuk. Lebih ramai pengguna memerlukan lebih banyak pelayan.",
      trouble:
        "Pelayan yang tinggal tidak mampu menampung. Jurutera menyimpan kapasiti lebihan untuk hari seperti ini.",
    },
  },
};

export const logistics: Record<Locale, NetworkGameCopy> = {
  en: {
    subtitle: "You move goods from the port to every town. Empty shelves are your problem.",
    intro:
      "Containers arrive, towns are waiting, and roads cost money. Plan the routes, stock up before the festival, and never trust a single road.",
    length: "Three rounds, about 5 minutes",
    briefings: [
      {
        rule: "Find the shortest routes",
        text: "Link every town to the port. Lorries can drive on through a town, so one good road can serve several.",
      },
      {
        rule: "The festival rush",
        text: "Before a festival, every town wants more at once. A warehouse fills up on quiet days and helps on busy ones.",
      },
      {
        rule: "Always have another way",
        text: "Heavy rain will flood your busiest road. You get a warning, so give the towns behind it a second route.",
      },
    ],
    lost: {
      title: "The shelves are empty",
      text: "Too many towns ran out of goods. Try again on a new map.",
    },
    resultsIntro: "Every town that waited for your lorries.",
    end: {
      title: "Every delivery arrived",
      verdicts: {
        1: "The goods got there, mostly. Look one step ahead, at the next rush or flood.",
        2: "Good planning. Only a few shelves were empty.",
        3: "Excellent. Full shelves, even during a flood.",
      },
    },
    map: "Map of your routes",
    places: PLACES,
    buildings: {
      port: { name: "Port", hint: "" },
      depot: { name: "Supplier", hint: "Choose an empty plot. It sends out goods of its own." },
      warehouse: {
        name: "Warehouse",
        hint: "Choose an empty plot. It fills with goods nobody needs yet.",
      },
    },
    troubles: { rush: "Festival", blocked: "Flood" },
    events: {
      rushWarning: () => "A festival is coming. Every town will want more!",
      rush: () => "The festival is here. Every town wants more!",
      blockedWarning: () => "Your busiest road will flood soon. Build another way round!",
      blocked: () => "The road is flooded. Nothing gets through.",
    },
    reasons: {
      noRoute: "No road led to it from the port or a supplier.",
      linkFull: "The roads on the way were full. A red road needs to be made wider.",
      noSupply: "There were not enough goods. More towns need more suppliers.",
      trouble: "The plan had no reserve. A second road or a full warehouse would have helped.",
    },
  },
  ms: {
    subtitle:
      "Anda menghantar barang dari pelabuhan ke setiap pekan. Rak kosong ialah masalah anda.",
    intro:
      "Kontena tiba, pekan menunggu, dan jalan memerlukan wang. Rancang laluan, tambah stok sebelum perayaan, dan jangan bergantung pada satu jalan sahaja.",
    length: "Tiga pusingan, kira-kira 5 minit",
    briefings: [
      {
        rule: "Cari laluan terpendek",
        text: "Sambungkan setiap pekan ke pelabuhan. Lori boleh terus melalui sebuah pekan, jadi satu jalan yang baik boleh melayani beberapa pekan.",
      },
      {
        rule: "Kesibukan perayaan",
        text: "Sebelum perayaan, semua pekan mahukan lebih banyak serentak. Gudang diisi pada hari biasa dan membantu pada hari sibuk.",
      },
      {
        rule: "Sentiasa ada jalan lain",
        text: "Hujan lebat akan membanjiri jalan anda yang paling sibuk. Anda diberi amaran, jadi sediakan laluan kedua untuk pekan di hujungnya.",
      },
    ],
    lost: {
      title: "Rak sudah kosong",
      text: "Terlalu banyak pekan kehabisan barang. Cuba lagi pada peta baharu.",
    },
    resultsIntro: "Setiap pekan yang menunggu lori anda.",
    end: {
      title: "Semua penghantaran tiba",
      verdicts: {
        1: "Kebanyakan barang tiba. Fikir selangkah ke hadapan, tentang kesibukan atau banjir seterusnya.",
        2: "Perancangan yang baik. Hanya beberapa rak kosong.",
        3: "Cemerlang. Rak penuh, walaupun ketika banjir.",
      },
    },
    map: "Peta laluan anda",
    places: PLACES,
    buildings: {
      port: { name: "Pelabuhan", hint: "" },
      depot: { name: "Pembekal", hint: "Pilih tapak kosong. Ia menghantar barangnya sendiri." },
      warehouse: {
        name: "Gudang",
        hint: "Pilih tapak kosong. Ia menyimpan barang yang belum diperlukan.",
      },
    },
    troubles: { rush: "Perayaan", blocked: "Banjir" },
    events: {
      rushWarning: () => "Perayaan semakin hampir. Semua pekan akan mahukan lebih banyak!",
      rush: () => "Perayaan sudah tiba. Semua pekan mahukan lebih banyak!",
      blockedWarning: () => "Jalan anda yang paling sibuk akan banjir. Bina jalan lain!",
      blocked: () => "Jalan itu dinaiki air. Tiada apa boleh lalu.",
    },
    reasons: {
      noRoute: "Tiada jalan ke situ dari pelabuhan atau pembekal.",
      linkFull: "Jalan di sepanjang laluan sudah penuh. Jalan merah perlu dilebarkan.",
      noSupply: "Barang tidak mencukupi. Lebih banyak pekan memerlukan lebih ramai pembekal.",
      trouble: "Tiada simpanan dalam rancangan. Jalan kedua atau gudang yang penuh pasti membantu.",
    },
  },
};

export const energy: Record<Locale, NetworkGameCopy> = {
  en: {
    subtitle: "You run a green power grid. The sun sets, but the lights must stay on.",
    intro:
      "Solar power is clean and cheap, until it gets dark. Mix sun, wind and batteries to keep every town lit.",
    length: "Three rounds, about 5 minutes",
    briefings: [
      {
        rule: "Power every town",
        text: "Link every town to the solar farm. Build more panels before the towns need more than you make.",
      },
      {
        rule: "Night falls",
        text: "Solar panels make nothing at night. A battery fills up by day, if you make more than the towns use. Wind blows all the time.",
      },
      {
        rule: "Storms, and an easy way out",
        text: "Storm clouds block most of the sun. A gas plant always works, but it fills up your carbon limit. Going over costs a chance.",
      },
    ],
    lost: {
      title: "The grid is down",
      text: "Too many blackouts, or too much carbon. Try again on a new map.",
    },
    resultsIntro: "Every town on your grid.",
    end: {
      title: "The lights stayed on",
      verdicts: {
        1: "The grid survived. Next time, fill your batteries well before sunset.",
        2: "Well balanced. Only a few towns had to find their candles.",
        3: "Excellent. Clean power, day and night.",
      },
    },
    map: "Map of your power grid",
    places: PLACES,
    buildings: {
      solar: { name: "Solar farm", hint: "Choose an empty plot. It makes nothing in the dark." },
      wind: {
        name: "Wind turbine",
        hint: "Choose an empty plot. It gives a little, all the time.",
      },
      battery: { name: "Battery", hint: "Choose an empty plot. It stores what nobody is using." },
      gas: { name: "Gas plant", hint: "Choose an empty plot. Strong, but it uses up your limit." },
    },
    troubles: { night: "Night", storm: "Storm" },
    events: {
      nightWarning: () => "The sun will set soon. Are your batteries full?",
      night: () => "It is dark. Solar panels have stopped.",
      stormWarning: () => "Storm clouds are coming. Solar power will drop.",
      storm: () => "The storm is here. Panels make very little.",
    },
    reasons: {
      noRoute: "No power line reached it.",
      linkFull: "The lines on the way were full. A red line needs to be made stronger.",
      noSupply: "The towns used more than you made. Build before they grow.",
      trouble:
        "The sun was gone and there was too little stored. Batteries only fill when you make more than you use.",
    },
    limit: {
      name: "Carbon limit",
      good: "Stayed under it",
      bad: "Went over it",
      why: "Gas is the quick fix that engineers want to need less each year. Malaysia aims for net zero by 2050.",
    },
  },
  ms: {
    subtitle:
      "Anda mengurus grid tenaga hijau. Matahari terbenam, tetapi lampu mesti terus menyala.",
    intro:
      "Tenaga suria bersih dan murah, sehinggalah hari gelap. Gabungkan matahari, angin dan bateri supaya setiap pekan terus bercahaya.",
    length: "Tiga pusingan, kira-kira 5 minit",
    briefings: [
      {
        rule: "Bekalkan kuasa ke setiap pekan",
        text: "Sambungkan setiap pekan ke ladang suria. Bina lebih banyak panel sebelum pekan memerlukan lebih daripada yang anda hasilkan.",
      },
      {
        rule: "Malam menjelang",
        text: "Panel suria tidak menghasilkan apa-apa pada waktu malam. Bateri diisi pada siang hari jika ada lebihan. Angin pula bertiup sepanjang masa.",
      },
      {
        rule: "Ribut, dan jalan mudah",
        text: "Awan ribut menghalang cahaya matahari. Loji gas sentiasa berfungsi, tetapi ia mengisi had karbon anda. Melepasi had menghilangkan satu peluang.",
      },
    ],
    lost: {
      title: "Grid terputus",
      text: "Terlalu banyak bekalan terputus, atau terlalu banyak karbon. Cuba lagi pada peta baharu.",
    },
    resultsIntro: "Setiap pekan dalam grid anda.",
    end: {
      title: "Lampu terus menyala",
      verdicts: {
        1: "Grid bertahan. Lain kali, isi bateri jauh sebelum matahari terbenam.",
        2: "Seimbang. Hanya beberapa pekan perlu mencari lilin.",
        3: "Cemerlang. Tenaga bersih, siang dan malam.",
      },
    },
    map: "Peta grid kuasa anda",
    places: PLACES,
    buildings: {
      solar: { name: "Ladang suria", hint: "Pilih tapak kosong. Ia tidak berfungsi dalam gelap." },
      wind: {
        name: "Turbin angin",
        hint: "Pilih tapak kosong. Ia memberi sedikit, sepanjang masa.",
      },
      battery: {
        name: "Bateri",
        hint: "Pilih tapak kosong. Ia menyimpan kuasa yang tidak digunakan.",
      },
      gas: { name: "Loji gas", hint: "Pilih tapak kosong. Kuat, tetapi menggunakan had anda." },
    },
    troubles: { night: "Malam", storm: "Ribut" },
    events: {
      nightWarning: () => "Matahari akan terbenam. Adakah bateri anda penuh?",
      night: () => "Hari sudah gelap. Panel suria berhenti.",
      stormWarning: () => "Awan ribut semakin hampir. Tenaga suria akan menurun.",
      storm: () => "Ribut sudah tiba. Panel menghasilkan sedikit sahaja.",
    },
    reasons: {
      noRoute: "Tiada talian kuasa sampai ke situ.",
      linkFull: "Talian di sepanjang laluan sudah penuh. Talian merah perlu dikuatkan.",
      noSupply: "Pekan menggunakan lebih daripada yang dihasilkan. Bina sebelum ia berkembang.",
      trouble:
        "Matahari tiada dan simpanan terlalu sedikit. Bateri hanya diisi apabila anda menghasilkan lebih daripada yang digunakan.",
    },
    limit: {
      name: "Had karbon",
      good: "Tidak melepasi had",
      bad: "Melepasi had",
      why: "Gas ialah penyelesaian pantas yang mahu dikurangkan oleh jurutera setiap tahun. Malaysia menyasarkan sifar bersih menjelang 2050.",
    },
  },
};
