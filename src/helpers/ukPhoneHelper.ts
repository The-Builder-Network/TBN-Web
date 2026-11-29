// UK numbers only. Mirrors TBN-Server src/common/uk-phone.ts (the server is the
// source of truth and stores E.164, e.g. "+447911123456").
// National part (after +44) is 10 digits: a mobile (07[1-57-9]…) or a 01/02/03 number.
const UK_NATIONAL = /^(?:[123]\d{9}|7[1-57-9]\d{8})$/;

/**
 * "07911 123456", "+44 (0)7911 123456", "0044 7911123456" or "7911123456"
 * → "+447911123456". Returns null when it isn't a valid UK number.
 */
export function normaliseUkPhone(input: string): string | null {
  let s = input
    .trim()
    .replace(/\(0\)/g, "")
    .replace(/[\s().-]/g, "");
  if (s.startsWith("+44")) s = s.slice(3);
  else if (s.startsWith("0044")) s = s.slice(4);
  else if (s.startsWith("44") && s.length === 12) s = s.slice(2);
  else if (s.startsWith("0")) s = s.slice(1);
  if (s.startsWith("0")) s = s.slice(1); // "+44 07911…" typo
  return UK_NATIONAL.test(s) ? `+44${s}` : null;
}

/** Valid UK number, with or without +44 / leading 0 (spaces allowed). */
export function isValidUKLocal(digits: string): boolean {
  return normaliseUkPhone(digits) !== null;
}

/** "+447911123456" → "07911 123456" (anything unrecognised is returned as is). */
export function formatUkPhone(e164: string | null | undefined): string {
  const n = e164 ? normaliseUkPhone(e164) : null;
  if (!n) return e164 ?? "";
  const d = n.slice(3);
  if (d.startsWith("7")) return `0${d.slice(0, 4)} ${d.slice(4)}`;
  if (d.startsWith("2"))
    return `0${d.slice(0, 2)} ${d.slice(2, 6)} ${d.slice(6)}`;
  return `0${d.slice(0, 4)} ${d.slice(4)}`;
}
