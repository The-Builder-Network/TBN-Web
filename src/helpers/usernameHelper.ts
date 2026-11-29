// Mirrors the server rules (TBN-Server src/modules/auth/username.ts) so the form
// can give instant feedback. The server stays the source of truth (reserved words,
// uniqueness); GET /auth/username-available covers those.
export const USERNAME_MIN = 3;
export const USERNAME_MAX = 30;

export const normaliseUsername = (raw: string) =>
  raw.trim().replace(/^@/, "").toLowerCase();

/** Why a (normalised) username can't be used, or null when the format is fine. */
export function usernameFormatProblem(u: string): string | null {
  if (u.length < USERNAME_MIN || u.length > USERNAME_MAX)
    return `Username must be ${USERNAME_MIN}–${USERNAME_MAX} characters`;
  if (!/^[a-z0-9-]+$/.test(u))
    return "Use lowercase letters, numbers and hyphens only";
  if (u.startsWith("-") || u.endsWith("-"))
    return "Username cannot start or end with a hyphen";
  if (u.includes("--")) return "Username cannot contain consecutive hyphens";
  return null;
}

/** "John", "Smith" → "johnsmith" (a starting point the tradesperson can edit). */
export function suggestUsername(first: string, last: string): string {
  return `${first}${last}`
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "")
    .slice(0, USERNAME_MAX);
}
