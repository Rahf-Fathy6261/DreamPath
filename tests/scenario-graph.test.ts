import { describe, expect, it } from "vitest";
import { CAREERS } from "@/content/careers";
import {
  SCENARIOS,
  SIMULATIONS,
  getScenarioById,
  getSimulationsByCareer,
} from "@/content/scenarios";
import { QUIZZES, getQuizzesByCareer } from "@/content/quizzes";
import { STUDY_LESSONS, getStudiesByCareer } from "@/content/studies";
import { QuizSchema, ScenarioSchema, StudyLessonSchema } from "@/content/schemas";
import {
  applyScenarioChoice,
  computeScenarioTotalXp,
  createInitialScenarioSession,
  getScenarioNode,
  scoreQuizSubmission,
  validateScenarioGraph,
} from "@/features/practice/logic";

describe("scenario graph & practice registries", () => {
  it("validates every registered scenario with Zod and graph integrity checks", () => {
    expect(SCENARIOS.length).toBeGreaterThan(0);

    for (const scenario of SCENARIOS) {
      const schemaResult = ScenarioSchema.safeParse(scenario);
      expect(schemaResult.success, `Scenario ${scenario.id} failed Zod`).toBe(true);

      const graphResult = validateScenarioGraph(scenario);
      expect(
        graphResult.valid,
        `Scenario ${scenario.id} graph errors: ${graphResult.errors.join("; ")}`
      ).toBe(true);
      expect(graphResult.reachableNodeIds).toContain(scenario.startNodeId);
    }
  });

  it("detects dangling nextNodeId in malformed scenario graphs", () => {
    const broken = {
      ...SCENARIOS[0],
      nodes: [
        {
          ...SCENARIOS[0].nodes[0],
          choices: [
            {
              ...SCENARIOS[0].nodes[0].choices![0],
              nextNodeId: "non-existent-node",
            },
          ],
        },
      ],
    };

    const result = validateScenarioGraph(broken);
    expect(result.valid).toBe(false);
    expect(result.errors.some((e) => e.includes("non-existent-node"))).toBe(true);
  });

  it("traverses scenario choices and sums unique choice XP + terminal XP", () => {
    const scenario = getScenarioById("se-incident-1")!;
    let session = createInitialScenarioSession(scenario);

    session = applyScenarioChoice(session, scenario, "choice-param");
    expect(session.currentNodeId).toBe("node-2");

    session = applyScenarioChoice(session, scenario, "choice-hash");
    expect(session.currentNodeId).toBe("node-win");

    const terminalNode = getScenarioNode(scenario, session.currentNodeId);
    const totalXp = computeScenarioTotalXp(session, terminalNode);
    // 30 + 20 (choice-param) + 30 + 10 (choice-hash) + 30 (node-win) = 120 XP
    expect(totalXp).toBe(120);
  });

  it("validates registered quizzes and studies and scores quiz submissions", () => {
    for (const quiz of QUIZZES) {
      expect(QuizSchema.safeParse(quiz).success).toBe(true);
    }
    for (const study of STUDY_LESSONS) {
      expect(StudyLessonSchema.safeParse(study).success).toBe(true);
    }

    const quiz = QUIZZES[0];
    const allCorrect = Object.fromEntries(quiz.questions.map((q) => [q.id, q.correctLabel]));
    const score = scoreQuizSubmission(quiz, allCorrect);
    expect(score.correctCount).toBe(5);
    expect(score.xpAwarded).toBe(60);
    expect(score.stars).toBe(3);
  });

  const CORE_TRACKS = ["software-cloud-engineer", "ai-data-scientist", "healthcare-nursing"];

  it.each(CAREERS.map((c) => c.id))("gives %s its lessons, quizzes, and scenarios", (careerId) => {
    const minimum = CORE_TRACKS.includes(careerId) ? 2 : 1;

    expect(getStudiesByCareer(careerId).length).toBeGreaterThanOrEqual(minimum);
    expect(getQuizzesByCareer(careerId).length).toBeGreaterThanOrEqual(minimum);
    expect(getSimulationsByCareer(careerId).length).toBeGreaterThanOrEqual(minimum);
  });

  it("has no practice content for unlisted careers and no reused activity ids", () => {
    const content = [...STUDY_LESSONS, ...QUIZZES, ...SIMULATIONS];
    const careerIds = new Set(CAREERS.map((c) => c.id));

    expect(content.filter((item) => !careerIds.has(item.careerId)).map((i) => i.id)).toEqual([]);
    // XP is awarded once per activity id, so a duplicate would silently award nothing.
    expect(new Set(content.map((item) => item.id)).size).toBe(content.length);
  });

  it("offers four options per quiz question with the same labels in en and ms", () => {
    for (const quiz of QUIZZES) {
      for (const question of quiz.questions) {
        for (const locale of ["en", "ms"] as const) {
          expect(
            question.i18n[locale].options.map((o) => o.label),
            `${quiz.id} ${question.id} ${locale}`
          ).toEqual(["A", "B", "C", "D"]);
        }
      }
    }
  });
});
