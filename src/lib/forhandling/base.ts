/**
 * Den vedvarende "basen" til en klasse for Forhandlingsbordet - akkurat som
 * src/lib/nettverket/base.ts og src/lib/retorikk/base.ts. Se
 * docs/samfunnsfag-spill/DECISIONS.md for begrunnelsen.
 */
import { prisma } from "@/lib/prisma";
import type { Prisma } from "@/generated/prisma/client";
import type { Meter } from "./motor";

export interface BaseTilstand extends Meter {
  forhandlinger: { sakId: string; dato: string; meter: Meter }[];
}

export const START_BASE: BaseTilstand = { klima: 50, okonomi: 50, tillit: 50, forhandlinger: [] };

function klemm(n: number): number {
  return Math.max(0, Math.min(100, Math.round(n)));
}

export function lesBase(json: Prisma.JsonValue): BaseTilstand {
  const s = (json ?? {}) as Partial<BaseTilstand>;
  return { ...START_BASE, ...s, forhandlinger: s.forhandlinger ?? [] };
}

export async function hentEllerOpprettBase(classProfileId: string) {
  const eksisterende = await prisma.samfunnBase.findUnique({ where: { classProfileId } });
  if (eksisterende) return eksisterende;
  return prisma.samfunnBase.create({ data: { classProfileId, tilstand: START_BASE as unknown as Prisma.InputJsonValue } });
}

/** Skriver sluttresultatet av en forhandling inn i klassens vedvarende base. */
export async function oppdaterBaseEtterForhandling(classProfileId: string, sakId: string, sluttMeter: Meter) {
  const base = await hentEllerOpprettBase(classProfileId);
  const t = lesBase(base.tilstand);
  const ny: BaseTilstand = {
    klima: klemm((t.klima + sluttMeter.klima) / 2),
    okonomi: klemm((t.okonomi + sluttMeter.okonomi) / 2),
    tillit: klemm((t.tillit + sluttMeter.tillit) / 2),
    forhandlinger: [...t.forhandlinger, { sakId, dato: new Date().toISOString(), meter: sluttMeter }].slice(-50),
  };
  await prisma.samfunnBase.update({
    where: { classProfileId },
    data: { tilstand: ny as unknown as Prisma.InputJsonValue },
  });
  return ny;
}
