/** Where Dreamy and his speech bubble go during the guide. Pure, so it can be tested. */

export interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

export const EDGE = 12;
export const GAP = 18;

/** Puts Dreamy below, above, right or left of the lit feature, whichever fits first. */
export function placeGroup(
  spot: Box | null,
  size: { w: number; h: number },
  view: { w: number; h: number }
): { x: number; y: number } {
  const clampX = (x: number) => Math.min(Math.max(x, EDGE), view.w - size.w - EDGE);
  const clampY = (y: number) => Math.min(Math.max(y, EDGE), view.h - size.h - EDGE);
  if (!spot) return { x: clampX((view.w - size.w) / 2), y: clampY((view.h - size.h) / 2) };
  const below = spot.y + spot.h + GAP;
  if (below + size.h <= view.h - EDGE) return { x: clampX(spot.x), y: below };
  const above = spot.y - GAP - size.h;
  if (above >= EDGE) return { x: clampX(spot.x), y: above };
  const right = spot.x + spot.w + GAP;
  if (right + size.w <= view.w - EDGE) return { x: right, y: clampY(spot.y) };
  const left = spot.x - GAP - size.w;
  if (left >= EDGE) return { x: left, y: clampY(spot.y) };
  // Nowhere free: the bottom corner, over the feature's least important end.
  return { x: view.w - size.w - EDGE, y: view.h - size.h - EDGE };
}

/**
 * Where to end the light on a feature too tall to show whole: the lowest bottom edge of one of its
 * full-width rows that still fits above `limit`, so the light never slices through a line of text.
 */
export function rowBreak(
  rows: readonly { bottom: number; width: number }[],
  width: number,
  limit: number
): number {
  const fits = rows.filter((r) => r.width >= width * 0.6 && r.bottom <= limit).map((r) => r.bottom);
  return fits.length > 0 ? Math.max(...fits) : limit;
}
