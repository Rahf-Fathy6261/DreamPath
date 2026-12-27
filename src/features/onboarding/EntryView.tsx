"use client";

import React, { useLayoutEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowRight, ShieldCheck, Sparkles, UserCheck } from "lucide-react";
import { Button, Card } from "@/components/ui";
import { copy, type OnboardingErrorCode } from "@/content/i18n/sections/onboarding";
import { signInStudent, signUpStudent } from "@/features/auth/authActions";
import { resolveAcademicProfile } from "@/features/onboarding/draftLogic";
import { OnboardingShell } from "@/features/onboarding/OnboardingShell";
import { resetStudentStores } from "@/features/onboarding/resetStudentStores";
import { useDemoEntry } from "@/features/onboarding/useDemoEntry";
import { useOnboardingDraft } from "@/features/onboarding/useOnboardingDraft";
import { useProfileStore } from "@/features/profile/useProfileStore";
import { hydrateFromSupabase, resetAccountLoads } from "@/features/progression/sync";
import { useProgressionStore } from "@/features/progression/useProgressionStore";
import { useSettingsStore } from "@/features/settings/useSettingsStore";
import { useLocale } from "@/lib/useLocale";

export function EntryView() {
  const router = useRouter();
  const locale = useLocale();
  const t = copy[locale].entry;
  const errors = copy[locale].errors;
  const { setAuthDraft, setAcademicProfile, resetDraft } = useOnboardingDraft();
  const { updateProfile: updateProgressionProfile } = useProgressionStore();
  const { updateProfile } = useProfileStore();

  const demo = useDemoEntry();
  // "Sign In" on the landing page arrives with ?mode=signin; a tab the student picks wins.
  const requestedTab = useSearchParams().get("mode") === "signin" ? "signin" : "register";
  const [chosenTab, setTab] = useState<"signin" | "register" | null>(null);
  const tab = chosenTab ?? requestedTab;
  const [nickname, setNickname] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [consentChecked, setConsentChecked] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<OnboardingErrorCode | null>(null);

  // Next.js keeps this screen mounted after navigation. Empty the form when it is hidden, so the
  // next person on a shared device never finds an earlier student's details or password.
  useLayoutEffect(
    () => () => {
      setTab(null);
      setNickname("");
      setEmail("");
      setPassword("");
      setConsentChecked(false);
      setSubmitting(false);
      setError(null);
    },
    []
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!/^\S+@\S+\.\S+$/.test(email.trim()) || password.length < 6) {
      setError("missing_credentials");
      return;
    }

    if (tab === "register") {
      if (!nickname.trim()) {
        setError("missing_nickname");
        return;
      }
      if (!consentChecked) {
        setError("consent_required");
        return;
      }

      setSubmitting(true);
      const timestamp = new Date().toISOString();
      const result = await signUpStudent({
        nickname: nickname.trim(),
        email: email.trim(),
        password,
        consentAcceptedAt: timestamp,
        locale: useSettingsStore.getState().locale,
      });
      setSubmitting(false);

      if (!result.ok) {
        setError(result.errorCode ?? "unknown");
        return;
      }

      const cleanName = nickname.trim();
      const avatarChar = cleanName.charAt(0).toUpperCase() || "D";
      resetStudentStores();
      resetDraft();
      if (result.userId) {
        resetAccountLoads();
        if (!(await hydrateFromSupabase(result.userId, { keepLocale: true }))) {
          setError("network");
          return;
        }
      }
      setAuthDraft({ nickname: cleanName, consentAcceptedAt: timestamp });
      updateProfile({ nickname: cleanName, avatarChar, leaderboardOptIn: false });
      updateProgressionProfile({
        name: cleanName,
        handle: `@${cleanName.toLowerCase().replace(/\s+/g, "")}`,
        avatarChar,
      });
      router.push("/onboarding/profile");
      return;
    }

    setSubmitting(true);
    const result = await signInStudent({ email: email.trim(), password });
    setSubmitting(false);

    if (!result.ok) {
      setError(result.errorCode ?? "unknown");
      return;
    }

    resetDraft();
    if (result.usedSupabase) {
      // Start step 2 from the account's saved choices.
      const { educationLevel, favouriteSubjects } = useProfileStore.getState();
      setAcademicProfile(
        resolveAcademicProfile(
          { educationLevel: null, favouriteSubjects: null },
          { educationLevel, favouriteSubjects }
        )
      );
    } else {
      // Local mode has no accounts: keep the saved nickname and never derive one from the email.
      const saved = useProfileStore.getState().nickname;
      const isUnset = saved === useProfileStore.getInitialState().nickname;
      const name = isUnset ? t.defaultNickname : saved;
      const avatarChar = name.charAt(0).toUpperCase() || "D";
      setAuthDraft({ nickname: name, consentAcceptedAt: null });
      updateProfile({ nickname: name, avatarChar });
      updateProgressionProfile({ name, avatarChar });
    }
    router.push("/onboarding/profile");
  };

  return (
    <OnboardingShell step={1} title={t.title} subtitle={t.subtitle}>
      <Card className="space-y-6">
        <div className="flex gap-2 p-1 rounded-xl bg-surface-container-low border border-hairline w-fit max-w-full">
          <button
            type="button"
            onClick={() => {
              setTab("register");
              setError(null);
            }}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
              tab === "register"
                ? "bg-surface-container-lowest text-on-surface shadow-soft"
                : "text-on-surface-variant hover:text-on-surface"
            }`}
          >
            {t.registerTab}
          </button>
          <button
            type="button"
            onClick={() => {
              setTab("signin");
              setError(null);
            }}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
              tab === "signin"
                ? "bg-surface-container-lowest text-on-surface shadow-soft"
                : "text-on-surface-variant hover:text-on-surface"
            }`}
          >
            {t.signInTab}
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          {tab === "register" && (
            <div className="space-y-1.5">
              <label htmlFor="onboarding-nickname" className="text-xs font-bold text-on-surface">
                {t.nicknameLabel}
              </label>
              <input
                id="onboarding-nickname"
                type="text"
                value={nickname}
                onChange={(e) => setNickname(e.target.value)}
                placeholder={t.nicknamePlaceholder}
                className="w-full rounded-xl border border-hairline bg-surface-container-lowest px-4 py-2.5 text-sm text-on-surface placeholder:text-outline focus:border-primary focus:outline-none"
              />
            </div>
          )}

          <div className="space-y-1.5">
            <label htmlFor="onboarding-email" className="text-xs font-bold text-on-surface">
              {t.emailLabel}
            </label>
            <input
              id="onboarding-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={t.emailPlaceholder}
              className="w-full rounded-xl border border-hairline bg-surface-container-lowest px-4 py-2.5 text-sm text-on-surface placeholder:text-outline focus:border-primary focus:outline-none"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="onboarding-password" className="text-xs font-bold text-on-surface">
              {t.passwordLabel}
            </label>
            <input
              id="onboarding-password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={t.passwordPlaceholder}
              className="w-full rounded-xl border border-hairline bg-surface-container-lowest px-4 py-2.5 text-sm text-on-surface placeholder:text-outline focus:border-primary focus:outline-none"
            />
          </div>

          {tab === "register" && (
            <label className="flex items-start gap-3 p-3.5 rounded-xl bg-surface-container-low border border-hairline cursor-pointer">
              <input
                type="checkbox"
                checked={consentChecked}
                onChange={(e) => setConsentChecked(e.target.checked)}
                className="mt-0.5 h-4 w-4 rounded border-hairline accent-primary"
              />
              <span className="text-xs text-on-surface leading-relaxed flex items-start gap-1.5">
                <ShieldCheck
                  className="w-4 h-4 text-secondary shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                <span>{t.consent}</span>
              </span>
            </label>
          )}

          {error && (
            <p
              role="alert"
              className="text-xs font-semibold text-error bg-error-container px-3 py-2 rounded-lg"
            >
              {errors[error]}
            </p>
          )}

          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <Button type="submit" disabled={submitting || demo.submitting} className="flex-1">
              <span>{submitting ? t.pleaseWait : tab === "register" ? t.continue : t.signIn}</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Button>

            <Button
              type="button"
              variant="secondary"
              disabled={submitting || demo.submitting}
              onClick={demo.startDemo}
              className="flex-1"
            >
              <UserCheck className="w-4 h-4" aria-hidden="true" />
              <span>{t.demoStudent}</span>
            </Button>
          </div>
        </form>

        <p className="text-[11px] text-outline flex items-center gap-1.5">
          <Sparkles className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>{t.privacyNote}</span>
        </p>
      </Card>
    </OnboardingShell>
  );
}
