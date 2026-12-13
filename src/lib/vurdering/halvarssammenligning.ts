import type { MalOversikt } from "./getStudentOversikt";

export interface HalvarNokkel {
  key: string;
  label: string;
}

export interface HalvarMalSnitt {
  malId: string;
  malName: string;
  avgScore: number;
  antall: number;
}

export interface HalvarBucket extends HalvarNokkel {
  logCount: number;
  positiveCount: number;
  negativeCount: number;
  forsteLogg: { task: string; positive: string; improve: string; dato: string } | null;
  sisteLogg: { task: string; positive: string; improve: string; dato: string } | null;
  malSnitt: HalvarMalSnitt[];
}

export interface Halvarssammenligning {
  tidligere: HalvarBucket | null;
  naavaerende: HalvarBucket | null;
}

/** Norsk skoleår: januar-juni = vår, juli-desember = høst. */
export function halvarNokkel(dato: Date): HalvarNokkel {
  const year = dato.getFullYear();
  const isVar = dato.getMonth() < 6; // 0-indeksert: jan=0 ... jun=5
  return {
    key: `${year}-${isVar ? "var" : "host"}`,
    label: `${isVar ? "Vår" : "Høst"} ${year}`,
  };
}

function compareHalvarKey(a: string, b: string): number {
  // "2026-host" / "2026-var" - sorter kronologisk (vår før høst samme år)
  const [ay, as] = a.split("-");
  const [by, bs] = b.split("-");
  if (ay !== by) return Number(ay) - Number(by);
  return (as === "var" ? 0 : 1) - (bs === "var" ? 0 : 1);
}

/**
 * Bygger en FØR/NÅ-sammenligning mellom de to siste halvårene som faktisk har
 * data for denne eleven - ikke en løpende graf (som utviklingsgrafen), men et
 * konkret tilbakeblikk: hvordan så det ut i starten, og hvor står vi nå?
 * Ren funksjon - tar allerede hentede data, gjør ingen egne spørringer.
 */
export function buildHalvarssammenligning(
  logs: { task: string; positive: string; improve: string; hasProgress: boolean; createdAt: Date }[],
  oversikt: MalOversikt[]
): Halvarssammenligning {
  const buckets = new Map<string, HalvarBucket>();

  function getBucket(dato: Date): HalvarBucket {
    const { key, label } = halvarNokkel(dato);
    if (!buckets.has(key)) {
      buckets.set(key, { key, label, logCount: 0, positiveCount: 0, negativeCount: 0, forsteLogg: null, sisteLogg: null, malSnitt: [] });
    }
    return buckets.get(key)!;
  }

  // Logger er sortert nyest først (se getOwnedStudent) - gå baklengs for kronologisk rekkefølge.
  const kronologisk = [...logs].reverse();
  for (const log of kronologisk) {
    const b = getBucket(log.createdAt);
    b.logCount += 1;
    if (log.hasProgress) b.positiveCount += 1;
    else b.negativeCount += 1;
    const entry = { task: log.task, positive: log.positive, improve: log.improve, dato: log.createdAt.toISOString() };
    if (!b.forsteLogg) b.forsteLogg = entry;
    b.sisteLogg = entry;
  }

  for (const mal of oversikt) {
    const perHalvar = new Map<string, { sum: number; antall: number }>();
    for (const e of mal.entries) {
      const { key } = halvarNokkel(new Date(e.dato));
      const acc = perHalvar.get(key) ?? { sum: 0, antall: 0 };
      acc.sum += e.score;
      acc.antall += 1;
      perHalvar.set(key, acc);
    }
    for (const [key, acc] of perHalvar) {
      const b = buckets.get(key) ?? getBucket(new Date(key.split("-")[0] + (key.endsWith("var") ? "-03-01" : "-10-01")));
      b.malSnitt.push({ malId: mal.malId, malName: mal.malName, avgScore: Math.round((acc.sum / acc.antall) * 10) / 10, antall: acc.antall });
    }
  }

  const sortedKeys = [...buckets.keys()].sort(compareHalvarKey);
  if (sortedKeys.length === 0) return { tidligere: null, naavaerende: null };
  if (sortedKeys.length === 1) return { tidligere: null, naavaerende: buckets.get(sortedKeys[0])! };

  const naavaerendeKey = sortedKeys[sortedKeys.length - 1];
  const tidligereKey = sortedKeys[0];
  return {
    tidligere: buckets.get(tidligereKey)!,
    naavaerende: buckets.get(naavaerendeKey)!,
  };
}
