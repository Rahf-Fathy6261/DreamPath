import type { SupabaseClient } from "@supabase/supabase-js";
import { NextResponse } from "next/server";
import { z } from "zod";
import { DEFAULT_CAREER_ID, getCareerById } from "@/content/careers";
import { isUsableAdminPassword, passwordMatches } from "@/features/admin/adminPassword";
import {
  PARTICIPANT_IDS,
  participantEmail,
  type ParticipantAccount,
} from "@/features/admin/participants";
import { computeSimulatedSalary } from "@/features/progression/math";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

const BodySchema = z.object({
  password: z.string(),
  // Only the test accounts are accepted, so a real student's account can never be reset here.
  reset: z.enum(PARTICIPANT_IDS).optional(),
});

const WRONG_PASSWORD_DELAY_MS = 1000;

/** Lists the test accounts. With `reset`, first replaces that account with a blank one. */
export async function POST(request: Request) {
  const body = BodySchema.safeParse(await request.json().catch(() => null));
  if (!body.success) {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const adminPassword = process.env.ADMIN_PASSWORD;
  const accountPassword = process.env.NEXT_PUBLIC_DEMO_PASSWORD;
  const admin = createSupabaseAdminClient();
  if (!admin || !accountPassword || !isUsableAdminPassword(adminPassword)) {
    return NextResponse.json({ error: "The admin page is not configured." }, { status: 503 });
  }

  if (!passwordMatches(body.data.password, adminPassword)) {
    await new Promise((resolve) => setTimeout(resolve, WRONG_PASSWORD_DELAY_MS));
    return NextResponse.json({ error: "Incorrect password." }, { status: 401 });
  }

  try {
    if (body.data.reset) await resetParticipant(admin, body.data.reset, accountPassword);
    return NextResponse.json({ accounts: await listParticipants(admin) });
  } catch (error) {
    console.error("Admin participants request failed:", error);
    return NextResponse.json({ error: "The request failed." }, { status: 500 });
  }
}

async function findParticipants(admin: SupabaseClient) {
  // shortcut: reads the first 1,000 accounts, add paging if the project ever has more.
  const { data, error } = await admin.auth.admin.listUsers({ page: 1, perPage: 1000 });
  if (error) throw error;
  const byEmail = new Map(data.users.map((user) => [user.email?.toLowerCase(), user]));
  return new Map(PARTICIPANT_IDS.map((id) => [id, byEmail.get(participantEmail(id))]));
}

async function listParticipants(admin: SupabaseClient): Promise<ParticipantAccount[]> {
  const users = await findParticipants(admin);
  const userIds = [...users.values()].flatMap((user) => (user ? [user.id] : []));
  const { data, error } = await admin
    .from("user_progress")
    .select("id, total_xp")
    .in("id", userIds);
  if (error) throw error;
  const xpById = new Map(data.map((row) => [row.id as string, row.total_xp as number]));

  return [...users].map(([id, user]) => ({
    id,
    totalXp: (user && xpById.get(user.id)) ?? null,
    lastSignInAt: user?.last_sign_in_at ?? null,
  }));
}

/**
 * Deletes the account and makes it again instead of clearing its rows. A browser that still holds
 * the old progress would upload it into a cleared account, but not into one with a new id.
 * If it stops halfway, running it again finishes the job.
 */
async function resetParticipant(admin: SupabaseClient, id: string, password: string) {
  const existing = (await findParticipants(admin)).get(id);
  if (existing) {
    const { error } = await admin.auth.admin.deleteUser(existing.id);
    if (error) throw error;
  }

  const { data, error: createError } = await admin.auth.admin.createUser({
    email: participantEmail(id),
    password,
    email_confirm: true,
  });
  if (createError) throw createError;
  const userId = data.user.id;

  // Columns left out start at the database defaults, which are the blank values.
  const { error: profileError } = await admin.from("profiles").insert({
    id: userId,
    username: id,
    avatar_char: "P",
    active_career_id: DEFAULT_CAREER_ID,
    consent_accepted_at: new Date().toISOString(),
  });
  if (profileError) throw profileError;

  const { error: progressError } = await admin.from("user_progress").insert({
    id: userId,
    simulated_salary: computeSimulatedSalary(getCareerById(DEFAULT_CAREER_ID)!.baseSalary, 0, {}),
  });
  if (progressError) throw progressError;
}
