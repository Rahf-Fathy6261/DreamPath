import { describe, expect, it } from "vitest";
import { getQuizzesByCareer } from "@/content/quizzes";
import { getSimulationsByCareer } from "@/content/scenarios";
import { getStudiesByCareer } from "@/content/studies";
import { buildNotifications, DAILY_QUEST_ID } from "@/features/notifications/logic";

const CAREER = "healthcare-nursing";
const fresh = { careerId: CAREER, totalXp: 0, completedActivityIds: [], completedQuests: [] };

describe("progress notifications", () => {
  it("suggests the daily quest and the first lesson, quiz and scenario to a new student", () => {
    const result = buildNotifications(fresh);

    expect(result.map((n) => n.kind)).toEqual(["quest", "lesson", "quiz", "scenario"]);
    expect(result[1].href).toBe(
      `/modes/study?career=${CAREER}&id=${getStudiesByCareer(CAREER)[0].id}`
    );
  });

  it("moves on to the next lesson once one is completed", () => {
    const [first, second] = getStudiesByCareer(CAREER);
    const result = buildNotifications({ ...fresh, completedActivityIds: [first.id] });

    expect(result.find((n) => n.kind === "lesson")?.id).toBe(`lesson-${second.id}`);
  });

  it("drops the quest once claimed and announces a level reached", () => {
    const result = buildNotifications({
      ...fresh,
      totalXp: 300,
      completedQuests: [DAILY_QUEST_ID],
    });

    expect(result.some((n) => n.kind === "quest")).toBe(false);
    expect(result[0]).toMatchObject({ kind: "level", level: 2, href: "/profile" });
  });

  it("congratulates the student when every activity in the career is done", () => {
    const completedActivityIds = [
      ...getStudiesByCareer(CAREER),
      ...getQuizzesByCareer(CAREER),
      ...getSimulationsByCareer(CAREER),
    ].map((activity) => activity.id);
    const result = buildNotifications({ ...fresh, completedActivityIds });

    expect(result.map((n) => n.kind)).toEqual(["quest", "careerDone"]);
  });
});
