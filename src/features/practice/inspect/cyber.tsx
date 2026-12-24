import { AtSign, Bug, FileText, MapPin, ShieldCheck } from "lucide-react";
import type { CyberView } from "@/content/games/cybersecurity";
import type { Part } from "@/features/practice/inspect/engine";
import type { InspectLooks } from "@/features/practice/inspect/InspectBoard";

const viewOf = (part: Part) => part.view as CyberView;
const later = (minutes: number, labels: Record<string, string>) =>
  minutes < 120 ? `${minutes} ${labels.minutes}` : `${Math.round(minutes / 60)} ${labels.hours}`;

/** Server racks with blinking lights. */
function Wall() {
  return (
    <svg
      viewBox="0 0 1000 300"
      preserveAspectRatio="xMidYMax slice"
      className="absolute inset-0 h-full w-full bg-scene-night"
    >
      {Array.from({ length: 8 }, (_, rack) => (
        <g key={rack} transform={`translate(${rack * 130 - 10} 20)`}>
          <path d="M0 0h112v260H0z" className="fill-scene-wall-dark" />
          {Array.from({ length: 8 }, (_, unit) => (
            <g key={unit}>
              <path d={`M8 ${10 + unit * 30}h96v22H8z`} className="fill-scene-wall" />
              <path
                d={`M44 ${21 + unit * 30}h50`}
                className="stroke-scene-wall-dark"
                strokeWidth="6"
                strokeDasharray="4 3"
              />
              <circle cx="18" cy={21 + unit * 30} r="3.2" className="fill-scene-good" />
              <circle
                cx="29"
                cy={21 + unit * 30}
                r="3.2"
                className={(rack + unit) % 4 === 0 ? "fill-scene-sun" : "fill-scene-day"}
              />
            </g>
          ))}
        </g>
      ))}
    </svg>
  );
}

function PartView({ part, labels }: { part: Part; labels: Record<string, string> }) {
  const view = viewOf(part);
  if (view.kind === "sender") {
    const [user, domain] = view.address.split("@");
    return (
      <>
        <AtSign className="h-9 w-9 sm:h-12 sm:w-12 text-scene-chair" />
        <span className="max-w-full text-base leading-tight break-words sm:text-xl">
          {user}
          <wbr />
          <span className="font-extrabold">@{domain}</span>
        </span>
      </>
    );
  }
  if (view.kind === "file") {
    return (
      <>
        <FileText className="h-11 w-11 sm:h-16 sm:w-16 fill-scene-day" strokeWidth={1.4} />
        <span className="max-w-full text-base font-bold break-all sm:text-xl">{view.name}</span>
      </>
    );
  }
  if (view.kind === "login") {
    return (
      <>
        <svg viewBox="0 0 200 84" className="w-full max-w-26 sm:max-w-60" aria-hidden="true">
          {view.far ? (
            <path d="M0 54q50-12 100 0t100 0v30H0z" className="fill-scene-water" opacity=".5" />
          ) : (
            <path d="M0 58q40-24 80-10t70-8 50 8v36H0z" className="fill-scene-leaf" opacity=".7" />
          )}
          <path
            d="M34 58Q100 -22 166 58"
            className="animate-path stroke-person-ink"
            fill="none"
            strokeWidth="2.5"
            strokeDasharray="6 6"
          />
          <MapPin x="21" y="34" width="26" height="26" className="fill-scene-bad" />
          <MapPin x="153" y="34" width="26" height="26" className="fill-scene-bad" />
        </svg>
        <span className="flex w-full max-w-60 justify-between gap-2 text-xs leading-tight font-bold sm:text-sm">
          <span>{view.from}</span>
          <span>{view.to}</span>
        </span>
        <span className="text-sm font-extrabold sm:text-base">{later(view.minutes, labels)}</span>
      </>
    );
  }
  return (
    <>
      {view.virus ? (
        <Bug className="h-10 w-10 sm:h-14 sm:w-14 fill-scene-bad" strokeWidth={1.5} />
      ) : (
        <ShieldCheck className="h-10 w-10 sm:h-14 sm:w-14 fill-scene-good" strokeWidth={1.5} />
      )}
      <span className="text-base font-bold">{view.virus ? labels.virus : labels.clean}</span>
    </>
  );
}

export const CYBER_LOOKS: InspectLooks = {
  Wall,
  PartView,
  describe: (part, labels) => {
    const view = viewOf(part);
    if (view.kind === "sender") return view.address;
    if (view.kind === "file") return view.name;
    if (view.kind === "login") return `${view.from}, ${view.to}, ${later(view.minutes, labels)}`;
    return view.virus ? labels.virus : labels.clean;
  },
};
