/**
 * Den vedvarende "basen" til en klasse - utvikler seg sak for sak gjennom
 * skoleåret. Se docs/nettverket/DECISIONS.md.
 */
import { prisma } from "@/lib/prisma";
import type { Prisma } from "@/generated/prisma/client";

export interface BaseTilstand {
  tillit: number;
  okonomi: number;
  miljo: number;
  saker: { sakId: string; beslutningId: string; beslutningTittel: string; dato: string }[];
}

export const START_BASE: BaseTilstand = { tillit: 50, okonomi: 50, miljo: 50, saker: [] };

function klemm(n: number): number {
  return Math.max(0, Math.min(100, Math.round(n)));
}

export function lesBase(json: Prisma.JsonValue): BaseTilstand {
  const s = (json ?? {}) as Partial<BaseTilstand>;
  return { ...START_BASE, ...s, saker: s.saker ?? [] };
}

export async function hentEllerOpprettBase(classProfileId: string) {
  const eksisterende = await prisma.nettverkBase.findUnique({ where: { classProfileId } });
  if (eksisterende) return eksisterende;
  return prisma.nettverkBase.create({ data: { classProfileId, tilstand: START_BASE as unknown as Prisma.InputJsonValue } });
}

export async function oppdaterBaseEtterSak(
  classProfileId: string,
  sakId: string,
  beslutningId: string,
  beslutningTittel: string,
  delta: { tillit: number; okonomi: number; miljo: number }
) {
  const base = await hentEllerOpprettBase(classProfileId);
  const t = lesBase(base.tilstand);
  const ny: BaseTilstand = {
    tillit: klemm(t.tillit + delta.tillit),
    okonomi: klemm(t.okonomi + delta.okonomi),
    miljo: klemm(t.miljo + delta.miljo),
    saker: [...t.saker, { sakId, beslutningId, beslutningTittel, dato: new Date().toISOString() }].slice(-50),
  };
  await prisma.nettverkBase.update({
    where: { classProfileId },
    data: { tilstand: ny as unknown as Prisma.InputJsonValue },
  });
  return ny;
}
