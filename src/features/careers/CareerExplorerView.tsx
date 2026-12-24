"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, TrendingUp, Wallet } from "lucide-react";
import { Badge, PageHeader } from "@/components/ui";
import { CAREERS, getCareerById, resolveCareerId } from "@/content/careers";
import { copy as careersCopy } from "@/content/i18n/sections/careers";
import { useProfileStore } from "@/features/profile/useProfileStore";
import { getDictionary } from "@/lib/i18n";
import { useHydrated } from "@/lib/useHydrated";
import { useLocale } from "@/lib/useLocale";

/** Shows saved browser data, so it renders after hydration to match the server. */
export function CareerExplorerView() {
  return useHydrated() ? <CareerExplorerViewContent /> : null;
}

/** All careers as short cards. Each opens its own page with the full details. */
function CareerExplorerViewContent() {
  const activeCareerId = useProfileStore((state) => state.activeCareerId);
  const locale = useLocale();
  const dict = getDictionary(locale);
  const t = careersCopy[locale];
  const activeId = getCareerById(resolveCareerId(activeCareerId))!.id;
  // Your own career first, then the rest in catalogue order.
  const careers = [...CAREERS].sort(
    (a, b) => Number(b.id === activeId) - Number(a.id === activeId)
  );

  return (
    <div className="space-y-6 max-w-6xl mx-auto w-full animate-fade-in">
      <PageHeader title={dict.careers.pageTitle} subtitle={dict.careers.pageSubtitle} />
      <p className="text-xs text-on-surface-variant -mt-3">{t.listHint}</p>

      <ul data-guide="careers" className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {careers.map((career) => {
          const info = career.i18n[locale];
          const isActive = career.id === activeId;
          return (
            <li key={career.id}>
              <Link
                href={`/paths/${career.id}`}
                className={`career-card group ${isActive ? "career-card-active" : ""}`}
              >
                <div className="flex flex-wrap items-center gap-1.5">
                  <Badge variant="neutral">{dict.careers.families[career.family]}</Badge>
                  {isActive && <Badge variant="sky">{t.yourCareer}</Badge>}
                </div>
                <div className="space-y-1">
                  <h2 className="text-base font-bold text-on-surface leading-snug">{info.title}</h2>
                  <p className="text-sm text-on-surface-variant line-clamp-2">{info.subtitle}</p>
                </div>
                <dl className="space-y-1.5 text-xs">
                  <div className="flex items-center gap-2">
                    <Wallet className="w-3.5 h-3.5 text-secondary shrink-0" aria-hidden="true" />
                    <dt className="sr-only">{dict.careers.startingSalary}</dt>
                    <dd className="font-semibold text-on-surface">
                      RM {career.salaryRange.entry[0].toLocaleString("en-MY")} – RM{" "}
                      {career.salaryRange.entry[1].toLocaleString("en-MY")}{" "}
                      <span className="font-normal text-on-surface-variant">
                        {dict.common.perMonth} · {dict.common.estimatedMy}
                      </span>
                    </dd>
                  </div>
                  <div className="flex items-center gap-2">
                    <TrendingUp className="w-3.5 h-3.5 text-primary shrink-0" aria-hidden="true" />
                    <dt className="sr-only">{dict.careers.marketDemand}</dt>
                    <dd className="text-on-surface-variant">{info.marketDemand}</dd>
                  </div>
                </dl>
                <span className="mt-auto inline-flex items-center gap-1 text-xs font-bold text-primary">
                  {t.readMore}
                  <ArrowRight
                    className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1"
                    aria-hidden="true"
                  />
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
