"use client";

import type { ComponentType, CSSProperties } from "react";
import {
  CloudLightning,
  Coins,
  Factory,
  Flame,
  Heart,
  Moon,
  Plus,
  ServerCrash,
  Users,
  Waves,
  type LucideIcon,
} from "lucide-react";
import { copy, type NetworkGameCopy } from "@/content/i18n/sections/networkGames";
import { Tray } from "@/features/practice/games/Tray";
import type { BoardProps } from "@/features/practice/games/types";
import { DragLabel, usePickAndPlace } from "@/features/practice/games/usePickAndPlace";
import {
  LINK_LEVELS,
  LIVES,
  active,
  canDrop,
  drop,
  forecast,
  isBlocked,
  linkBetween,
  linkPrice,
  load,
  outputOf,
  type Held,
  type NetworkState,
  type NetworkTheme,
  type Place,
  type Target,
  type TroubleKind,
} from "@/features/practice/network/engine";
import { Sprite, Town } from "@/features/practice/network/sprites";
import { cn } from "@/lib/utils";

const TROUBLE_ICONS: Record<TroubleKind, LucideIcon> = {
  rush: Users,
  spike: Flame,
  crash: ServerCrash,
  blocked: Waves,
  night: Moon,
  storm: CloudLightning,
};

interface NetworkBoardProps extends BoardProps<NetworkState> {
  theme: NetworkTheme;
  text: NetworkGameCopy;
  /** The ground under the map. */
  Ground: ComponentType;
}

const asHeld = (target: Target): Held | null => (target.kind === "pad" ? null : target);

/** On a phone the map stands on its side, so across and down swap places. */
const AT =
  "absolute left-(--across) top-(--down) -translate-x-1/2 -translate-y-1/2 max-sm:left-(--down) max-sm:top-(--across)";
const at = ({ x, y }: Place) =>
  ({ "--across": `${(x / 5) * 100}%`, "--down": `${(y / 3) * 100}%` }) as CSSProperties;

