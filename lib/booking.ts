import { site } from "@/lib/site-config";

/**
 * Shared booking helpers — pure functions usable on both the client form
 * and the server action.
 */

const DAY_NAMES = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
] as const;

/**
 * Weekday indexes the clinic does not consult on, read from the closure
 * strings in site-config ("Closed on Sundays", "Sundays closed") — never
 * hard-coded, so a change in hours data changes the rule.
 */
export function closedWeekdays(): { index: number; name: string }[] {
  const text = `${site.hours.sunday} ${site.opdHours.closedDays}`;
  return DAY_NAMES.map((name, index) => ({ index, name })).filter(({ name }) =>
    new RegExp(`\\b${name}s?\\b`, "i").test(text)
  );
}
