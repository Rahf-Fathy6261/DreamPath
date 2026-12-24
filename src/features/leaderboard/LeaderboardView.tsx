"use client";

import React, { useState } from "react";
import { Trophy, Wallet } from "lucide-react";
import { Badge, Button, Card, PageHeader } from "@/components/ui";
import { CAREERS, getCareerById } from "@/content/careers";
import { copy as leaderboardCopy } from "@/content/i18n/sections/leaderboard";
import { copy as sharedCopy } from "@/content/i18n/sections/shared";
import { LEADERBOARD_ENTRIES } from "@/data/leaderboard";
import { rankEntries } from "@/features/leaderboard/ranking";
import { useRemoteLeaderboard } from "@/features/leaderboard/useRemoteLeaderboard";
import { useProfileStore } from "@/features/profile/useProfileStore";
import { useProgressionStore } from "@/features/progression/useProgressionStore";
import { getDictionary } from "@/lib/i18n";
import { useHydrated } from "@/lib/useHydrated";
import { useLocale } from "@/lib/useLocale";

export function LeaderboardView() {
  const { totalXp, simulatedSalary } = useProgressionStore();
  const { nickname, avatarChar, activeCareerId, leaderboardOptIn } = useProfileStore();
  const [selectedCareerId, setSelectedCareerId] = useState("all");
  const remoteEntries = useRemoteLeaderboard(leaderboardOptIn);
  const hydrated = useHydrated();
  const locale = useLocale();
  const t = leaderboardCopy[locale];
  const shared = sharedCopy[locale];
  const dict = getDictionary(locale).leaderboard;

  const rankedEntries = rankEntries({
    remoteEntries,
    sampleEntries: LEADERBOARD_ENTRIES,
    student: {
      username: nickname,
      avatarChar: avatarChar || "D",
      totalXp,
      simulatedSalary,
      activeCareerId,
    },
    optedIn: leaderboardOptIn,
    careerId: selectedCareerId,
  });
  const userRank = rankedEntries.findIndex((e) => e.isCurrentUser) + 1;
  const rankLabel = userRank > 0 ? `#${userRank}` : t.privateRank;

  // Saved progress only exists in the browser.
  if (!hydrated) return null;

  return (
    <div className="flex flex-col w-full gap-7 animate-fade-in max-w-7xl mx-auto pb-12">
      <PageHeader
        eyebrow={t.eyebrow}
        title={dict.pageTitle}
        subtitle={t.subtitle(CAREERS.length)}
      />

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="p-5 flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold text-on-surface-variant uppercase tracking-wide">
              {t.yourRank}
            </span>
            <p className="text-2xl font-bold text-on-surface mt-0.5">{rankLabel}</p>
          </div>
          <div className="w-11 h-11 rounded-xl bg-primary-container text-on-primary-fixed flex items-center justify-center">
            <Trophy className="w-5 h-5" aria-hidden="true" />
          </div>
        </Card>

        <Card className="p-5 flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold text-on-surface-variant uppercase tracking-wide">
              {t.virtualSalary}
            </span>
            <p className="text-2xl font-bold text-secondary mt-0.5">
              RM {simulatedSalary.toLocaleString()}{" "}
              <span className="text-xs font-normal text-on-surface-variant">{shared.perMonth}</span>
            </p>
          </div>
          <div className="w-11 h-11 rounded-xl bg-secondary-container text-on-secondary-fixed flex items-center justify-center">
            <Wallet className="w-5 h-5" aria-hidden="true" />
          </div>
        </Card>

        <Card className="p-5 flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold text-on-surface-variant uppercase tracking-wide">
              {t.totalXp}
            </span>
            <p className="text-2xl font-bold text-on-surface mt-0.5">
              {totalXp.toLocaleString()} XP
            </p>
          </div>
          <Badge variant="sunshine">{shared.estimatedMy}</Badge>
        </Card>
      </div>

      {/* Career Filter Pills */}
      <div className="flex flex-wrap gap-2">
        <Button
          size="sm"
          variant={selectedCareerId === "all" ? "primary" : "secondary"}
          onClick={() => setSelectedCareerId("all")}
        >
          {dict.allCareers}
        </Button>
        {CAREERS.map((career) => (
          <Button
            key={career.id}
            size="sm"
            variant={selectedCareerId === career.id ? "primary" : "secondary"}
            onClick={() => setSelectedCareerId(career.id)}
          >
            {career.i18n[locale].title}
          </Button>
        ))}
      </div>

      {/* Leaderboard Table */}
      <Card padding="none" className="overflow-hidden" data-guide="leaderboard">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-hairline bg-surface-container-low text-[11px] font-bold uppercase tracking-wider text-on-surface-variant">
                <th className="py-3.5 px-5">{dict.rankHeader}</th>
                <th className="py-3.5 px-5">{dict.playerHeader}</th>
                <th className="py-3.5 px-5">{dict.careerHeader}</th>
                <th className="py-3.5 px-5 text-right">{dict.xpHeader}</th>
                <th className="py-3.5 px-5 text-right">{dict.salaryHeader}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-hairline text-sm">
              {rankedEntries.map((entry, idx) => {
                const career = getCareerById(entry.activeCareerId);
                return (
                  <tr
                    key={`${entry.username}-${idx}`}
                    className={
                      entry.isCurrentUser
                        ? "bg-primary-container/35 font-semibold"
                        : "hover:bg-surface-container-low/60 transition-colors"
                    }
                  >
                    <td className="py-3.5 px-5 font-bold text-on-surface">#{idx + 1}</td>
                    <td className="py-3.5 px-5">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-primary-fixed text-on-primary-fixed font-bold text-xs flex items-center justify-center shrink-0">
                          {entry.avatarChar}
                        </div>
                        <span className="text-on-surface">{entry.username}</span>
                        {entry.isCurrentUser && <Badge variant="sky">{dict.youBadge}</Badge>}
                      </div>
                    </td>
                    <td className="py-3.5 px-5 text-on-surface-variant">
                      {career?.i18n[locale].title ?? entry.activeCareerId}
                    </td>
                    <td className="py-3.5 px-5 text-right font-bold text-on-surface">
                      {entry.totalXp.toLocaleString()} XP
                    </td>
                    <td className="py-3.5 px-5 text-right font-bold text-secondary">
                      RM {entry.simulatedSalary.toLocaleString()} {shared.perMonth}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
