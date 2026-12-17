import { getQuizzesByCareer } from "@/content/quizzes";
import { getSimulationsByCareer } from "@/content/scenarios";
import { getStudiesByCareer } from "@/content/studies";

/** Listed in the order of the core loop: lesson, then quiz, then scenario. */
export const ACTIVITY_KINDS = ["study", "quiz", "scenario"] as const;
export type ActivityKind = (typeof ACTIVITY_KINDS)[number];

export interface ActivitySummary {
  id: string;
  i18n: { en: { title: string }; ms: { title: string } };
}

export interface KindProgress {
  completed: number;
  total: number;
  /** First activity not completed yet, or null when all are done. */
  next: ActivitySummary | null;
  first: ActivitySummary | null;
}

export interface CareerProgress {
  kinds: Record<ActivityKind, KindProgress>;
  completed: number;
  total: number;
  next: { kind: ActivityKind; activity: ActivitySummary } | null;
}

const ROUTES: Record<ActivityKind, string> = {
  study: "/modes/study",
  quiz: "/modes/quiz",
  scenario: "/simulation",
};

export function activityHref(kind: ActivityKind, activityId?: string): string {
  return activityId ? `${ROUTES[kind]}?id=${encodeURIComponent(activityId)}` : ROUTES[kind];
}

function summarise(activities: ActivitySummary[], completedIds: string[]): KindProgress {
  const remaining = activities.filter((activity) => !completedIds.includes(activity.id));
  return {
    completed: activities.length - remaining.length,
    total: activities.length,
    next: remaining[0] ?? null,
    first: activities[0] ?? null,
  };
}

/** A student's progress through one career's lessons, quizzes, and scenarios. */
export function getCareerProgress(careerId: string, completedIds: string[]): CareerProgress {
  const kinds = {
    study: summarise(getStudiesByCareer(careerId), completedIds),
    quiz: summarise(getQuizzesByCareer(careerId), completedIds),
    scenario: summarise(getSimulationsByCareer(careerId), completedIds),
  };
  const nextKind = ACTIVITY_KINDS.find((kind) => kinds[kind].next);
  return {
    kinds,
    completed: ACTIVITY_KINDS.reduce((sum, kind) => sum + kinds[kind].completed, 0),
    total: ACTIVITY_KINDS.reduce((sum, kind) => sum + kinds[kind].total, 0),
    next: nextKind ? { kind: nextKind, activity: kinds[nextKind].next! } : null,
  };
}
