import { getQuizzesByCareer } from "@/content/quizzes";
import { getSimulationsByCareer } from "@/content/scenarios";
import { getStudiesByCareer } from "@/content/studies";
import { computeLevel } from "@/features/progression/math";

/** Must match the quest id the dashboard completes. */
export const DAILY_QUEST_ID = "quest-btn-1";

export type NotificationKind = "lesson" | "quiz" | "scenario" | "quest" | "level" | "careerDone";

export interface ProgressNotification {
  /** Stable, so a notification the student has read stays read. */
  id: string;
  kind: NotificationKind;
  href: string;
  /** Title of the lesson, quiz or scenario in both languages. */
  activityTitle?: { en: string; ms: string };
  level?: number;
}

export interface NotificationInput {
  careerId: string;
  totalXp: number;
  completedActivityIds: string[];
  completedQuests: string[];
}

interface Activity {
  id: string;
  i18n: { en: { title: string }; ms: { title: string } };
}

/** Alerts built only from the student's own progress. Nothing here is invented or external. */
export function buildNotifications(input: NotificationInput): ProgressNotification[] {
  const { careerId, totalXp, completedActivityIds, completedQuests } = input;
  const done = new Set(completedActivityIds);
  const notifications: ProgressNotification[] = [];

  const level = computeLevel(totalXp);
  if (level > 1) {
    notifications.push({ id: `level-${level}`, kind: "level", href: "/profile", level });
  }

  if (!completedQuests.includes(DAILY_QUEST_ID) && !done.has(DAILY_QUEST_ID)) {
    notifications.push({ id: DAILY_QUEST_ID, kind: "quest", href: "/" });
  }

  const groups: [NotificationKind, string, Activity[]][] = [
    ["lesson", "/modes/study", getStudiesByCareer(careerId)],
    ["quiz", "/modes/quiz", getQuizzesByCareer(careerId)],
    ["scenario", "/simulation", getSimulationsByCareer(careerId)],
  ];

  let remaining = 0;
  for (const [kind, path, activities] of groups) {
    const next = activities.find((activity) => !done.has(activity.id));
    if (!next) continue;
    remaining += 1;
    notifications.push({
      id: `${kind}-${next.id}`,
      kind,
      href: `${path}?career=${careerId}&id=${next.id}`,
      activityTitle: { en: next.i18n.en.title, ms: next.i18n.ms.title },
    });
  }

  const hasActivities = groups.some(([, , activities]) => activities.length > 0);
  if (hasActivities && remaining === 0) {
    notifications.push({ id: `career-done-${careerId}`, kind: "careerDone", href: "/paths" });
  }

  return notifications;
}
