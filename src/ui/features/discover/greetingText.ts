export const GUEST_GREETING = "Find a pet that fits your home";
const DISPLAY_ZONE = "Asia/Kolkata";

/**
 * Names the part of the day for an hour of the clock.
 * @param hour hour 0-23
 * @returns "morning", "afternoon" or "evening"
 */
export function dayPart(hour: number): "morning" | "afternoon" | "evening" {
  if (hour < 12) return "morning";
  return hour < 17 ? "afternoon" : "evening";
}

/**
 * Builds the Discover greeting.
 * @param name signed-in user's full name, or null for a guest
 * @param now current time, shown in Asia/Kolkata
 * @returns the greeting line
 */
export function greetingFor(name: string | null, now: Date): string {
  const first = name?.trim().split(/\s+/)[0];
  if (!first) return GUEST_GREETING;
  const hour = Number(
    new Intl.DateTimeFormat("en-GB", {
      hour: "numeric",
      hourCycle: "h23",
      timeZone: DISPLAY_ZONE,
    }).format(now),
  );
  return `Good ${dayPart(hour)}, ${first}`;
}
