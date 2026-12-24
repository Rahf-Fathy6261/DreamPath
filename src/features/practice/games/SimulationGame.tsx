import type { Locale } from "@/content/schemas";
import { GameFrame } from "@/features/practice/games/GameFrame";
import { CYBER_KIT, FINTECH_KIT } from "@/features/practice/inspect/kit";
import { AI_KIT, CHIP_KIT, DATA_KIT } from "@/features/practice/investigate/kit";
import { CLOUD_KIT, ENERGY_KIT, LOGISTICS_KIT } from "@/features/practice/network/kit";
import { NIGHT_SHIFT_KIT } from "@/features/practice/night-shift/kit";
import { SITE_KIT } from "@/features/practice/site/kit";

interface SimulationGameProps {
  id: string;
  locale: Locale;
  localHref: (path: string) => string;
}

/** Finds the game for an activity. Each kind of game has its own state, so each gets a line. */
export function SimulationGame({ id, ...frame }: SimulationGameProps) {
  if (id === NIGHT_SHIFT_KIT.activity.id) return <GameFrame kit={NIGHT_SHIFT_KIT} {...frame} />;
  if (id === SITE_KIT.activity.id) return <GameFrame kit={SITE_KIT} {...frame} />;
  if (id === CYBER_KIT.activity.id) return <GameFrame kit={CYBER_KIT} {...frame} />;
  if (id === FINTECH_KIT.activity.id) return <GameFrame kit={FINTECH_KIT} {...frame} />;
  if (id === CLOUD_KIT.activity.id) return <GameFrame kit={CLOUD_KIT} {...frame} />;
  if (id === LOGISTICS_KIT.activity.id) return <GameFrame kit={LOGISTICS_KIT} {...frame} />;
  if (id === ENERGY_KIT.activity.id) return <GameFrame kit={ENERGY_KIT} {...frame} />;
  if (id === CHIP_KIT.activity.id) return <GameFrame kit={CHIP_KIT} {...frame} />;
  if (id === DATA_KIT.activity.id) return <GameFrame kit={DATA_KIT} {...frame} />;
  if (id === AI_KIT.activity.id) return <GameFrame kit={AI_KIT} {...frame} />;
  return null;
}
