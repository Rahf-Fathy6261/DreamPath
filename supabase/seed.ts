import { createClient } from "@supabase/supabase-js";

interface SeedUser {
  email: string;
  password: string;
  username: string;
  avatarChar: string;
  educationLevel: "Form 1" | "Form 2" | "Form 3" | "Form 4" | "Form 5";
  favouriteSubjects: string[];
  activeCareerId: string;
  totalXp: number;
  simulatedSalary: number;
  leaderboardOptIn: boolean;
  isDemoSeed: boolean;
}

const DEMO_PASSWORD = process.env.NEXT_PUBLIC_DEMO_PASSWORD || "DemoStudent123!";

const SEED_USERS: SeedUser[] = [
  {
    email: process.env.NEXT_PUBLIC_DEMO_EMAIL || "demo.student@dreampath.example",
    password: DEMO_PASSWORD,
    username: "Demo Student",
    avatarChar: "D",
    educationLevel: "Form 2",
    favouriteSubjects: ["Mathematics", "Computing & Tech"],
    activeCareerId: "software-cloud-engineer",
    totalXp: 0,
    simulatedSalary: 1260,
    leaderboardOptIn: false,
    isDemoSeed: false,
  },
  {
    email: "tester.form1@dreampath.example",
    password: DEMO_PASSWORD,
    username: "Student A (F1)",
    avatarChar: "A",
    educationLevel: "Form 1",
    favouriteSubjects: ["Science", "Languages"],
    activeCareerId: "healthcare-nursing",
    totalXp: 0,
    simulatedSalary: 840,
    leaderboardOptIn: false,
    isDemoSeed: false,
  },
  {
    email: "tester.form2@dreampath.example",
    password: DEMO_PASSWORD,
    username: "Student B (F2)",
    avatarChar: "B",
    educationLevel: "Form 2",
    favouriteSubjects: ["Mathematics", "Computing & Tech"],
    activeCareerId: "software-cloud-engineer",
    totalXp: 0,
    simulatedSalary: 1260,
    leaderboardOptIn: false,
    isDemoSeed: false,
  },
  {
    email: "tester.form3@dreampath.example",
    password: DEMO_PASSWORD,
    username: "Student C (F3)",
    avatarChar: "C",
    educationLevel: "Form 3",
    favouriteSubjects: ["Art & Design", "Business & Economics"],
    activeCareerId: "data-analytics-bi",
    totalXp: 0,
    simulatedSalary: 1050,
    leaderboardOptIn: false,
    isDemoSeed: false,
  },
  {
    email: "seed.pixel_aiman@dreampath.example",
    password: DEMO_PASSWORD,
    username: "@pixel_aiman",
    avatarChar: "A",
    educationLevel: "Form 3",
    favouriteSubjects: ["Mathematics", "Computing & Tech"],
    activeCareerId: "software-cloud-engineer",
    totalXp: 1420,
    simulatedSalary: 2680,
    leaderboardOptIn: true,
    isDemoSeed: true,
  },
  {
    email: "seed.nurul_lex@dreampath.example",
    password: DEMO_PASSWORD,
    username: "@nurul_fin",
    avatarChar: "N",
    educationLevel: "Form 3",
    favouriteSubjects: ["Languages", "Business & Economics"],
    activeCareerId: "islamic-fintech-specialist",
    totalXp: 1310,
    simulatedSalary: 2510,
    leaderboardOptIn: true,
    isDemoSeed: true,
  },
  {
    email: "seed.dr_farah@dreampath.example",
    password: DEMO_PASSWORD,
    username: "@nurse_farah",
    avatarChar: "F",
    educationLevel: "Form 2",
    favouriteSubjects: ["Science", "Mathematics"],
    activeCareerId: "healthcare-nursing",
    totalXp: 1240,
    simulatedSalary: 2080,
    leaderboardOptIn: true,
    isDemoSeed: true,
  },
  {
    email: "seed.ux_mei@dreampath.example",
    password: DEMO_PASSWORD,
    username: "@data_mei",
    avatarChar: "M",
    educationLevel: "Form 2",
    favouriteSubjects: ["Art & Design", "Computing & Tech"],
    activeCareerId: "data-analytics-bi",
    totalXp: 1080,
    simulatedSalary: 2130,
    leaderboardOptIn: true,
    isDemoSeed: true,
  },
  {
    email: "seed.chef_danial@dreampath.example",
    password: DEMO_PASSWORD,
    username: "@chain_danial",
    avatarChar: "D",
    educationLevel: "Form 1",
    favouriteSubjects: ["Art & Design", "Business & Economics"],
    activeCareerId: "supply-chain-logistics",
    totalXp: 960,
    simulatedSalary: 1950,
    leaderboardOptIn: true,
    isDemoSeed: true,
  },
  {
    email: "seed.coder_syafiq@dreampath.example",
    password: DEMO_PASSWORD,
    username: "@cyber_syafiq",
    avatarChar: "S",
    educationLevel: "Form 2",
    favouriteSubjects: ["Computing & Tech", "Mathematics"],
    activeCareerId: "cybersecurity-analyst",
    totalXp: 840,
    simulatedSalary: 1980,
    leaderboardOptIn: true,
    isDemoSeed: true,
  },
  {
    email: "seed.lex_kavita@dreampath.example",
    password: DEMO_PASSWORD,
    username: "@ai_kavita",
    avatarChar: "K",
    educationLevel: "Form 3",
    favouriteSubjects: ["Languages", "Science"],
    activeCareerId: "ai-data-scientist",
    totalXp: 760,
    simulatedSalary: 2200,
    leaderboardOptIn: true,
    isDemoSeed: true,
  },
  {
    email: "seed.med_hariz@dreampath.example",
    password: DEMO_PASSWORD,
    username: "@chip_hariz",
    avatarChar: "H",
    educationLevel: "Form 1",
    favouriteSubjects: ["Science", "Languages"],
    activeCareerId: "semiconductor-engineer",
    totalXp: 680,
    simulatedSalary: 2030,
    leaderboardOptIn: true,
    isDemoSeed: true,
  },
];

