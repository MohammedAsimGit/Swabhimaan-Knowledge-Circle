export const LEADERS = [
  "Md. Asim",
  "Saurabh",
  "Mehak",
  "Afsiya",
  "Tamim",
  "Ravi",
  "Venkat",
] as const;

export type LeaderName = (typeof LEADERS)[number];

export const EVENT_NAME = "Swabhimaan Knowledge Circle";
export const EVENT_DATE_LABEL = "Sunday, 13 December 2026";
export const EVENT_ISO = "2026-12-13T10:00:00+05:30";
