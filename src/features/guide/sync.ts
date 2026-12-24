/** Keeps Dreamy's typed line and the light in step with his recorded voice. Pure, so it can be tested. */

/** A spoken pause after punctuation, counted as this many extra letters of speaking time. */
const PAUSE: Record<string, number> = { ".": 8, "!": 8, "?": 8, ",": 4, ":": 4 };
/** The light starts its glide a few letters early, so it lands as the word is said. */
const LEAD = 6;

/** How many letters of the line have been said, when the voice is `fraction` (0 to 1) of the way through. */
export function charsSpoken(text: string, fraction: number): number {
  if (fraction >= 1) return text.length;
  const weights = [...text].map((c) => 1 + (PAUSE[c] ?? 0));
  const goal = Math.max(0, fraction) * weights.reduce((a, b) => a + b, 0);
  let sum = 0;
  for (let i = 0; i < weights.length; i++) {
    sum += weights[i];
    if (sum > goal) return i;
  }
  return text.length;
}

/** Which feature to light: one more for each cue word Dreamy has reached. */
export function cueTarget(text: string, cues: readonly string[], spoken: number): number {
  return cues.filter((cue) => {
    const at = text.indexOf(cue);
    return at >= 0 && at <= spoken + LEAD;
  }).length;
}
