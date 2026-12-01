import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { lesState, hentSak, foreslaDelegasjonTildeling, startForhandling, forsokAvslutteRunde, tomOkt, oppdaterOkt, merkBaseLagret } from "@/lib/forhandling/motor";
import { oppdaterBaseEtterForhandling, lesBase, hentEllerOpprettBase } from "@/lib/forhandling/base";
import type { Prisma } from "@/generated/prisma/client";

export const dynamic = "force-dynamic";

const MIN_SPILLERE = 6; // minst 2 pr. av de 3 delegasjonene - "to ulike bekrefter"-mekanikken krever det

async function eget(id: string, userId: string) {
  return prisma.samfunnOkt.findFirst({ where: { id, userId } });
}

/** GET: lærerens fulle status for en Forhandlingsbordet-økt (brukes til polling). */
/** Ytre sikkerhetsnett - se samme mønster i ai-forslag/route.ts. */
export async function GET(_request: NextRequest, context: { params: Promise<{ id: string }> }) {
  try {
    return await handleGet(_request, context);
  } catch (error) {
    console.error("Uventet feil i ruten GET /api/forhandling/[id]:", error);
    return NextResponse.json({ error: "Noe gikk uventet galt. Prøv igjen." }, { status: 500 });
  }
}

async function handleGet(_request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await getServerSession(authOptions);
  if (!session?.user) return NextResponse.json({ error: "Ikke innlogget" }, { status: 401 });
  const { id } = await params;
  const okt = await eget(id, session.user.id);
  if (!okt) return NextResponse.json({ error: "Fant ikke økta" }, { status: 404 });
  const sak = hentSak(okt.sakId);
  if (!sak) return NextResponse.json({ error: "Ukjent sak" }, { status: 400 });

  const spillere = await prisma.samfunnSpiller.findMany({ where: { oktId: id }, orderBy: { createdAt: "asc" } });
  const state = lesState(okt.state, okt.sakId);

  let base = null;
  if (okt.classProfileId) base = lesBase((await hentEllerOpprettBase(okt.classProfileId)).tilstand);

  return NextResponse.json({
    id: okt.id,
    kode: okt.kode,
    sakId: okt.sakId,
    sakTittel: sak.tittel,
    status: okt.status,
    delegasjoner: sak.delegasjoner.map((d) => ({ id: d.id, navn: d.navn, ikon: d.ikon })),
    kompetansemaal: sak.kompetansemaal,
    spillere: spillere.map((s) => ({
      id: s.id,
      navn: s.navn,
      delegasjon: s.delegasjon,
      aktiv: Date.now() - s.sistSett.getTime() < 20000,
    })),
    fase: state.fase,
    rundeIdx: state.rundeIdx,
    antallRunder: sak.runder.length,
    forslagStatus: Object.fromEntries(
      sak.delegasjoner.map((d) => [d.id, { antallBekreftet: state.forslag[d.id]?.bekreftetAv.length ?? 0, last: !!state.forslag[d.id]?.last }])
    ),
    meter: state.meter,
    antallRefleksjonerLevert: Object.keys(state.refleksjoner).length,
    resultat: state.resultat,
    baseLagret: state.baseLagret,
    base,
  });
}

/** POST: lærerens handlinger - start, kast spiller, lås runde, avslutt, lagre til base, slett. */
/** Ytre sikkerhetsnett - se samme mønster i ai-forslag/route.ts. */
export async function POST(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  try {
    return await handlePost(request, context);
  } catch (error) {
    console.error("Uventet feil i ruten POST /api/forhandling/[id]:", error);
    return NextResponse.json({ error: "Noe gikk uventet galt. Prøv igjen." }, { status: 500 });
  }
}

async function handlePost(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await getServerSession(authOptions);
  if (!session?.user) return NextResponse.json({ error: "Ikke innlogget" }, { status: 401 });
  const { id } = await params;
  const okt = await eget(id, session.user.id);
  if (!okt) return NextResponse.json({ error: "Fant ikke økta" }, { status: 404 });
  const sak = hentSak(okt.sakId);
  if (!sak) return NextResponse.json({ error: "Ukjent sak" }, { status: 400 });
  const body = (await request.json().catch(() => ({}))) as { handling?: string; spillerId?: string };

  switch (body.handling) {
    case "start": {
      const spillere = await prisma.samfunnSpiller.findMany({ where: { oktId: id }, orderBy: { createdAt: "asc" } });
      if (spillere.length < MIN_SPILLERE) {
        return NextResponse.json(
          { error: `Dere trenger minst ${MIN_SPILLERE} elever (minst 2 pr. delegasjon) - dere er ${spillere.length}.` },
          { status: 400 }
        );
      }
      const tildeling = foreslaDelegasjonTildeling(sak, spillere.map((s) => s.id));
      await prisma.$transaction(
        Object.entries(tildeling).map(([spillerId, delegasjon]) =>
          prisma.samfunnSpiller.update({ where: { id: spillerId }, data: { delegasjon } })
        )
      );
      const nyState = startForhandling(tomOkt(sak.id), sak);
      await prisma.samfunnOkt.update({
        where: { id },
        data: { status: "spill", state: nyState as unknown as Prisma.InputJsonValue },
      });
      break;
    }
    case "kast": {
      if (body.spillerId) await prisma.samfunnSpiller.deleteMany({ where: { id: body.spillerId, oktId: id } });
      break;
    }
    case "lasRunde": {
      // Lærerens sikkerhetsventil: tving runden videre selv om ikke alle delegasjoner
      // har blitt enige - ulåste delegasjoner får en "uenighet"-straff (se motor.ts).
      await oppdaterOkt(id, (s, gjeldendeSak) => ({ state: forsokAvslutteRunde(s, gjeldendeSak, true) }));
      break;
    }
    case "avslutt": {
      await prisma.samfunnOkt.update({ where: { id }, data: { status: "slutt" } });
      break;
    }
    case "skrivTilBase": {
      // Se docs/nettverket/DECISIONS.md for hvorfor merkBaseLagret må gjøres FØR
      // selve base-skrivingen - samme lærdom anvendt proaktivt i alle tre spillene.
      if (!okt.classProfileId) return NextResponse.json({ error: "Denne økta er ikke knyttet til en klasse" }, { status: 400 });
      const gjeldende = lesState(okt.state, okt.sakId);
      if (!gjeldende.resultat) return NextResponse.json({ error: "Ingen forhandling å lagre ennå" }, { status: 400 });
      const merket = await oppdaterOkt(id, (s) => {
        const { state, allerede } = merkBaseLagret(s);
        return { state, resultat: { allerede } };
      });
      if (!merket) return NextResponse.json({ error: "Fant ikke økta" }, { status: 404 });
      if (!merket.resultat?.allerede) {
        await oppdaterBaseEtterForhandling(okt.classProfileId, gjeldende.sakId, gjeldende.resultat.meter);
      }
      break;
    }
    case "slett": {
      await prisma.samfunnOkt.delete({ where: { id } });
      break;
    }
    default:
      return NextResponse.json({ error: "Ukjent handling" }, { status: 400 });
  }
  return NextResponse.json({ ok: true });
}
