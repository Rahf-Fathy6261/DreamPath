/** Which tutorials this browser has shown. Kept on the device only, never in the account. */
export const TUTORIALS_KEY = "dreampath-tutorials";

function read(): string[] {
  try {
    const saved: unknown = JSON.parse(window.localStorage.getItem(TUTORIALS_KEY) ?? "[]");
    return Array.isArray(saved) ? saved.filter((id) => typeof id === "string") : [];
  } catch {
    return [];
  }
}

export function hasSeenTutorial(id: string): boolean {
  return read().includes(id);
}

export function markTutorialSeen(id: string): void {
  try {
    window.localStorage.setItem(TUTORIALS_KEY, JSON.stringify([...new Set([...read(), id])]));
  } catch {
    // Storage is blocked: the tutorial shows again next time, which does no harm.
  }
}
