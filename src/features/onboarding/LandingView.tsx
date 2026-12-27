"use client";

import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  ChevronRight,
  Compass,
  ShieldCheck,
  Sparkles,
  UserCheck,
} from "lucide-react";
import { ThemeToggle } from "@/components/layout/ThemeToggle";
import { Badge, Button, Card } from "@/components/ui";
import { CAREERS } from "@/content/careers";
import { copy as landingCopy } from "@/content/i18n/sections/landing";
import { copy as sharedCopy } from "@/content/i18n/sections/shared";
import { LandingBackdrop } from "@/features/onboarding/LandingBackdrop";
import { useDemoEntry } from "@/features/onboarding/useDemoEntry";
import { useSettingsStore } from "@/features/settings/useSettingsStore";
import { useLocale } from "@/lib/useLocale";

/** The public home page for first-time visitors. */
export function LandingView() {
  const locale = useLocale();
  const setLocale = useSettingsStore((state) => state.setLocale);
  const demo = useDemoEntry();
  const isMs = locale === "ms";
  const t = landingCopy[locale];
  const shared = sharedCopy[locale];

  return (
    <div className="min-h-screen flex flex-col bg-surface text-on-surface select-none">
      {/* Top Bar */}
      <header className="sticky top-0 z-40 bg-surface/90 backdrop-blur-md border-b border-hairline/70">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 group">
            <div className="w-8 h-8 rounded-xl bg-primary-container text-on-primary-fixed flex items-center justify-center shrink-0">
              <Sparkles className="w-4 h-4 text-primary" aria-hidden="true" />
            </div>
            <span className="text-xl font-bold tracking-tight text-on-surface">DreamPath</span>
          </Link>

          <div className="flex items-center gap-2 sm:gap-3">
            {/* Bilingual EN | BM toggle */}
            <div className="flex items-center bg-surface-container-low border border-hairline rounded-xl p-0.5 text-xs font-semibold">
              <button
                type="button"
                onClick={() => setLocale("en")}
                aria-label="Switch to English"
                className={`px-2.5 py-1 rounded-lg transition-colors cursor-pointer ${
                  !isMs
                    ? "bg-surface-container-lowest text-on-surface shadow-soft font-bold"
                    : "text-on-surface-variant hover:text-on-surface"
                }`}
              >
                EN
              </button>
              <button
                type="button"
                onClick={() => setLocale("ms")}
                aria-label="Tukar ke Bahasa Malaysia"
                className={`px-2.5 py-1 rounded-lg transition-colors cursor-pointer ${
                  isMs
                    ? "bg-surface-container-lowest text-on-surface shadow-soft font-bold"
                    : "text-on-surface-variant hover:text-on-surface"
                }`}
              >
                BM
              </button>
            </div>

            <ThemeToggle className="hidden sm:inline-flex" />

            {/* Sign In link */}
            <Link
              href="/onboarding?mode=signin"
              className="whitespace-nowrap text-xs sm:text-sm font-semibold text-on-surface-variant hover:text-on-surface px-2 sm:px-3 py-1.5 rounded-xl hover:bg-surface-container-low transition-colors"
            >
              {t.signIn}
            </Link>

            {/* Get Started button */}
            <Link href="/onboarding" className="hidden sm:block">
              <Button size="sm">
                <span>{t.getStarted}</span>
              </Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Banner */}
      <section className="relative overflow-hidden pt-12 pb-16 sm:pt-16 sm:pb-20 border-b border-hairline/60">
        <LandingBackdrop />
        <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 text-center space-y-6 animate-fade-in">
          <div className="inline-flex items-center gap-2">
            <Badge variant="sky">
              <Sparkles className="w-3.5 h-3.5 mr-1" aria-hidden="true" />
              {t.tierBadge}
            </Badge>
          </div>

          <h1 className="text-5xl sm:text-7xl font-extrabold tracking-tight leading-tight pb-1 text-dream-gradient">
            {t.heroTitle}
          </h1>

          <p className="text-base sm:text-lg text-on-surface-variant max-w-2xl mx-auto leading-relaxed">
            {t.heroBody}
          </p>

          {/* Action CTAs */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4 pt-3">
            <Link href="/onboarding" className="w-full sm:w-auto">
              <Button size="lg" className="w-full sm:w-auto font-bold shadow-soft">
                <span>{t.start}</span>
                <ArrowRight className="w-4 h-4 ml-1" aria-hidden="true" />
              </Button>
            </Link>

            <Button
              variant="secondary"
              size="lg"
              onClick={demo.startDemo}
              disabled={demo.submitting}
              className="w-full sm:w-auto"
            >
              <UserCheck className="w-4 h-4" aria-hidden="true" />
              <span>{demo.submitting ? t.demoLoading : t.demo}</span>
            </Button>
          </div>
        </div>
      </section>

      {/* 3 Feature Cards */}
      <section className="py-16 px-4 sm:px-6 max-w-6xl mx-auto w-full space-y-10">
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-on-surface">{t.featuresTitle}</h2>
          <p className="text-sm sm:text-base text-on-surface-variant">{t.featuresSubtitle}</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Feature 1 */}
          <Card className="flex flex-col justify-between p-6 space-y-4">
            <div className="space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-primary-container text-on-primary-fixed flex items-center justify-center shrink-0">
                <Compass className="w-6 h-6 text-primary" aria-hidden="true" />
              </div>
              <div className="space-y-2">
                <Badge variant="sky">{t.match.badge}</Badge>
                <h3 className="text-lg font-bold text-on-surface">{t.match.title}</h3>
                <p className="text-sm text-on-surface-variant leading-relaxed">{t.match.body}</p>
              </div>
            </div>
            <div className="pt-2 text-xs font-semibold text-primary inline-flex items-center gap-1">
              <span>{t.match.footer}</span>
              <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
            </div>
          </Card>

          {/* Feature 2 */}
          <Card className="flex flex-col justify-between p-6 space-y-4">
            <div className="space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-secondary-container text-on-secondary-fixed flex items-center justify-center shrink-0">
                <BookOpen className="w-6 h-6 text-secondary" aria-hidden="true" />
              </div>
              <div className="space-y-2">
                <Badge variant="sage">{t.practice.badge}</Badge>
                <h3 className="text-lg font-bold text-on-surface">{t.practice.title}</h3>
                <p className="text-sm text-on-surface-variant leading-relaxed">{t.practice.body}</p>
              </div>
            </div>
            <div className="pt-2 text-xs font-semibold text-secondary inline-flex items-center gap-1">
              <span>{t.practice.footer}</span>
              <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
            </div>
          </Card>

          {/* Feature 3 */}
          <Card className="flex flex-col justify-between p-6 space-y-4">
            <div className="space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-tertiary-container text-on-tertiary-container flex items-center justify-center shrink-0">
                <Sparkles className="w-6 h-6 text-tertiary" aria-hidden="true" />
              </div>
              <div className="space-y-2">
                <Badge variant="blush">{t.dreamy.badge}</Badge>
                <h3 className="text-lg font-bold text-on-surface">{t.dreamy.title}</h3>
                <p className="text-sm text-on-surface-variant leading-relaxed">{t.dreamy.body}</p>
              </div>
            </div>
            <div className="pt-2 text-xs font-semibold text-tertiary inline-flex items-center gap-1">
              <span>{t.dreamy.footer}</span>
              <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
            </div>
          </Card>
        </div>
      </section>

      {/* Malaysian Careers Spotlight */}
      <section className="py-12 px-4 sm:px-6 max-w-6xl mx-auto w-full">
        <div className="p-6 sm:p-8 rounded-3xl bg-surface-container-low border border-hairline space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-xl sm:text-2xl font-bold text-on-surface">
                {t.careersTitle(CAREERS.length)}
              </h2>
              <p className="text-xs sm:text-sm text-on-surface-variant mt-1">{t.careersSubtitle}</p>
            </div>
            <Link href="/onboarding">
              <Button size="sm" variant="secondary">
                <span>{t.startExploring}</span>
                <ChevronRight className="w-4 h-4 ml-1" aria-hidden="true" />
              </Button>
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
            {CAREERS.map((c) => (
              <div
                key={c.id}
                className="p-3.5 rounded-2xl bg-surface-container-lowest border border-hairline space-y-2 hover:border-outline/40 transition-colors"
              >
                <p className="text-sm font-bold text-on-surface line-clamp-2">
                  {c.i18n[locale].title}
                </p>
                <p className="text-[11px] text-on-surface-variant line-clamp-2">
                  {c.i18n[locale].subtitle}
                </p>
                <p className="text-[11px] font-semibold text-secondary pt-1 border-t border-hairline/60">
                  RM {c.salaryRange.entry[0].toLocaleString("en-MY")} –{" "}
                  {c.salaryRange.entry[1].toLocaleString("en-MY")} {shared.perMonth}
                  <span className="block font-normal text-on-surface-variant">
                    {shared.estimatedMy}
                  </span>
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer / Trust Note */}
      <footer className="mt-auto border-t border-hairline bg-surface-container-low py-12 px-4 sm:px-6">
        <div className="max-w-4xl mx-auto space-y-6">
          <div className="p-5 sm:p-6 rounded-2xl bg-surface-container-lowest border border-hairline flex flex-col sm:flex-row items-start sm:items-center gap-4">
            <div className="w-10 h-10 rounded-xl bg-secondary-container text-on-secondary-fixed flex items-center justify-center shrink-0">
              <ShieldCheck className="w-6 h-6 text-secondary" aria-hidden="true" />
            </div>
            <div className="space-y-1">
              <h3 className="text-sm font-bold text-on-surface">{t.privacyTitle}</h3>
              <p className="text-xs text-on-surface-variant leading-relaxed">{t.privacyBody}</p>
            </div>
          </div>

          <p className="text-[11px] text-on-surface-variant text-center sm:text-left">
            {shared.source}: {CAREERS[0].i18n[locale].salarySource}
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-on-surface-variant text-center sm:text-left">
            <p>© 2026 DreamPath Malaysia</p>
            <div className="flex items-center gap-4">
              <Link
                href="/onboarding?mode=signin"
                className="hover:text-on-surface transition-colors"
              >
                {t.signIn}
              </Link>
              <span>·</span>
              <Link href="/onboarding" className="hover:text-on-surface transition-colors">
                {t.register}
              </Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
