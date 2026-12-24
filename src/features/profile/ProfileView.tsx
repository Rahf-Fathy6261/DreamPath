"use client";

import React from "react";
import Link from "next/link";
import { Award, Compass, Eye, RotateCcw, Settings, Shield, Wallet } from "lucide-react";
import { Badge, Card, PageHeader, ProgressBar } from "@/components/ui";
import { getCareerById, resolveCareerId } from "@/content/careers";
import { copy as profileCopy } from "@/content/i18n/sections/profile";
import { copy as sharedCopy } from "@/content/i18n/sections/shared";
import { copy as shellCopy } from "@/content/i18n/sections/shell";
import type { SubjectId } from "@/content/schemas";
import { useOnboardingDraft } from "@/features/onboarding/useOnboardingDraft";
import { useProfileStore } from "@/features/profile/useProfileStore";
import { getLevelProgress } from "@/features/progression/levelProgress";
import { useProgressionStore } from "@/features/progression/useProgressionStore";
import { Switch } from "@/features/settings/SettingRow";
import { useHydrated } from "@/lib/useHydrated";
import { useLocale } from "@/lib/useLocale";
import type { SkillId } from "@/types/career";

const SKILL_ORDER: SkillId[] = [
  "problem-solving",
  "html-css",
  "communication",
  "javascript",
  "accessibility",
];

const SECONDARY_LINK =
  "inline-flex items-center gap-1.5 rounded-xl px-4 py-2 min-h-[40px] text-xs font-bold border border-hairline bg-surface-container-lowest hover:bg-surface-container-low text-on-surface transition-colors";

/** Shows saved browser data, so it renders after hydration to match the server. */
export function ProfileView() {
  return useHydrated() ? <ProfileViewContent /> : null;
}

function ProfileViewContent() {
  const { profile, totalXp, simulatedSalary, skills, completedActivityIds } = useProgressionStore();
  const {
    nickname,
    educationLevel,
    favouriteSubjects,
    activeCareerId,
    leaderboardOptIn,
    setLeaderboardOptIn,
  } = useProfileStore();
  const locale = useLocale();
  const t = profileCopy[locale];
  const shared = sharedCopy[locale];

  const activeCareer = getCareerById(resolveCareerId(activeCareerId))!;

  const { xpToNextLevel, percent: levelPct } = getLevelProgress(totalXp);

  return (
    <div className="max-w-6xl mx-auto w-full py-6 px-4 sm:px-6 pb-24 flex flex-col gap-7 animate-fade-in">
      <PageHeader
        eyebrow={`${shellCopy[locale].tier} (${shared.formLevels[educationLevel]}) · ${shared.level} ${profile.currentLevel}`}
        title={nickname}
        subtitle={t.targetCareer(activeCareer.i18n[locale].title)}
      />

      <div className="flex flex-wrap items-center gap-2.5">
        <Link
          href="/onboarding/quiz"
          onClick={() => useOnboardingDraft.getState().resetQuizAnswers()}
          className={SECONDARY_LINK}
        >
          <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
          <span>{t.retakeQuiz}</span>
        </Link>
        {/* The phone tab bar has no Settings tab. */}
        <Link href="/settings" className={`${SECONDARY_LINK} md:hidden`}>
          <Settings className="w-3.5 h-3.5" aria-hidden="true" />
          <span>{t.settings}</span>
        </Link>
        <Link
          href="/paths"
          className="inline-flex items-center gap-1.5 rounded-xl px-4 py-2 min-h-[40px] text-xs font-bold bg-primary-container hover:bg-primary-fixed-dim text-on-primary-fixed transition-colors"
        >
          <Compass className="w-3.5 h-3.5" aria-hidden="true" />
          <span>{t.switchCareer}</span>
        </Link>
      </div>

      {/* Stat Strip */}
      <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="p-5 space-y-2">
          <div className="flex items-center justify-between gap-2 text-xs font-semibold uppercase text-on-surface-variant">
            <span>{t.totalXp}</span>
            <Award className="w-4 h-4 text-primary" aria-hidden="true" />
          </div>
          <div className="text-2xl font-bold text-on-surface">
            {totalXp.toLocaleString("en-MY")} XP
          </div>
          <ProgressBar value={levelPct} label={t.xpProgressLabel} />
          <p className="text-xs text-on-surface-variant">
            {t.xpToNextLevel(xpToNextLevel, profile.currentLevel + 1)}
          </p>
        </Card>

        <Card className="p-5 space-y-2">
          <div className="flex items-center justify-between gap-2 text-xs font-semibold uppercase text-on-surface-variant">
            <span>{t.simulatedSalary}</span>
            <Wallet className="w-4 h-4 text-secondary" aria-hidden="true" />
          </div>
          <div className="text-2xl font-bold text-on-surface">
            RM {simulatedSalary.toLocaleString("en-MY")}{" "}
            <span className="text-sm font-normal text-on-surface-variant">{shared.perMonth}</span>
          </div>
          <Badge variant="sage">{shared.estimatedMy}</Badge>
        </Card>

        <Card className="p-5 space-y-2">
          <div className="flex items-center justify-between gap-2 text-xs font-semibold uppercase text-on-surface-variant">
            <span>{t.activitiesDone}</span>
            <Shield className="w-4 h-4 text-tertiary" aria-hidden="true" />
          </div>
          <div className="text-2xl font-bold text-on-surface">{completedActivityIds.length}</div>
          <p className="text-xs text-on-surface-variant">{t.activitiesHint}</p>
        </Card>
      </section>

      {/* Academic Preferences & Leaderboard Privacy */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card className="space-y-3">
          <h2 className="text-base font-bold text-on-surface">{t.academicTitle}</h2>
          <p className="text-xs text-on-surface-variant">{t.academicHint}</p>
          <div className="flex flex-wrap gap-2 pt-1">
            <Badge variant="sky">{shared.formLevels[educationLevel]}</Badge>
            {favouriteSubjects.map((subject) => (
              <Badge key={subject} variant="sage">
                {shared.subjects[subject as SubjectId] ?? subject}
              </Badge>
            ))}
          </div>
        </Card>

        <Card className="flex items-center justify-between gap-4">
          <div className="flex items-start gap-3 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-primary-container text-on-primary-fixed flex items-center justify-center shrink-0">
              <Eye className="w-4 h-4" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <h2 className="text-base font-bold text-on-surface">{t.optInTitle}</h2>
              <p className="text-xs text-on-surface-variant mt-0.5">{t.optInHint}</p>
            </div>
          </div>
          <Switch label={t.optInLabel} checked={leaderboardOptIn} onChange={setLeaderboardOptIn} />
        </Card>
      </section>

      {/* Skills Breakdown */}
      <Card className="space-y-5" data-guide="skills">
        <div>
          <h2 className="text-lg font-bold text-on-surface">{t.skillsTitle}</h2>
          <p className="text-xs text-on-surface-variant mt-0.5">{t.skillsHint}</p>
        </div>
        <div className="space-y-4">
          {SKILL_ORDER.map((skillId) => {
            const progress = skills[skillId] ?? { xp: 0, competency: 0 };
            const name = shared.skills[skillId];
            return (
              <div key={skillId} className="space-y-1.5">
                <div className="flex items-center justify-between gap-3 text-sm font-semibold">
                  <span className="text-on-surface">{name}</span>
                  <span className="text-on-surface-variant shrink-0">
                    {progress.competency}% · {progress.xp} XP
                  </span>
                </div>
                <ProgressBar value={progress.competency} label={t.competencyLabel(name)} />
              </div>
            );
          })}
        </div>
      </Card>
    </div>
  );
}
