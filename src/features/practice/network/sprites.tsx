import type { ReactNode } from "react";

/** Small drawings for the maps, all in an 80 by 64 box that stands on its bottom edge. */

const Box = ({ children }: { children: ReactNode }) => (
  <svg viewBox="0 0 80 64" className="h-full w-full overflow-visible" aria-hidden="true">
    <ellipse cx="40" cy="61" rx="34" ry="5" className="fill-scene-night" opacity=".35" />
    {children}
  </svg>
);

const WINDOWS = [
  [13, 34],
  [13, 44],
  [32, 18],
  [42, 18],
  [32, 29],
  [42, 29],
  [32, 40],
  [42, 40],
  [60, 30],
  [60, 41],
];

/** A town. Its windows go dark as it runs short. */
export function Town({ lit }: { lit: number }) {
  const on = Math.round(lit * WINDOWS.length);
  return (
    <Box>
      <path d="M8 28h18v34H8z" className="fill-scene-blanket" />
      <path d="M27 11h25v51H27z" className="fill-scene-glass" />
      <path d="M53 24h19v38H53z" className="fill-scene-metal" />
      {WINDOWS.map(([x, y], n) => (
        <path
          key={n}
          d={`M${x} ${y}h6v6h-6z`}
          className={`transition-colors duration-500 ${n < on ? "fill-scene-sun" : "fill-scene-night"}`}
        />
      ))}
      <path d="M35 53h9v9h-9z" className="fill-scene-wall-dark" />
    </Box>
  );
}

function Rack({ x, tall }: { x: number; tall: number }) {
  return (
    <g>
      <path d={`M${x} ${62 - tall}h20v${tall}h-20z`} className="fill-scene-wall-dark" />
      {Array.from({ length: Math.floor(tall / 9) }, (_, n) => (
        <g key={n}>
          <path d={`M${x + 2.5} ${65 - tall + n * 9}h15v6h-15z`} className="fill-scene-chair" />
          <circle cx={x + 6} cy={68 - tall + n * 9} r="1.6" className="fill-scene-good" />
        </g>
      ))}
    </g>
  );
}

function Panel({ x, y }: { x: number; y: number }) {
  return (
    <g>
      <path d={`M${x + 12} ${y + 14}v8`} className="stroke-scene-metal" strokeWidth="3" />
      <path d={`M${x + 4} ${y}h24l-5 15H${x - 1}z`} className="fill-scene-water" />
      <path
        d={`M${x + 12} ${y}l-3 15M${x + 20} ${y}l-3 15M${x + 1.5} ${y + 7.5}h24`}
        className="stroke-scene-sheet"
        strokeWidth="1.2"
      />
    </g>
  );
}

/** How full a store is, as a bar in the drawing itself. */
function Fill({ x, y, w, h, full }: { x: number; y: number; w: number; h: number; full: number }) {
  return (
    <>
      <path d={`M${x} ${y}h${w}v${h}h${-w}z`} className="fill-scene-night" />
      <path
        d={`M${x} ${y + h}h${w}v${-h * full}h${-w}z`}
        className="fill-scene-good transition-[d] duration-200"
      />
    </>
  );
}

interface SpriteProps {
  /** Not working at the moment. */
  off: boolean;
  /** For stores, from 0 to 1. */
  full: number;
}

const DRAWINGS: Record<string, (props: SpriteProps) => ReactNode> = {
  centre: () => (
    <>
      <path d="M4 22h72v40H4z" className="fill-scene-sheet" />
      <path d="M1 18h78v7H1z" className="fill-scene-blanket" />
      <Rack x={8} tall={33} />
      <Rack x={30} tall={33} />
      <Rack x={52} tall={33} />
    </>
  ),
  server: () => (
    <>
      <Rack x={18} tall={46} />
      <Rack x={42} tall={36} />
    </>
  ),
  port: () => (
    <>
      <path d="M0 50q10-5 20 0t20 0 20 0 20 0v12H0z" className="fill-scene-water" />
      <path d="M4 40h52l-7 15H12z" className="fill-scene-chair" />
      <path d="M12 29h11v11H12z" className="fill-scene-bad" />
      <path d="M24 29h11v11H24z" className="fill-scene-leaf" />
      <path d="M18 18h11v10H18z" className="fill-scene-sun" />
      <path d="M40 25h9v15h-9z" className="fill-scene-sheet" />
      <path
        d="M66 62V8H34M66 22L52 8M34 8v8"
        className="stroke-scene-sun"
        fill="none"
        strokeWidth="3.5"
      />
    </>
  ),
  depot: () => (
    <>
      <path d="M8 26h40v28H8z" className="fill-scene-sheet" />
      <path d="M50 34h14l9 11v9H50z" className="fill-scene-bad" />
      <path d="M54 38h8l5 7H54z" className="fill-scene-night" />
      <circle cx="20" cy="55" r="7" className="fill-person-ink" />
      <circle cx="59" cy="55" r="7" className="fill-person-ink" />
      <circle cx="20" cy="55" r="3" className="fill-scene-metal" />
      <circle cx="59" cy="55" r="3" className="fill-scene-metal" />
    </>
  ),
  warehouse: ({ full }) => (
    <>
      <path d="M4 26L40 8l36 18v36H4z" className="fill-scene-blanket" />
      <Fill x={16} y={31} w={48} h={31} full={full} />
      <path
        d="M16 41h48M16 51h48M32 31v31M48 31v31"
        className="stroke-scene-blanket"
        strokeWidth="2"
      />
    </>
  ),
  solar: () => (
    <>
      <Panel x={8} y={18} />
      <Panel x={42} y={18} />
      <Panel x={4} y={39} />
      <Panel x={40} y={39} />
    </>
  ),
  wind: () => (
    <>
      <path d="M38 62l1.5-40h2L43 62z" className="fill-scene-sheet" />
      <g className="network-turbine fill-scene-sheet">
        <path d="M40.5 21l-3-20q3-3 4.5 2zM41 22l18.5 9q1 4-4 3.5zM40 22L23 33.5q-4-1.5-1.5-5z" />
      </g>
      <circle cx="40.5" cy="22" r="3" className="fill-scene-metal" />
    </>
  ),
  battery: ({ full }) => (
    <>
      <path d="M32 6h16v7H32z" className="fill-scene-metal" />
      <path d="M18 12h44v50H18z" className="fill-scene-sheet" />
      <Fill x={23} y={17} w={34} h={40} full={full} />
      <path d="M43 22L32 39h7l-3 14 12-18h-7z" className="fill-scene-sun" />
    </>
  ),
  gas: ({ off }) => (
    <>
      {!off && (
        <g className="network-smoke fill-scene-metal">
          <circle cx="26" cy="9" r="6" />
          <circle cx="34" cy="3" r="5" />
          <circle cx="52" cy="13" r="5" />
        </g>
      )}
      <path d="M20 18h11l3 44H17z" className="fill-scene-sheet" />
      <path d="M47 22h9l3 40H44z" className="fill-scene-sheet" />
      <path d="M19.5 24h12l.5 6H19zM46.5 28h10l.5 6H46z" className="fill-scene-bad" />
      <path d="M8 46h64v16H8z" className="fill-scene-chair" />
    </>
  ),
};

/** A building by its id. */
export function Sprite({ id, off, full }: SpriteProps & { id: string }) {
  return <Box>{DRAWINGS[id]({ off, full })}</Box>;
}
