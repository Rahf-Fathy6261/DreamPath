import { createHash, timingSafeEqual } from "node:crypto";

/** A short password could be guessed, because anyone can open the admin page. */
export const MIN_ADMIN_PASSWORD_LENGTH = 16;

export function isUsableAdminPassword(password: string | undefined): password is string {
  return (password?.length ?? 0) >= MIN_ADMIN_PASSWORD_LENGTH;
}

/** Hashed first, so the comparison takes the same time for every guess. */
export function passwordMatches(given: string, expected: string): boolean {
  const hash = (value: string) => createHash("sha256").update(value).digest();
  return timingSafeEqual(hash(given), hash(expected));
}
