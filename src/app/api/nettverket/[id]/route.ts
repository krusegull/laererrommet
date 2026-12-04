import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { lesState, hentSak, foreslaRolleTildeling, startOppgaver, tomOkt, oppdaterOkt, merkBaseLagret } from "@/lib/nettverket/motor";
import { oppdaterBaseEtterSak, lesBase, hentEllerOpprettBase } from "@/lib/nettverket/base";
import type { Prisma } from "@/generated/prisma/client";

export const dynamic = "force-dynamic";

async function eget(id: string, userId: string) {
  return prisma.nettverkOkt.findFirst({ where: { id, userId } });
}

/** GET: lærerens fulle status for en økt (brukes til polling på lærersiden). */
/** Ytre sikkerhetsnett - se samme mønster i ai-forslag/route.ts. */
export async function GET(_request: NextRequest, context: { params: Promise<{ id: string }> }) {
  try {
    return await handleGet(_request, context);
  } catch (error) {
    console.error("Uventet feil i ruten GET /api/nettverket/[id]:", error);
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

  const spillere = await prisma.nettverkSpiller.findMany({ where: { oktId: id }, orderBy: { createdAt: "asc" } });
  const state = lesState(okt.state, okt.sakId);

  let base = null;
  if (okt.classProfileId) base = lesBase((await hentEllerOpprettBase(okt.classProfileId)).tilstand);

  return NextResponse.json({
    id: okt.id,
    kode: okt.kode,
    sakId: okt.sakId,
    sakTittel: sak.tittel,
    status: okt.status,
    antallRoller: sak.roller.length,
    spillere: spillere.map((s) => ({
      id: s.id,
      navn: s.navn,
      rolle: s.rolle,
      rolleNavn: sak.roller.find((r) => r.id === s.rolle)?.navn ?? null,
      aktiv: Date.now() - s.sistSett.getTime() < 20000,
    })),
    fase: state.fase,
    fremgang: Object.fromEntries(
      Object.entries(state.fremgang).map(([sid, f]) => [sid, { ...f, antallOppgaver: null }])
    ),
    lagsjekkForsok: state.lagsjekkForsok,
    resultat: state.resultat,
    baseLagret: state.baseLagret,
    base,
  });
}

/** POST: lærerens handlinger - tildel roller/start, kast spiller, avslutt, slett. */
/** Ytre sikkerhetsnett - se samme mønster i ai-forslag/route.ts. */
export async function POST(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  try {
    return await handlePost(request, context);
  } catch (error) {
    console.error("Uventet feil i ruten POST /api/nettverket/[id]:", error);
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
      const spillere = await prisma.nettverkSpiller.findMany({ where: { oktId: id }, orderBy: { createdAt: "asc" } });
      if (spillere.length !== sak.roller.length) {
        return NextResponse.json(
          { error: `Denne saken trenger nøyaktig ${sak.roller.length} spillere - dere er ${spillere.length}.` },
          { status: 400 }
        );
      }
      const tildeling = foreslaRolleTildeling(sak, spillere.map((s) => s.id));
      await prisma.$transaction(
        Object.entries(tildeling).map(([spillerId, rolleId]) =>
          prisma.nettverkSpiller.update({ where: { id: spillerId }, data: { rolle: rolleId } })
        )
      );
      const nyState = startOppgaver(tomOkt(sak.id), spillere.map((s) => s.id));
      await prisma.nettverkOkt.update({
        where: { id },
        data: { status: "spill", state: nyState as unknown as Prisma.InputJsonValue },
      });
      break;
    }
    case "kast": {
      if (body.spillerId) await prisma.nettverkSpiller.deleteMany({ where: { id: body.spillerId, oktId: id } });
      break;
    }
    case "avslutt": {
      await prisma.nettverkOkt.update({ where: { id }, data: { status: "slutt" } });
      break;
    }
    case "skrivTilBase": {
      // Skriver resultatet av en avsluttet sak til klassens vedvarende Base.
      // Markerer økta som lagret (optimistisk låst, se merkBaseLagret) FØR selve
      // base-skrivingen, slik at et dobbeltklikk eller et gjentatt forsøk aldri
      // kan telle den samme sakens konsekvenser inn i Basen to ganger.
      if (!okt.classProfileId) return NextResponse.json({ error: "Denne økta er ikke knyttet til en klasse" }, { status: 400 });
      const gjeldende = lesState(okt.state, okt.sakId);
      if (!gjeldende.resultat || !gjeldende.beslutningValgt) {
        return NextResponse.json({ error: "Ingen beslutning å lagre ennå" }, { status: 400 });
      }
      const merket = await oppdaterOkt(id, (s) => {
        const { state, allerede } = merkBaseLagret(s);
        return { state, resultat: { allerede } };
      });
      if (!merket) return NextResponse.json({ error: "Fant ikke økta" }, { status: 404 });
      if (!merket.resultat?.allerede) {
        await oppdaterBaseEtterSak(
          okt.classProfileId,
          gjeldende.sakId,
          gjeldende.beslutningValgt,
          gjeldende.resultat.beslutningTittel,
          { tillit: gjeldende.resultat.tillit, okonomi: gjeldende.resultat.okonomi, miljo: gjeldende.resultat.miljo }
        );
      }
      break;
    }
    case "slett": {
      await prisma.nettverkOkt.delete({ where: { id } });
      break;
    }
    default:
      return NextResponse.json({ error: "Ukjent handling" }, { status: 400 });
  }
  return NextResponse.json({ ok: true });
}