/** P01 to P22: one blank account for each student in the usability test. */
const PARTICIPANTS: SeedUser[] = Array.from({ length: 22 }, (_, index) => {
  const id = `P${String(index + 1).padStart(2, "0")}`;
  return {
    email: `${id.toLowerCase()}@dreampath.example`,
    password: DEMO_PASSWORD,
    username: id,
    avatarChar: "P",
    educationLevel: "Form 2",
    favouriteSubjects: ["Mathematics", "Computing & Tech"],
    activeCareerId: "software-cloud-engineer",
    totalXp: 0,
    simulatedSalary: 1260,
    leaderboardOptIn: false,
    isDemoSeed: false,
  };
});

const SKILL_IDS = [
  "html-css",
  "javascript",
  "problem-solving",
  "communication",
  "accessibility",
] as const;

async function main() {
  // `npm run seed -- participants` only adds missing accounts. Saved test results are never reset.
  const onlyParticipants = process.argv.includes("participants");
  const users = onlyParticipants ? PARTICIPANTS : SEED_USERS;

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !serviceRoleKey) {
    console.error(
      "Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY. Set them in .env.local before running npm run seed."
    );
    process.exit(1);
  }

  const admin = createClient(url, serviceRoleKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });

  const { data: existingList, error: listError } = await admin.auth.admin.listUsers({
    page: 1,
    perPage: 200,
  });
  if (listError) {
    throw listError;
  }

  const existingByEmail = new Map(
    (existingList?.users ?? [])
      .filter((u) => Boolean(u.email))
      .map((u) => [u.email!.toLowerCase(), u.id])
  );

  for (const seed of users) {
    let userId = existingByEmail.get(seed.email.toLowerCase());

    if (!userId) {
      const { data: created, error: createError } = await admin.auth.admin.createUser({
        email: seed.email,
        password: seed.password,
        email_confirm: true,
      });
      if (createError || !created.user) {
        throw createError ?? new Error(`Failed to create seed user ${seed.email}`);
      }
      userId = created.user.id;
    }

    const { error: profileError } = await admin.from("profiles").upsert(
      {
        id: userId,
        username: seed.username,
        avatar_char: seed.avatarChar,
        education_level: seed.educationLevel,
        favourite_subjects: seed.favouriteSubjects,
        active_career_id: seed.activeCareerId,
        consent_accepted_at: new Date().toISOString(),
        leaderboard_opt_in: seed.leaderboardOptIn,
        locale: "en",
        is_demo_seed: seed.isDemoSeed,
      },
      { onConflict: "id", ignoreDuplicates: onlyParticipants }
    );
    if (profileError) throw profileError;

    const currentLevel = Math.max(1, Math.floor(seed.totalXp / 300) + 1);
    const { error: progressError } = await admin.from("user_progress").upsert(
      {
        id: userId,
        total_xp: seed.totalXp,
        simulated_salary: seed.simulatedSalary,
        current_level: currentLevel,
        streak_days: 0,
        missions_completed: 0,
        completed_quests: [],
        completed_activity_ids: [],
        updated_at: new Date().toISOString(),
      },
      { onConflict: "id", ignoreDuplicates: onlyParticipants }
    );
    if (progressError) throw progressError;

    const skillRows = SKILL_IDS.map((skillId) => ({
      id: userId,
      skill_id: skillId,
      xp: 0,
      competency: 0,
    }));
    const { error: skillsError } = await admin
      .from("user_skills")
      .upsert(skillRows, { onConflict: "id,skill_id", ignoreDuplicates: onlyParticipants });
    if (skillsError) throw skillsError;
  }

  console.log(`Seeded ${users.length} dummy/demo accounts idempotently.`);
}

main().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
