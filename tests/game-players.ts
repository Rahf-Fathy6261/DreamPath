/** Shared by the balance tests: repeatable random numbers, and a loop that plays a timed game. */
export function seeded(seed: number) {
  return () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };
}

export const SEEDS = Array.from({ length: 40 }, (_, i) => i * 7919 + 3);

interface Playable {
  status: "playing" | "won" | "lost";
  mistakes: number;
  time: number;
}

/** Plays one round. `move` sees only what the screen shows, and acts once every few seconds. */
export function playRound<S extends Playable>(
  state: S,
  step: (state: S, seconds: number) => S,
  move: (state: S) => S,
  secondsPerMove: number
): S {
  let sinceMove = 0;
  while (state.status === "playing" && state.time < 900) {
    state = step(state, 0.2);
    sinceMove += 0.2;
    if (sinceMove < secondsPerMove) continue;
    const moved = move(state);
    if (moved === state) continue;
    state = moved;
    sinceMove = 0;
  }
  return state;
}

export function summarize(games: Playable[]) {
  const share = (test: (game: Playable) => boolean) => games.filter(test).length / games.length;
  return {
    won: share((g) => g.status === "won"),
    clean: share((g) => g.status === "won" && g.mistakes === 0),
    good: share((g) => g.status === "won" && g.mistakes <= 1),
    mistakes: games.reduce((sum, g) => sum + g.mistakes, 0) / games.length,
    seconds: games.reduce((sum, g) => sum + g.time, 0) / games.length,
  };
}
