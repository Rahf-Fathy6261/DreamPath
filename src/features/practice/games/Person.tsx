import { cn } from "@/lib/utils";

/** How somebody looks. Colours come from the --person-* tokens in globals.css. */
export interface Look {
  skin: 1 | 2 | 3 | 4;
  hair: "short" | "long" | "bun" | "bald" | "curly" | "hijab" | "songkok" | "helmet" | "cap";
  grey?: true;
  cloth: 1 | 2 | 3 | 4 | 5 | 6;
  /** Red dots or patches on the skin. */
  spots?: true;
  glasses?: true;
}

export type Gesture =
  | "rest"
  | "chest"
  | "belly"
  | "head"
  | "throat"
  | "cough"
  | "shiver"
  | "holdArm"
  | "holdLeg"
  | "back"
  | "wave"
  | "finger";

export type Mood = "fine" | "pain" | "weak" | "annoyed" | "worried";

type Point = [x: number, y: number];
type Arm = [elbow: Point, hand: Point];

const LEFT_REST: Arm = [
  [33, 92],
  [46, 111],
];
const RIGHT_REST: Arm = [
  [87, 92],
  [74, 111],
];

/** Elbow and hand of each arm, on a 120 by 170 drawing. */
const ARMS: Record<Gesture, [left: Arm, right: Arm]> = {
  rest: [LEFT_REST, RIGHT_REST],
  chest: [
    LEFT_REST,
    [
      [91, 90],
      [63, 76],
    ],
  ],
  belly: [
    [
      [33, 94],
      [56, 100],
    ],
    [
      [87, 94],
      [65, 102],
    ],
  ],
  head: [
    LEFT_REST,
    [
      [95, 62],
      [74, 27],
    ],
  ],
  throat: [
    LEFT_REST,
    [
      [89, 84],
      [63, 56],
    ],
  ],
  cough: [
    LEFT_REST,
    [
      [89, 80],
      [63, 46],
    ],
  ],
  shiver: [
    [
      [34, 88],
      [73, 80],
    ],
    [
      [86, 90],
      [46, 86],
    ],
  ],
  holdArm: [
    [
      [32, 92],
      [56, 96],
    ],
    [
      [88, 94],
      [44, 94],
    ],
  ],
  holdLeg: [
    [
      [32, 96],
      [42, 122],
    ],
    [
      [84, 98],
      [50, 124],
    ],
  ],
  back: [
    LEFT_REST,
    [
      [97, 88],
      [82, 100],
    ],
  ],
  wave: [
    LEFT_REST,
    [
      [97, 56],
      [99, 24],
    ],
  ],
  finger: [
    LEFT_REST,
    [
      [95, 72],
      [88, 42],
    ],
  ],
};

const path = (shoulder: Point, [elbow, hand]: Arm) =>
  `M${shoulder.join(" ")}L${elbow.join(" ")}L${hand.join(" ")}`;

function Face({ mood }: { mood: Mood }) {
  const ink = "var(--person-ink)";
  const closed = mood === "weak" || mood === "pain";
  return (
    <g fill="none" stroke={ink} strokeWidth="1.5" strokeLinecap="round">
      {closed ? (
        <path
          d={
            mood === "pain"
              ? "M51 34l5 1.5M69 34l-5 1.5"
              : "M51 35.5q2.5 1.6 5 0M64 35.5q2.5 1.6 5 0"
          }
        />
      ) : (
        <g className="person-blink" fill={ink} stroke="none">
          <ellipse cx="54" cy="35" rx="1.5" ry="1.9" />
          <ellipse cx="66" cy="35" rx="1.5" ry="1.9" />
        </g>
      )}
      <path
        d={
          {
            fine: "M50.5 30q3.5-2 6.5-.6M63 29.4q3-1.4 6.5.6",
            pain: "M50.5 28.5l6.5 2.4M69.5 28.5l-6.5 2.4",
            weak: "M50.5 31q3.5-2.2 6.5-1.8M63 29.2q3-.4 6.5 1.8",
            annoyed: "M50.5 28.8l6.5 2.2M69.5 28.8l-6.5 2.2",
            worried: "M50.5 31l6.5-2.4M69.5 31l-6.5-2.4",
          }[mood]
        }
      />
      <path d="M60 36.5l-1.2 4h2" strokeWidth="1.1" opacity=".55" />
      {mood === "annoyed" ? (
        <ellipse cx="60" cy="45" rx="3" ry="2" fill={ink} stroke="none" />
      ) : (
        <path
          d={
            {
              fine: "M56 44.4q4 2.4 8 0",
              pain: "M56 45.6q4-2.6 8 0",
              weak: "M57 45h6",
              worried: "M56.5 45.4q3.5-1.8 7 0",
            }[mood]
          }
        />
      )}
    </g>
  );
}

