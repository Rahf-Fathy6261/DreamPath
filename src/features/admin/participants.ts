/** P01 to P22: the blank usability test accounts made by `supabase/seed.ts`. */
export const PARTICIPANT_IDS = Array.from(
  { length: 22 },
  (_, index) => `P${String(index + 1).padStart(2, "0")}`
);

export function participantEmail(id: string): string {
  return `${id.toLowerCase()}@dreampath.example`;
}

export interface ParticipantAccount {
  id: string;
  /** Null when the account is missing. Resetting it creates it again. */
  totalXp: number | null;
  lastSignInAt: string | null;
}
