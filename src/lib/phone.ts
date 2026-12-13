import { parsePhoneNumberFromString } from "libphonenumber-js/max";

/** Validate without silently truncating or extracting a number from arbitrary text.
 * Tanzanian local numbers are assumed to be TZ; international numbers need +/00.
 * Validation checks numbering plans, not ownership or WhatsApp registration. */
export function normalizeContactPhone(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const input=value.trim();
  if (!input || input.length > 64 || !/^[+0-9\s().-]+$/.test(input)) return null;
  const international = input.startsWith("00") ? `+${input.slice(2)}` : input;
  const parsed = parsePhoneNumberFromString(international, {defaultCountry:"TZ",extract:false});
  if (!parsed || parsed.ext || !parsed.isValid()) return null;
  return parsed.number;
}
