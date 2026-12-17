"use client";

import React from "react";
import Link from "next/link";
import { ArrowLeft, Download, RefreshCw, Square, SquareCheck } from "lucide-react";
import { CAREERS, getCareerById } from "@/content/careers";
import { copy } from "@/content/i18n/sections/resume";
import { getQuizzesByCareer } from "@/content/quizzes";
import { getSimulationsByCareer } from "@/content/scenarios";
import { getStudiesByCareer } from "@/content/studies";
import { useProfileStore } from "@/features/profile/useProfileStore";
import { useProgressionStore } from "@/features/progression/useProgressionStore";
import { ResumeControls } from "@/features/resume/ResumeControls";
import { ResumePreview } from "@/features/resume/ResumePreview";
import { useResumeDraft } from "@/features/resume/useResumeDraft";
import { useHydrated } from "@/lib/useHydrated";
import { useLocale } from "@/lib/useLocale";

export function ResumeBuilderView() {
  const locale = useLocale();
  const text = copy[locale];
  const hydrated = useHydrated();
  const draft = useResumeDraft();
  const careerId = useProfileStore((state) => state.activeCareerId);
  const { totalXp, completedActivityIds } = useProgressionStore();

  const career = (hydrated ? getCareerById(careerId) : undefined) ?? CAREERS[0];
  const careerTitle = career.i18n[locale].title;

  const countDone = (activities: { id: string }[]) =>
    activities.filter((activity) => completedActivityIds.includes(activity.id)).length;
  const progressLine = hydrated
    ? text.progressLine(
        countDone(CAREERS.flatMap((c) => getStudiesByCareer(c.id))),
        countDone(CAREERS.flatMap((c) => getQuizzesByCareer(c.id))),
        countDone(CAREERS.flatMap((c) => getSimulationsByCareer(c.id))),
        totalXp
      )
    : "";

  const CertificateIcon = draft.includeProgress ? SquareCheck : Square;

  return (
    <div className="resume-ink flex flex-col w-full animate-fade-in pb-16">
      {/* Sub-Navigation Header Bar */}
      <div className="w-full bg-white border border-slate-200 rounded-2xl p-4 mb-6 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4 print:hidden">
        {/* Left: Return navigation */}
        <div className="flex flex-wrap items-center gap-3">
          <Link
            href="/profile"
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-slate-50/80 text-slate-800 hover:bg-slate-100 transition-colors text-xs font-semibold border border-slate-200"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>{text.back}</span>
          </Link>
          <div className="h-6 w-px bg-slate-200 hidden sm:block"></div>
          <div className="flex flex-col">
            <div className="flex items-center gap-2">
              <span className="text-lg font-bold text-slate-800">{text.title}</span>
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-blue-100 text-blue-900 text-xs font-semibold">
                <RefreshCw className="w-3 h-3" aria-hidden="true" />
                <span>{text.autoSynced}</span>
              </span>
            </div>
            <p className="text-slate-500 text-xs font-normal">{text.subtitle}</p>
          </div>
        </div>

        {/* Right: Actions */}
        <div className="flex flex-wrap items-center gap-3 w-full md:w-auto justify-end">
          <button
            type="button"
            aria-pressed={draft.includeProgress}
            onClick={() => draft.patch({ includeProgress: !draft.includeProgress })}
            className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-slate-800 hover:bg-slate-50 transition-all text-xs font-semibold cursor-pointer shadow-sm"
          >
            <CertificateIcon className="w-4 h-4 text-blue-500" aria-hidden="true" />
            <span>{text.includeProgress}</span>
          </button>

          <button
            type="button"
            onClick={() => window.print()}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-100 text-blue-900 font-semibold text-xs hover:bg-blue-200 transition-all shadow-sm hover:scale-[1.02] cursor-pointer"
          >
            <Download className="w-4 h-4" aria-hidden="true" />
            <span>{text.print}</span>
          </button>
        </div>
      </div>

      <p className="mb-4 px-1 text-[11px] text-slate-500 print:hidden">
        {text.privacy}
        {draft.isSample && <span className="font-semibold"> {text.sampleNotice}</span>}
      </p>

      {/* Main Split-Screen Workspace (45% left / 55% right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <ResumeControls draft={draft} careerTitle={careerTitle} text={text} />
        <ResumePreview
          draft={draft}
          careerTitle={careerTitle}
          progressLine={progressLine}
          text={text}
        />
      </div>
    </div>
  );
}
