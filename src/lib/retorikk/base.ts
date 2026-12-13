/**
 * Den vedvarende "basen" til en klasse for Retorikkduellen - en mestringsmåler
 * som utvikler seg duell for duell gjennom skoleåret, basert på hvor treffsikre
 * fallitt-kallene var denne gangen. Se src/lib/nettverket/base.ts for mønsteret
 * dette er bygget etter, og docs/norsk-spill/DECISIONS.md for begrunnelsen.
 */
import { prisma } from "@/lib/prisma";
import type { Prisma } from "@/generated/prisma/client";

export interface BaseTilstand {
  /** 0-100: andel treffsikre fallitt-kall over tid, glattet duell for duell. */
  mestring: number;
  dueller: { sakId: string; dato: string; poengA: number; poengB: number; vinnerLag: string }[];
}

export const START_BASE: BaseTilstand = { mestring: 50, dueller: [] };

function klemm(n: number): number {
  return Math.max(0, Math.min(100, Math.round(n)));
}

export function lesBase(json: Prisma.JsonValue): BaseTilstand {
  const s = (json ?? {}) as Partial<BaseTilstand>;
  return { ...START_BASE, ...s, dueller: s.dueller ?? [] };
}

export async function hentEllerOpprettBase(classProfileId: string) {
  const eksisterende = await prisma.retorikkBase.findUnique({ where: { classProfileId } });
  if (eksisterende) return eksisterende;
  return prisma.retorikkBase.create({ data: { classProfileId, tilstand: START_BASE as unknown as Prisma.InputJsonValue } });
}

/**
 * Oppdaterer mestringsmåleren basert på andelen riktige fallitt-kall i denne
 * duellen (et uttrykk for hvor treffsikker klassen var til å avsløre svake
 * argumenter). 50 % riktig gir ingen endring; flere riktige enn feil løfter
 * måleren, flere feil enn riktige senker den.
 */
export async function oppdaterBaseEtterDuell(
  classProfileId: string,
  sakId: string,
  antallRiktigeKall: number,
  antallKall: number,
  resultat: { vinnerLag: string; poengA: number; poengB: number }
) {
  const base = await hentEllerOpprettBase(classProfileId);
  const t = lesBase(base.tilstand);
  const andel = antallKall > 0 ? antallRiktigeKall / antallKall : 0.5;
  const delta = Math.round((andel - 0.5) * 20);
  const ny: BaseTilstand = {
    mestring: klemm(t.mestring + delta),
    dueller: [...t.dueller, { sakId, dato: new Date().toISOString(), poengA: resultat.poengA, poengB: resultat.poengB, vinnerLag: resultat.vinnerLag }].slice(-50),
  };
  await prisma.retorikkBase.update({
    where: { classProfileId },
    data: { tilstand: ny as unknown as Prisma.InputJsonValue },
  });
  return ny;
}
