import { Heart, Thermometer, Waves, Wind } from "lucide-react";
import type { Vitals } from "@/content/shifts/night-shift";
import { cn } from "@/lib/utils";

/** The scale of each gauge and its normal zone. */
const SCALES = {
  heart: { icon: Heart, from: 40, to: 150, normal: [60, 100] },
  oxygen: { icon: Waves, from: 80, to: 100, normal: [95, 100] },
  breathing: { icon: Wind, from: 4, to: 36, normal: [12, 20] },
  temperature: { icon: Thermometer, from: 33.5, to: 41, normal: [36, 37.5] },
} as const;

export const READINGS = Object.keys(SCALES) as (keyof Vitals)[];

/** Four gauges. The green part is normal, and a marker outside it turns red and gets bigger. */
export function Gauges({ vitals, className }: { vitals: Vitals; className?: string }) {
  return (
    <span className={cn("flex justify-center gap-2", className)} aria-hidden="true">
      {READINGS.map((name) => {
        const { icon: Icon, from, to, normal } = SCALES[name];
        const at = (value: number) =>
          Math.max(0, Math.min(100, ((value - from) / (to - from)) * 100));
        const ok = vitals[name] >= normal[0] && vitals[name] <= normal[1];
        return (
          <span key={name} className="flex flex-col items-center gap-1">
            <span className="relative h-9 w-2 rounded-full bg-surface-container-highest">
              <span
                className="absolute inset-x-0 rounded-full bg-scene-good"
                style={{ bottom: `${at(normal[0])}%`, top: `${100 - at(normal[1])}%` }}
              />
              <span
                className={cn(
                  "absolute left-1/2 -translate-x-1/2 translate-y-1/2 rounded-full border-2 border-scene-wall-dark transition-[bottom] duration-500",
                  ok ? "h-3 w-3 bg-scene-sheet" : "h-4 w-4 bg-scene-bad"
                )}
                style={{ bottom: `${at(vitals[name])}%` }}
              />
            </span>
            <Icon className={cn("h-3.5 w-3.5", ok ? "text-scene-good" : "text-scene-bad")} />
          </span>
        );
      })}
    </span>
  );
}
