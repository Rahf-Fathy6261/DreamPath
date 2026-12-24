"use client";

import Link from "next/link";
import { ArrowRight, Award, BookOpen, HelpCircle, Sparkles } from "lucide-react";
import { Badge, Card, PageHeader, ProgressBar } from "@/components/ui";
import { CAREERS, getCareerById } from "@/content/careers";
import { copy } from "@/content/i18n/sections/practice";
import { PracticeLoading } from "@/features/practice/PracticeLoading";
import {
  ACTIVITY_KINDS,
  activityHref,
  getCareerProgress,
  type ActivityKind,
} from "@/features/progression/careerProgress";
import { getLevelProgress } from "@/features/progression/levelProgress";
import { useProgressionStore } from "@/features/progression/useProgressionStore";
import { useScreenLocale } from "@/features/progression/useScreenLocale";
import { getDictionary } from "@/lib/i18n";
import { useHydrated } from "@/lib/useHydrated";

const MODE_STYLES = {
  study: {
    Icon: BookOpen,
    badge: "sky",
    tone: "primary",
    iconClass: "bg-primary-container text-on-primary-fixed",
    countClass: "text-primary",
    buttonClass: "bg-primary-container hover:bg-primary-fixed-dim text-on-primary-fixed",
  },
  quiz: {
    Icon: HelpCircle,
    badge: "sage",
    tone: "secondary",
    iconClass: "bg-secondary-container text-on-secondary-fixed",
    countClass: "text-secondary",
    buttonClass: "bg-secondary-container hover:bg-secondary-fixed-dim text-on-secondary-fixed",
  },
  scenario: {
    Icon: Sparkles,
    badge: "blush",
    tone: "tertiary",
    iconClass: "bg-tertiary-container text-on-tertiary-fixed",
    countClass: "text-tertiary",
    buttonClass: "bg-primary-container hover:bg-primary-fixed-dim text-on-primary-fixed",
  },
} as const satisfies Record<ActivityKind, unknown>;

export function PracticeHubView() {
  const { profile, totalXp, completedActivityIds } = useProgressionStore();
  const { locale, localHref } = useScreenLocale();
  const hydrated = useHydrated();

  if (!hydrated) return <PracticeLoading screen="hub" locale={locale} />;

  const dict = getDictionary(locale);
  const text = copy[locale].hub;
  const career = getCareerById(profile.activeCareerId) ?? CAREERS[0];
  const progress = getCareerProgress(career.id, completedActivityIds);
  const level = getLevelProgress(totalXp);

  const titles: Record<ActivityKind, { title: string; cta: string }> = {
    study: { title: dict.practice.studyTitle, cta: dict.practice.studyCta },
    quiz: { title: dict.practice.quizTitle, cta: dict.practice.quizCta },
    scenario: { title: dict.practice.simulationTitle, cta: dict.practice.simulationCta },
  };

  return (
    <div className="flex flex-col w-full gap-7 pb-16 animate-fade-in max-w-7xl mx-auto">
      <PageHeader
        eyebrow={text.eyebrow}
        title={text.title}
        subtitle={text.subtitle(career.i18n[locale].title)}
      />

      {/* Level progress */}
      <Card className="flex flex-col gap-4">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div className="flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-primary-container text-on-primary-fixed flex items-center justify-center shrink-0">
              <Award className="w-5 h-5" aria-hidden="true" />
            </div>
            <div className="flex flex-col">
              <span className="text-base font-bold text-on-surface">
                {text.levelTitle(level.level)}
              </span>
              <span className="text-xs text-on-surface-variant">
                {text.xpToLevel(level.xpToNextLevel, level.level + 1)}
              </span>
            </div>
          </div>

          <div className="text-right">
            <span className="text-[11px] font-semibold text-on-surface-variant uppercase tracking-wider">
              {text.totalXp}
            </span>
            <p className="text-base font-bold text-on-surface">{totalXp.toLocaleString()} XP</p>
          </div>
        </div>

        <ProgressBar value={level.percent} label={text.levelProgressLabel} />
      </Card>

      {/* 3 Primary Game Modes */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {ACTIVITY_KINDS.map((kind) => {
          const style = MODE_STYLES[kind];
          const mode = text[kind];
          const { completed, total, next } = progress.kinds[kind];
          return (
            <Card
              key={kind}
              data-guide={`practice-${kind}`}
              className="flex flex-col justify-between hover:shadow-card transition-shadow"
            >
              <div className="flex flex-col gap-4">
                <div className="flex items-start justify-between gap-3">
                  <div
                    className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${style.iconClass}`}
                  >
                    <style.Icon className="w-6 h-6" aria-hidden="true" />
                  </div>
                  <Badge variant={style.badge} className="leading-snug text-right">
                    {mode.badge}
                  </Badge>
                </div>

                <div className="space-y-1">
                  <span className="text-[11px] font-semibold text-on-surface-variant uppercase tracking-wider">
                    {mode.kicker}
                  </span>
                  <h2 className="text-xl font-bold text-on-surface">{titles[kind].title}</h2>
                  <p className="text-xs text-on-surface-variant leading-relaxed">
                    {mode.description}
                  </p>
                </div>

                <div className="bg-surface-container-low p-4 rounded-xl border border-hairline space-y-2">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="text-on-surface-variant font-semibold">{text.completed}</span>
                    <span className={`font-bold ${style.countClass}`}>
                      {mode.count(completed, total)}
                    </span>
                  </div>
                  <ProgressBar
                    value={completed}
                    max={total || 1}
                    label={mode.progressLabel}
                    tone={style.tone}
                  />
                </div>
              </div>

              <div className="mt-6">
                <Link
                  href={localHref(activityHref(kind, next?.id))}
                  className={`w-full py-3 px-4 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 text-center ${style.buttonClass}`}
                >
                  <span>{titles[kind].cta}</span>
                  <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                </Link>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