/** Head, hair and neck, centred on 60, 35. */
export function Head({ look, mood }: { look: Look; mood: Mood }) {
  const skin = `var(--person-skin-${look.skin})`;
  const hair = look.grey ? "var(--person-hair-grey)" : "var(--person-hair)";
  const cloth = `var(--person-cloth-${look.cloth})`;
  const { hair: style } = look;
  return (
    <g>
      {style === "long" && (
        <path d="M44 34q-1-20 16-20t16 20l2 28q-8 5-12 0V44H54v18q-5 5-12 0z" fill={hair} />
      )}
      {style === "bun" && <circle cx="60" cy="14" r="6.5" fill={hair} />}
      {style === "curly" && <ellipse cx="60" cy="29" rx="20" ry="18" fill={hair} />}
      {style === "hijab" && (
        <path
          d="M60 13q-18 0-18 22 0 12-5 24 11 12 23 12t23-12q-5-12-5-24 0-22-18-22z"
          fill={cloth}
          style={{ filter: "brightness(.86)" }}
        />
      )}
      {style !== "hijab" && <path d="M54 46h12v14q-6 5-12 0z" fill={skin} />}
      {style !== "hijab" && (
        <path d="M54 51q6 5 12 0v3q-6 5-12 0z" fill="var(--person-ink)" opacity=".14" />
      )}
      <path d="M47 32q0-15 13-15t13 15q0 10-4 15-4 5-9 5t-9-5q-4-5-4-15z" fill={skin} />
      {style === "short" && (
        <path d="M46 33q-2-19 14-19t14 19q-2-8-6-10-8 3-16 0-4 2-6 10z" fill={hair} />
      )}
      {(style === "long" || style === "bun") && (
        <path d="M46 34q-1-19 14-19t14 19q-3-10-11-12-9 1-17 12z" fill={hair} />
      )}
      {style === "curly" && <path d="M46 32q2-13 14-13t14 13q-6-8-14-8t-14 8z" fill={hair} />}
      {style === "bald" && look.grey && (
        <path d="M46 36q-2-4 0-9l2 1-.4 8zM74 36q2-4 0-9l-2 1 .4 8z" fill={hair} />
      )}
      {style === "hijab" && (
        <path
          d="M46 36q-1-20 14-20t14 20q-2-13-14-13t-14 13z"
          fill={cloth}
          style={{ filter: "brightness(.95)" }}
        />
      )}
      {style === "songkok" && (
        <>
          <path d="M46 33l1-6h26l1 6-2-2H48z" fill={hair} />
          <path d="M46 27l2-14h24l2 14q-14-3-28 0z" fill="var(--person-ink)" />
        </>
      )}
      {style === "helmet" && (
        <>
          <path d="M44 27q0-16 16-16t16 16z" fill="var(--person-helmet)" />
          <path d="M41 26h38q1 4-2 4H43q-3 0-2-4z" fill="var(--person-helmet)" />
          <path d="M56 11.6h8V26h-8z" fill="var(--person-ink)" opacity=".13" />
        </>
      )}
      {style === "cap" && (
        <path
          d="M45 28q0-15 15-15t15 15l9 1q0 3-4 3H45z"
          fill={cloth}
          style={{ filter: "brightness(.8)" }}
        />
      )}
      {look.spots && (
        <g fill="var(--person-spot)">
          <circle cx="51" cy="41" r="1.5" />
          <circle cx="69" cy="40" r="1.4" />
          <circle cx="67" cy="27" r="1.3" />
          <circle cx="56" cy="25.5" r="1.2" />
        </g>
      )}
      <Face mood={mood} />
      {look.glasses && (
        <g fill="none" stroke="var(--person-ink)" strokeWidth="1.2">
          <circle cx="54" cy="35" r="4.6" />
          <circle cx="66" cy="35" r="4.6" />
          <path d="M58.6 35h2.8" />
        </g>
      )}
    </g>
  );
}

