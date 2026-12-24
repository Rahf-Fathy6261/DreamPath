import type { ScenarioContent } from "@/content/schemas";
import {
  AI_GAME,
  CHIP_GAME,
  CLOUD_GAME,
  CYBER_GAME,
  DATA_GAME,
  ENERGY_GAME,
  FINTECH_GAME,
  LOGISTICS_GAME,
  SITE_GAME,
} from "@/content/games/activities";
import { NIGHT_SHIFT } from "@/content/shifts/night-shift";
import { AI_DATA_SCIENTIST_SCENARIOS } from "./ai-data-scientist";
import { CONSTRUCTION_PROJECT_MANAGER_SCENARIOS } from "./construction-project-manager";
import { CYBERSECURITY_ANALYST_SCENARIOS } from "./cybersecurity-analyst";
import { DATA_ANALYTICS_BI_SCENARIOS } from "./data-analytics-bi";
import { GREEN_ENERGY_ENGINEER_SCENARIOS } from "./green-energy-engineer";
import { HEALTHCARE_NURSING_SCENARIOS } from "./healthcare-nursing";
import { ISLAMIC_FINTECH_SPECIALIST_SCENARIOS } from "./islamic-fintech-specialist";
import { SEMICONDUCTOR_ENGINEER_SCENARIOS } from "./semiconductor-engineer";
import { SOFTWARE_CLOUD_ENGINEER_SCENARIOS } from "./software-cloud-engineer";
import { SUPPLY_CHAIN_LOGISTICS_SCENARIOS } from "./supply-chain-logistics";

export const SCENARIOS: ScenarioContent[] = [
  ...SEMICONDUCTOR_ENGINEER_SCENARIOS,
  ...AI_DATA_SCIENTIST_SCENARIOS,
  ...CYBERSECURITY_ANALYST_SCENARIOS,
  ...SOFTWARE_CLOUD_ENGINEER_SCENARIOS,
  ...HEALTHCARE_NURSING_SCENARIOS,
  ...ISLAMIC_FINTECH_SPECIALIST_SCENARIOS,
  ...GREEN_ENERGY_ENGINEER_SCENARIOS,
  ...CONSTRUCTION_PROJECT_MANAGER_SCENARIOS,
  ...DATA_ANALYTICS_BI_SCENARIOS,
  ...SUPPLY_CHAIN_LOGISTICS_SCENARIOS,
];

/** Everything on the simulation page: playable games first, then multiple-choice scenarios. */
export const SIMULATIONS = [
  NIGHT_SHIFT,
  SITE_GAME,
  CYBER_GAME,
  FINTECH_GAME,
  CLOUD_GAME,
  LOGISTICS_GAME,
  ENERGY_GAME,
  CHIP_GAME,
  DATA_GAME,
  AI_GAME,
  ...SCENARIOS,
];

export function getSimulationsByCareer(careerId: string) {
  return SIMULATIONS.filter((simulation) => simulation.careerId === careerId);
}

export function getScenarioById(id: string): ScenarioContent | undefined {
  return SCENARIOS.find((scenario) => scenario.id === id);
}