export function NetworkBoard({
  game,
  locale,
  stopped,
  change,
  onWait,
  theme,
  text,
  Ground,
}: NetworkBoardProps) {
  const shared = copy[locale];
  const { held, ghost, board, spot } = usePickAndPlace<Held, Target>({
    asHeld,
    canDrop: (from, to) => canDrop(theme, game, from, to),
    onDrop: (from, to) => change((state) => drop(theme, state, from, to)),
  });
  const names = text.places;
  const nameOf = (id: number) => {
    const building = game.nodes.find((n) => n.id === id)?.building;
    return building ? text.buildings[building].name : names[id % names.length];
  };
  const event = game.event;
  const message = held
    ? held.kind === "build"
      ? text.buildings[held.id].hint
      : shared.pickNode
    : event
      ? { ...shared.events, ...text.events }[event.kind]?.(
          event.node === undefined ? "" : nameOf(event.node)
        )
      : null;
  const dark = !!active(game, "night");
  const storm = !!active(game, "storm");
  const ahead = forecast(game);

  return (
    <div className="flex flex-1 flex-col gap-3" {...board}>
      <div className="flex flex-wrap items-center gap-2">
        <span
          data-coach="money"
          role="img"
          aria-label={shared.money(Math.floor(game.money))}
          className="flex h-9 items-center gap-2 rounded-full bg-scene-night px-4 text-lg font-extrabold tabular-nums"
        >
          <Coins className="h-5 w-5 text-scene-sun" aria-hidden="true" />
          {Math.floor(game.money)}
        </span>
        <span
          data-coach="lives"
          role="img"
          aria-label={shared.lives(LIVES - game.mistakes)}
          className="flex h-9 items-center gap-1 rounded-full bg-scene-night px-3"
        >
          {Array.from({ length: LIVES }, (_, n) => (
            <Heart
              key={n}
              aria-hidden="true"
              className={cn(
                "h-5 w-5",
                n < LIVES - game.mistakes
                  ? "fill-scene-good text-scene-good"
                  : "text-scene-bad opacity-50"
              )}
            />
          ))}
        </span>
        {game.limit !== null && (
          <span
            data-coach="limit"
            role="img"
            aria-label={shared.limit(Math.round((game.dirt / game.limit) * 100))}
            className="flex h-9 items-center gap-2 rounded-full bg-scene-night px-3 text-sm font-bold"
          >
            <Factory className="h-5 w-5" aria-hidden="true" />
            CO₂
            <span className="h-2.5 w-20 overflow-hidden rounded-full bg-scene-wall">
              <span
                className="block h-full rounded-full bg-scene-bad"
                style={{ width: `${Math.min(1, game.dirt / game.limit) * 100}%` }}
              />
            </span>
          </span>
        )}
        {ahead.map((trouble) => {
          const Icon = TROUBLE_ICONS[trouble.kind];
          return (
            <span
              key={`${trouble.kind}-${trouble.started}`}
              data-coach="forecast"
              className={cn(
                "animate-pop flex h-9 items-center gap-2 rounded-full px-3 text-sm font-bold",
                trouble.started ? "bg-scene-bad text-person-ink" : "bg-scene-sun text-person-ink"
              )}
            >
              <Icon className="h-5 w-5" aria-hidden="true" />
              {text.troubles[trouble.kind]}
              <span className="tabular-nums">{shared.seconds(trouble.seconds)}</span>
            </span>
          );
        })}
      </div>

      <section
        aria-label={text.map}
        className="relative min-h-96 flex-1 overflow-hidden rounded-3xl bg-scene-wall"
      >
        <Ground />
        <div
          aria-hidden="true"
          className={cn(
            "absolute inset-0 bg-scene-night transition-opacity duration-1000",
            dark ? "opacity-70" : storm ? "opacity-45" : "opacity-0"
          )}
        />
        {storm && <div aria-hidden="true" className="site-rain absolute inset-0" />}

        <svg
          aria-hidden="true"
          viewBox="0 0 5 3"
          preserveAspectRatio="none"
          className="absolute inset-0 h-full w-full max-sm:hidden"
        >
          <Links theme={theme} game={game} />
        </svg>
        <svg
          aria-hidden="true"
          viewBox="0 0 3 5"
          preserveAspectRatio="none"
          className="absolute inset-0 h-full w-full sm:hidden"
        >
          <g transform="matrix(0 1 1 0 0 0)">
            <Links theme={theme} game={game} />
          </g>
        </svg>

        {game.pads.map((pad) => {
          const open = held?.kind === "build";
          return (
            <button
              key={pad.id}
              data-coach={`pad-${pad.id} pads`}
              aria-label={shared.pad}
              tabIndex={open ? 0 : -1}
              style={at(pad)}
              {...spot(
                { kind: "pad", id: pad.id },
                cn(
                  AT,
                  "flex h-13 w-16 items-center justify-center rounded-2xl border-2 border-dashed border-scene-metal sm:h-16 sm:w-20",
                  open ? "opacity-100" : "opacity-35"
                )
              )}
            >
              <Plus className="h-5 w-5" aria-hidden="true" />
            </button>
          );
        })}

        {game.nodes.map((node) => {
          const home = node.kind === "home";
          const building = node.building ? theme.buildings[node.building] : null;
          const short = home && node.served < node.demand - 0.01;
          const hit = ahead.find((t) => t.node === node.id);
          const Hit = hit && TROUBLE_ICONS[hit.kind];
          const price = held?.kind === "node" && held.id !== node.id;
          const cost = price ? linkPrice(game, held.id, node.id) : 0;
          const top = price && linkBetween(game, held.id, node.id)?.level === LINK_LEVELS;
          const served = Math.floor(node.served + 0.01);
          const off =
            !!building &&
            (building.store || building.dirty
              ? node.used < 0.01
              : outputOf(theme, game, node) === 0);
          return (
            <button
              key={node.id}
              data-coach={`node-${node.id} nodes`}
              aria-label={
                home
                  ? shared.home(nameOf(node.id), served, node.demand)
                  : shared.building(nameOf(node.id))
              }
              style={at(node)}
              {...spot(
                { kind: "node", id: node.id },
                cn(AT, "animate-fade-in flex w-18 touch-none flex-col items-center p-1 sm:w-26")
              )}
            >
              <span
                className={cn(
                  "relative block h-12 w-15 sm:h-17 sm:w-21",
                  building && !building.store && !building.dirty && off && "opacity-45"
                )}
              >
                {home ? (
                  <Town lit={node.demand ? node.served / node.demand : 0} />
                ) : (
                  <Sprite
                    id={building!.id}
                    off={off}
                    full={building!.store ? node.charge / building!.store : 0}
                  />
                )}
                {Hit && (
                  <span
                    className={cn(
                      "site-alarm absolute -top-2 -right-2 flex h-7 w-7 items-center justify-center rounded-full text-person-ink",
                      hit.started ? "bg-scene-bad" : "bg-scene-sun"
                    )}
                  >
                    <Hit className="h-4 w-4" aria-hidden="true" />
                  </span>
                )}
              </span>
              {home && (
                <span
                  className={cn(
                    "relative mt-0.5 overflow-hidden rounded-full px-2.5 text-xs font-extrabold tabular-nums sm:text-sm",
                    short ? "bg-scene-sheet text-person-ink" : "bg-scene-night"
                  )}
                >
                  <span
                    aria-hidden="true"
                    className="absolute inset-y-0 left-0 bg-scene-bad"
                    style={{ width: `${node.stress * 100}%` }}
                  />
                  <span className="relative">
                    {served}/{node.demand}
                  </span>
                </span>
              )}
              {price && !top && (
                <span
                  className={cn(
                    "absolute -top-3 flex items-center gap-1 rounded-full px-2 text-xs font-extrabold text-person-ink",
                    cost <= game.money ? "bg-scene-sun" : "bg-scene-bad"
                  )}
                >
                  <Coins className="h-3.5 w-3.5" aria-hidden="true" />
                  {cost}
                </span>
              )}
            </button>
          );
        })}
      </section>

      <Tray
        locale={locale}
        message={message ?? shared.idle}
        stopped={stopped && !held}
        onWait={onWait}
      >
        {game.builds.length > 0 && (
          <div className="grid auto-cols-fr grid-flow-col gap-2">
            {game.builds.map((id) => {
              const { cost, output, store } = theme.buildings[id];
              const poor = cost > game.money || game.pads.length === 0;
              return (
                <button
                  key={id}
                  data-coach={`build-${id} builds`}
                  {...spot(
                    { kind: "build", id },
                    cn(
                      "flex min-w-0 touch-none items-center justify-center gap-2 bg-primary-container px-1.5 py-1.5 shadow-card max-sm:flex-col max-sm:gap-0 sm:gap-3 sm:px-3",
                      poor && "opacity-50"
                    )
                  )}
                >
                  <span className="h-9 w-11 shrink-0 sm:h-11 sm:w-14">
                    <Sprite id={id} off full={0.7} />
                  </span>
                  <span className="min-w-0 leading-tight max-sm:text-center">
                    <span className="block truncate text-xs font-bold sm:text-base">
                      {text.buildings[id].name}
                    </span>
                    <span className="flex items-center gap-1 text-xs font-bold max-sm:justify-center">
                      <Coins className="h-3.5 w-3.5 text-scene-sun" aria-hidden="true" />
                      {cost}
                      <span className="ml-1 font-normal max-sm:hidden">
                        {store ? shared.stores(store) : shared.gives(output)}
                      </span>
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </Tray>

      {ghost && held && (
        <DragLabel at={ghost}>
          {held.kind === "build" ? text.buildings[held.id].name : nameOf(held.id)}
        </DragLabel>
      )}
    </div>
  );
}

const WIDTHS = [0, 5, 10, 16];

/** The links, thicker at each level. Moving dots show what flows, and red means full. */
function Links({ theme, game }: { theme: NetworkTheme; game: NetworkState }) {
  const threatened = forecast(game).find((t) => t.link)?.link;
  return game.links.map((link) => {
    const from = game.nodes.find((n) => n.id === link.a)!;
    const to = game.nodes.find((n) => n.id === link.b)!;
    const path = `M${from.x} ${from.y}L${to.x} ${to.y}`;
    const blocked = isBlocked(game, link);
    const warned = !blocked && threatened?.[0] === link.a && threatened[1] === link.b;
    const line = {
      d: path,
      fill: "none",
      vectorEffect: "non-scaling-stroke" as const,
      strokeLinecap: "round" as const,
    };
    return (
      <g key={`${link.a}-${link.b}`}>
        <path {...line} className="stroke-scene-night" strokeWidth={WIDTHS[link.level] + 5} />
        <path
          {...line}
          className={cn(
            "transition-colors duration-500",
            blocked
              ? "stroke-scene-water"
              : load(theme, game, link) > 0.99
                ? "stroke-scene-bad"
                : "stroke-scene-metal",
            warned && "network-warn"
          )}
          strokeWidth={WIDTHS[link.level]}
          strokeDasharray={blocked ? "2 14" : undefined}
        />
        {link.flow > 0.01 && (
          <path
            {...line}
            className="animate-path stroke-scene-sheet"
            strokeWidth={3}
            strokeDasharray="0.1 11.9"
          />
        )}
      </g>
    );
  });
}
