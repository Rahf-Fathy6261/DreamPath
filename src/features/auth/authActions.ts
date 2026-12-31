import { DEFAULT_CAREER_ID, getCareerById } from "@/content/careers";
import { createSupabaseBrowserClient, isSupabaseConfigured } from "@/lib/supabase/client";
import { computeSimulatedSalary } from "@/features/progression/math";
import { hydrateFromSupabase, keepChosenLanguage } from "@/features/progression/sync";
import type { Locale } from "@/content/schemas";

/** Why a sign-in or sign-up failed. Screens turn these into text in the student's language. */
export type AuthErrorCode =
  | "consent_required"
  | "invalid_credentials"
  | "email_in_use"
  | "invalid_email"
  | "weak_password"
  | "confirm_email"
  | "rate_limited"
  | "signup_disabled"
  | "setup_failed"
  | "network"
  | "unknown";

export interface AuthActionResult {
  ok: boolean;
  errorCode?: AuthErrorCode;
  usedSupabase: boolean;
  userId?: string;
}

const SUPABASE_ERROR_CODES: Record<string, AuthErrorCode> = {
  invalid_credentials: "invalid_credentials",
  user_already_exists: "email_in_use",
  email_exists: "email_in_use",
  email_address_invalid: "invalid_email",
  email_address_not_authorized: "invalid_email",
  validation_failed: "invalid_email",
  weak_password: "weak_password",
  email_not_confirmed: "confirm_email",
  over_request_rate_limit: "rate_limited",
  over_email_send_rate_limit: "rate_limited",
  signup_disabled: "signup_disabled",
  email_provider_disabled: "signup_disabled",
};

/** Maps a Supabase auth error to our own code, so raw English messages never reach students. */
export function toAuthErrorCode(error: unknown): AuthErrorCode {
  const { code, name } = (error ?? {}) as { code?: string; name?: string };
  if (code && Object.hasOwn(SUPABASE_ERROR_CODES, code)) return SUPABASE_ERROR_CODES[code];
  if (name === "AuthRetryableFetchError" || name === "TypeError") return "network";
  return "unknown";
}

function failure(errorCode: AuthErrorCode, usedSupabase = true): AuthActionResult {
  return { ok: false, usedSupabase, errorCode };
}

export async function signUpStudent(params: {
  nickname: string;
  email: string;
  password: string;
  consentAcceptedAt: string;
  locale: Locale;
}): Promise<AuthActionResult> {
  if (!params.consentAcceptedAt) {
    return failure("consent_required", false);
  }

  if (!isSupabaseConfigured()) {
    return { ok: true, usedSupabase: false };
  }

  const supabase = createSupabaseBrowserClient();
  if (!supabase) {
    return { ok: true, usedSupabase: false };
  }

  try {
    const { data, error } = await supabase.auth.signUp({
      email: params.email.trim(),
      password: params.password,
    });

    if (error) return failure(toAuthErrorCode(error));

    const userId = data.user?.id;
    if (!userId) return failure("setup_failed");
    // No session means Supabase is waiting for email confirmation, so nothing can be saved yet.
    if (!data.session) return failure("confirm_email");

    const avatarChar = params.nickname.trim().charAt(0).toUpperCase() || "D";
    const { error: profileError } = await supabase.from("profiles").upsert(
      {
        id: userId,
        username: params.nickname.trim(),
        avatar_char: avatarChar,
        education_level: "Form 2",
        favourite_subjects: ["Mathematics", "Computing & Tech"],
        active_career_id: DEFAULT_CAREER_ID,
        consent_accepted_at: params.consentAcceptedAt,
        leaderboard_opt_in: false,
        locale: params.locale,
        is_demo_seed: false,
      },
      { onConflict: "id" }
    );
    if (profileError) return abandonSignUp(supabase);

    const { error: progressError } = await supabase.from("user_progress").upsert(
      {
        id: userId,
        total_xp: 0,
        simulated_salary: computeSimulatedSalary(
          getCareerById(DEFAULT_CAREER_ID)!.baseSalary,
          0,
          {}
        ),
        current_level: 1,
        streak_days: 0,
        missions_completed: 0,
        completed_quests: [],
        completed_activity_ids: [],
      },
      { onConflict: "id" }
    );
    if (progressError) return abandonSignUp(supabase);

    return { ok: true, usedSupabase: true, userId };
  } catch (error) {
    return failure(toAuthErrorCode(error));
  }
}

/** Does not leave a half-created account signed in on this device. */
async function abandonSignUp(
  supabase: NonNullable<ReturnType<typeof createSupabaseBrowserClient>>
): Promise<AuthActionResult> {
  await supabase.auth.signOut({ scope: "local" });
  return failure("setup_failed");
}

export async function signInStudent(params: {
  email: string;
  password: string;
}): Promise<AuthActionResult> {
  if (!isSupabaseConfigured()) {
    return { ok: true, usedSupabase: false };
  }

  const supabase = createSupabaseBrowserClient();
  if (!supabase) {
    return { ok: true, usedSupabase: false };
  }

  keepChosenLanguage();
  try {
    const { data, error } = await supabase.auth.signInWithPassword({
      email: params.email.trim(),
      password: params.password,
    });

    if (error || !data.user) {
      return failure(error ? toAuthErrorCode(error) : "invalid_credentials");
    }

    return loadSignedInAccount(supabase, data.user.id);
  } catch (error) {
    return failure(toAuthErrorCode(error));
  }
}

/** A session is only kept when the account's saved data could be read. */
async function loadSignedInAccount(
  supabase: NonNullable<ReturnType<typeof createSupabaseBrowserClient>>,
  userId: string
): Promise<AuthActionResult> {
  if (await hydrateFromSupabase(userId, { keepLocale: true })) {
    return { ok: true, usedSupabase: true, userId };
  }
  await supabase.auth.signOut({ scope: "local" });
  return failure("setup_failed");
}

export async function signOutStudent(): Promise<void> {
  if (!isSupabaseConfigured()) return;
  const supabase = createSupabaseBrowserClient();
  if (!supabase) return;
  // This device only: other participants may be using the same dummy account elsewhere.
  await supabase.auth.signOut({ scope: "local" });
}
