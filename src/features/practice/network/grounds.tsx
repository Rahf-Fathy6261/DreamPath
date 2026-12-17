import type { ReactNode } from "react";

/** The land under each map. Only decoration, and the same on every map. */
const Land = ({ className, children }: { className: string; children: ReactNode }) => (
  <svg
    aria-hidden="true"
    viewBox="0 0 1000 600"
    preserveAspectRatio="xMidYMid slice"
    className={`absolute inset-0 h-full w-full ${className}`}
  >
    {children}
  </svg>
);

/** A circuit board. */
export function CloudGround() {
  return (
    <Land className="bg-scene-wall-dark">
      <g fill="none" className="stroke-scene-wall" strokeWidth="5">
        <path d="M0 90h180l60 60h220l50-50h490M0 250h90l70 70h240M1000 220H760l-60 60H520M0 480h260l60-60h180l80 80h420M140 600V480M620 0v110l60 60M860 600V440l-60-60H640M380 0v90M300 600V500" />
      </g>
      <g className="fill-scene-wall">
        {[
          [400, 320],
          [520, 280],
          [640, 380],
          [680, 170],
          [380, 90],
          [300, 500],
          [140, 480],
          [860, 440],
        ].map(([x, y]) => (
          <circle key={`${x}-${y}`} cx={x} cy={y} r="11" />
        ))}
      </g>
    </Land>
  );
}

/** Fields, a river and the coast. */
export function LogisticsGround() {
  return (
    <Land className="bg-scene-wall">
      <path
        d="M0 0h150q50 120 10 230t20 210-40 160H0z"
        className="fill-scene-water"
        opacity=".45"
      />
      <path
        d="M150 0q50 120 10 230t20 210-40 160"
        fill="none"
        className="stroke-scene-sun"
        strokeWidth="9"
        opacity=".5"
      />
      <path
        d="M1000 150Q820 190 760 300T520 420 170 500"
        fill="none"
        className="stroke-scene-water"
        strokeWidth="20"
        opacity=".4"
      />
      <g className="fill-scene-leaf" opacity=".28">
        <path d="M260 60l150-30 30 110-160 30zM620 30l180-10 20 110-180 20zM300 260l140-30 40 110-150 30zM820 340l160-30v150l-140 20zM560 470l170-20 20 120-180 20z" />
      </g>
    </Land>
  );
}

/** Hills. */
export function EnergyGround() {
  return (
    <Land className="bg-scene-wall">
      <g className="fill-scene-leaf">
        <path d="M0 160Q160 70 340 150t360-20 300 30v440H0z" opacity=".22" />
        <path d="M0 320q200-100 420-10t380-20 200 10v300H0z" opacity=".2" />
        <path d="M0 480q240-90 480 0t520-20v140H0z" opacity=".22" />
      </g>
      <circle cx="905" cy="75" r="42" className="fill-scene-sun" opacity=".9" />
    </Land>
  );
}
