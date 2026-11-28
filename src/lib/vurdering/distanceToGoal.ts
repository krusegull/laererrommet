import type { SkalaEntry } from "./types";

export interface GoalContext {
  /** "elev" hvis bare elevMaal er satt, "laerer" hvis laererMaal er satt (prioritert). */
  source: "elev" | "laerer";
  label: string;
  /** Positiv = poeng igjen til målet. 0 eller negativ = målet er nådd/passert. */
  distance: number;
}

/** Lærerens mål prioriteres over elevens hvis begge er satt. */
export function computeGoalContext(
  score: number | null,
  skala: SkalaEntry[],
  elevMaal: string | null,
  laererMaal: string | null
): GoalContext | null {
  if (score == null) return null;
  const label = laererMaal || elevMaal;
  if (!label) return null;
  const targetEntry = skala.find((s) => s.label === label);
  if (!targetEntry) return null;
  return { source: laererMaal ? "laerer" : "elev", label, distance: targetEntry.minScore - score };
}
