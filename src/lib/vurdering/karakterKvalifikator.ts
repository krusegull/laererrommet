import type { SkalaEntry } from "./types";

export interface KarakterMedKvalifikator {
  karakter: string;
  /** null hvis karakterens poengbånd er for smalt til å dele meningsfullt. */
  kvalifikator: "svak" | "middels" | "sterk" | null;
  /** Satt i stedet for kvalifikator hvis poengsummen ligger tett opp mot neste karaktergrense. */
  paaGrensenTil: string | null;
}

const MIN_BAND_WIDTH_FOR_KVALIFIKATOR = 6;
const PAA_GRENSEN_MARGIN = 3;

/**
 * Finner karakterens poengbånd ut fra skalaen og beregner en kvalifikator
 * (svak/middels/sterk) basert på posisjon i båndet, eller "på grensen til
 * <neste karakter>" hvis poengsummen ligger tett opp mot neste grense.
 * Særlig nyttig når karakterskalaen hopper (f.eks. kjennetegn kun for
 * 2/4/6) - brede bånd der en kvalifikator gir eleven reell ekstra info.
 */
export function resolveKarakterKvalifikator(
  score: number,
  skala: SkalaEntry[]
): KarakterMedKvalifikator | null {
  if (skala.length === 0) return null;
  const sorted = [...skala].sort((a, b) => a.minScore - b.minScore);

  let bandIndex = -1;
  for (let i = 0; i < sorted.length; i++) {
    if (score >= sorted[i].minScore) bandIndex = i;
  }
  if (bandIndex === -1) return null;

  const band = sorted[bandIndex];
  const nextBand = sorted[bandIndex + 1] ?? null;
  const bandEnd = nextBand ? nextBand.minScore - 1 : 100;
  const bandWidth = bandEnd - band.minScore;

  if (nextBand && nextBand.minScore - score <= PAA_GRENSEN_MARGIN) {
    return { karakter: band.label, kvalifikator: null, paaGrensenTil: nextBand.label };
  }

  if (bandWidth < MIN_BAND_WIDTH_FOR_KVALIFIKATOR) {
    return { karakter: band.label, kvalifikator: null, paaGrensenTil: null };
  }

  const position = (score - band.minScore) / bandWidth;
  const kvalifikator = position < 1 / 3 ? "svak" : position < 2 / 3 ? "middels" : "sterk";

  return { karakter: band.label, kvalifikator, paaGrensenTil: null };
}