const MOTION: Partial<Record<Gesture, string>> = {
  cough: "person-cough",
  shiver: "person-shiver",
  wave: "person-wave",
};

interface PersonProps {
  look: Look;
  gesture?: Gesture;
  mood?: Mood;
  pose?: "sitting" | "standing" | "bust";
  /** 0 sits up straight, 1 is slumped over. */
  slump?: number;
  hopping?: boolean;
  className?: string;
}

/** Somebody in the scene. Decorative: the board says who they are in words as well. */
export function Person({
  look,
  gesture = "rest",
  mood = "fine",
  pose = "sitting",
  slump = 0,
  hopping = false,
  className,
}: PersonProps) {
  const skin = `var(--person-skin-${look.skin})`;
  const cloth = `var(--person-cloth-${look.cloth})`;
  const [left, right] = ARMS[gesture];
  const arms = [path([39, 67], left), path([81, 67], right)];
  const hands = [left[1], right[1]];

  return (
    <svg
      viewBox={pose === "bust" ? "22 4 76 92" : "14 4 92 168"}
      preserveAspectRatio={pose === "bust" ? "xMidYMin slice" : "xMidYMax meet"}
      className={cn("block overflow-visible", hopping && "person-hop", className)}
      aria-hidden="true"
    >
      {pose === "sitting" && (
        <g>
          <path d="M34 70h52v44H34z" fill="var(--scene-chair)" />
          <path d="M30 112h60v8H30z" fill="var(--scene-chair)" />
          <path d="M34 120v48M86 120v48" stroke="var(--scene-metal)" strokeWidth="3.5" />
        </g>
      )}
      {pose !== "bust" && (
        <g strokeLinecap="round" strokeLinejoin="round" fill="none">
          <path
            d={
              pose === "sitting"
                ? "M50 112L45 126L45 158M70 112L75 126L75 158"
                : "M52 108L51 136L51 160M68 108L69 136L69 160"
            }
            stroke="var(--person-trousers)"
            strokeWidth="14"
          />
          <path
            d={pose === "sitting" ? "M45 165h-5M75 165h5" : "M51 166h-5M69 166h5"}
            stroke="var(--person-ink)"
            strokeWidth="8"
          />
        </g>
      )}
      <g
        style={{
          transform: `rotate(${slump * 13}deg)`,
          transformOrigin: "60px 112px",
          transition: "transform .6s",
        }}
      >
        <g className={MOTION[gesture] ?? "person-breathe"}>
          <path d="M49 59q11 5 22 0 14 2 15 12l-4 43q-22 7-44 0l-4-43q1-10 15-12z" fill={cloth} />
          <g
            style={{
              transform: `rotate(${slump * 16}deg) translateY(${slump * 5}px)`,
              transformOrigin: "60px 58px",
              transition: "transform .6s",
            }}
          >
            <Head look={look} mood={mood} />
          </g>
          <g fill="none" strokeLinecap="round" strokeLinejoin="round">
            {arms.map((d, i) => (
              <g key={d} className={gesture === "wave" && i === 1 ? "person-wave-arm" : undefined}>
                <path d={d} stroke={cloth} strokeWidth="11" style={{ filter: "brightness(.92)" }} />
                <circle cx={hands[i][0]} cy={hands[i][1]} r="5.4" fill={skin} />
                {gesture === "finger" && i === 1 && (
                  <path d="M88 40v-9" stroke={skin} strokeWidth="3.4" />
                )}
                {look.spots && (
                  <circle cx={hands[i][0] - 1} cy={hands[i][1]} r="1.4" fill="var(--person-spot)" />
                )}
              </g>
            ))}
          </g>
        </g>
      </g>
    </svg>
  );
}
