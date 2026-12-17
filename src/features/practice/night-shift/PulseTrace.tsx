import { cn } from "@/lib/utils";

const BEAT = "h10 q2 -3 4 0 h3 l1.5 3 l2.5 -17 l2.5 19 l1.5 -5 h4 q3 -5 6 0 h5"; /* 40 units wide */
const BEATS = 12;

/** A heart monitor line that moves one beat at a time, at the patient's real heart rate. */
export function PulseTrace({ rate, className }: { rate: number; className?: string }) {
  // Rounded, because each new speed restarts the animation.
  const steady = Math.round(rate / 8) * 8;
  return (
    <div className={cn("pulse-window h-8 overflow-hidden", className)} aria-hidden="true">
      <svg
        viewBox={`0 0 ${BEATS * 40} 24`}
        preserveAspectRatio="none"
        className="pulse-line h-full w-[200%]"
        style={{ animationDuration: `${60 / steady}s` }}
      >
        <path
          d={`M0 18 ${BEAT.repeat(BEATS)}`}
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinejoin="round"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
    </div>
  );
}
