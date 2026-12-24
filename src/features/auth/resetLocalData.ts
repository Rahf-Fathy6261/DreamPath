import { setDataOwner } from "@/features/auth/dataOwner";

const STUDENT_DATA_KEYS = [
  "dreampath-user-state",
  "dreampath-profile",
  "dreampath-settings",
  "dreampath-notifications",
  "dreampath-tutorials",
  "dreampath-guide",
];

/** Removes everything DreamPath saved in this browser for the current student. */
export function clearLocalStudentData(): void {
  if (typeof window === "undefined") return;
  for (const key of STUDENT_DATA_KEYS) window.localStorage.removeItem(key);
  setDataOwner(null);
}

/**
 * Opens a page with a full reload. This drops every piece of in-memory state, including the
 * screens Next.js keeps hidden after navigation, so the next student on a shared device starts clean.
 */
export function restartAt(path: string): void {
  window.location.assign(path);
}
