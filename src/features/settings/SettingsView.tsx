"use client";

import React from "react";
import { Bot, Compass, Globe, Music, Palette, Sparkles, Volume2, Wind } from "lucide-react";
import { useRouter } from "next/navigation";
import { LanguageToggle } from "@/components/layout/LanguageToggle";
import { Badge, Button, Card, PageHeader } from "@/components/ui";
import { copy as settingsCopy } from "@/content/i18n/sections/settings";
import { copy as sharedCopy } from "@/content/i18n/sections/shared";
import { useGuideStore } from "@/features/guide/useGuideStore";
import { useProfileStore } from "@/features/profile/useProfileStore";
import { useProgressionStore } from "@/features/progression/useProgressionStore";
import { AccountCard } from "@/features/settings/AccountCard";
import { SettingRow, Switch } from "@/features/settings/SettingRow";
import { chooseTheme } from "@/features/settings/theme";
import { useSettingsStore, type ThemeChoice } from "@/features/settings/useSettingsStore";
import { useHydrated } from "@/lib/useHydrated";
import { useLocale } from "@/lib/useLocale";

/** Shows saved browser data, so it renders after hydration to match the server. */
export function SettingsView() {
  return useHydrated() ? <SettingsViewContent /> : null;
}

function SettingsViewContent() {
  const locale = useLocale();
  const router = useRouter();
  const t = settingsCopy[locale];
  const shared = sharedCopy[locale];
  const currentLevel = useProgressionStore((state) => state.profile.currentLevel);
  const educationLevel = useProfileStore((state) => state.educationLevel);
  const { readAloudEnabled, soundEffectsEnabled, reduceMotion, theme, hideDreamy, setSettings } =
    useSettingsStore();

  return (
    <div className="max-w-4xl w-full mx-auto py-2 space-y-6 animate-fade-in pb-16">
      <PageHeader title={t.title} subtitle={t.subtitle} />

      <Card className="space-y-4">
        <h2 className="text-base font-bold text-on-surface">{t.stageTitle}</h2>
        <div className="flex items-center gap-3.5 py-1">
          <div className="w-9 h-9 rounded-lg bg-primary-container text-on-primary-fixed flex items-center justify-center shrink-0">
            <Compass className="w-5 h-5" aria-hidden="true" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-sm font-bold text-on-surface">{t.tier}</span>
              <Badge variant="sky">
                {shared.level} {currentLevel}
              </Badge>
            </div>
            <p className="text-xs text-on-surface-variant mt-0.5">
              {shared.formLevels[educationLevel]} · {t.ages}
            </p>
          </div>
        </div>
      </Card>

      <Card className="space-y-3" data-guide="settings">
        <h2 className="text-base font-bold text-on-surface">{t.accessibilityTitle}</h2>

        <div className="divide-y divide-hairline">
          <SettingRow Icon={Globe} tone="secondary" label={t.language} hint={t.languageHint}>
            <LanguageToggle fullNames />
          </SettingRow>
          <SettingRow Icon={Palette} tone="tertiary" label={t.theme} hint={t.themeHint}>
            <div className="flex flex-wrap items-center gap-2" role="group" aria-label={t.theme}>
              {(["light", "dark", "system"] as ThemeChoice[]).map((choice) => (
                <Button
                  key={choice}
                  size="sm"
                  variant={theme === choice ? "primary" : "secondary"}
                  aria-pressed={theme === choice}
                  onClick={() => chooseTheme(choice)}
                >
                  {t.themes[choice]}
                </Button>
              ))}
            </div>
          </SettingRow>
          <SettingRow Icon={Volume2} tone="primary" label={t.readAloud} hint={t.readAloudHint}>
            <Switch
              label={t.readAloud}
              checked={readAloudEnabled}
              onChange={(checked) => setSettings({ readAloudEnabled: checked })}
            />
          </SettingRow>
          <SettingRow Icon={Music} tone="tertiary" label={t.soundEffects} hint={t.soundEffectsHint}>
            <Switch
              label={t.soundEffects}
              checked={soundEffectsEnabled}
              onChange={(checked) => setSettings({ soundEffectsEnabled: checked })}
            />
          </SettingRow>
          <SettingRow Icon={Wind} tone="secondary" label={t.reduceMotion} hint={t.reduceMotionHint}>
            <Switch
              label={t.reduceMotion}
              checked={reduceMotion}
              onChange={(checked) => setSettings({ reduceMotion: checked })}
            />
          </SettingRow>
          {/* Dreamy's own rows, lit together by his guide. */}
          <div data-guide="settings-dreamy" className="divide-y divide-hairline">
            <SettingRow Icon={Bot} tone="primary" label={t.hideDreamy} hint={t.hideDreamyHint}>
              <Switch
                label={t.hideDreamy}
                checked={hideDreamy}
                onChange={(checked) => setSettings({ hideDreamy: checked })}
              />
            </SettingRow>
            <SettingRow
              Icon={Sparkles}
              tone="secondary"
              label={t.replayGuide}
              hint={t.replayGuideHint}
            >
              <Button
                variant="secondary"
                onClick={() => {
                  useGuideStore.getState().start();
                  router.push("/");
                }}
              >
                {t.replayGuideButton}
              </Button>
            </SettingRow>
          </div>
        </div>
      </Card>

      <AccountCard />
    </div>
  );
}
