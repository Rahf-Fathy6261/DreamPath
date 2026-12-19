import { Heart, Thermometer, Wind } from "lucide-react";
import { copy } from "@/content/i18n/sections/nightShift";
import type { Locale } from "@/content/schemas";
import type { Vitals } from "@/content/shifts/night-shift";
import { READINGS, judge } from "@/features/practice/night-shift/engine";
import { cn } from "@/lib/utils";

const ICONS = { heart: Heart, breathing: Wind, temperature: Thermometer };

/** Four results in plain words. A red one is a problem. */
export function Gauges({
  vitals,
  locale,
  className,
}: {
  vitals: Vitals;
  locale: Locale;
  className?: string;
}) {
  return (
    <span className={cn("grid grid-cols-2 gap-1", className)} aria-hidden="true">
      {READINGS.map((name) => {
        const level = judge(name, vitals[name]);
        const Icon = name === "oxygen" ? null : ICONS[name];
        return (
          <span
            key={name}
            className={cn(
              "flex h-6 w-14 items-center justify-center gap-1 rounded-lg text-[11px] font-bold transition-colors duration-500",
              level === "ok" ? "bg-scene-wall-dark text-scene-good" : "bg-scene-bad text-person-ink"
            )}
          >
            {Icon ? <Icon className="h-3.5 w-3.5 shrink-0" /> : <span>O₂</span>}
            {copy[locale].levels[name][level]}
          </span>
        );
      })}
    </span>
  );
}
