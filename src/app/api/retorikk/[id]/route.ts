import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { lesState, hentSak, foreslaLagTildeling, startDuell, tomOkt, oppdaterOkt, merkBaseLagret } from "@/lib/retorikk/motor";
import { oppdaterBaseEtterDuell, lesBase, hentEllerOpprettBase } from "@/lib/retorikk/base";
import type { Prisma } from "@/generated/prisma/client";

export const dynamic = "force-dynamic";

async function eget(id: string, userId: string) {
  return prisma.retorikkOkt.findFirst({ where: { id, userId } });
}

/** GET: lærerens fulle status for en Retorikkduellen-økt (brukes til polling). */
/** Ytre sikkerhetsnett - se samme mønster i ai-forslag/route.ts. */
export async function GET(_request: NextRequest, context: { params: Promise<{ id: string }> }) {
  try {
    return await handleGet(_request, context);
  } catch (error) {
    console.error("Uventet feil i ruten GET /api/retorikk/[id]:", error);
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

  const spillere = await prisma.retorikkSpiller.findMany({ where: { oktId: id }, orderBy: { createdAt: "asc" } });
  const state = lesState(okt.state, okt.sakId);

  let base = null;
  if (okt.classProfileId) base = lesBase((await hentEllerOpprettBase(okt.classProfileId)).tilstand);

  const antallKall = state.spilte.filter((s) => s.fallittKall).length;
  const antallRiktigeKall = state.spilte.filter((s) => s.fallittKall?.riktig).length;

  return NextResponse.json({
    id: okt.id,
    kode: okt.kode,
    sakId: okt.sakId,
    sakTittel: sak.tittel,
    pastand: sak.pastand,
    kompetansemaal: sak.kompetansemaal,
    status: okt.status,
    spillere: spillere.map((s) => ({
      id: s.id,
      navn: s.navn,
      lag: s.lag,
      aktiv: Date.now() - s.sistSett.getTime() < 20000,
    })),
    fase: state.fase,
    poeng: state.poeng,
    antallKortIgjen: { a: state.hender.a.length, b: state.hender.b.length },
    antallRefleksjonerLevert: Object.keys(state.refleksjoner).length,
    antallKall,
    antallRiktigeKall,
    resultat: state.resultat,
    baseLagret: state.baseLagret,
    base,
  });
}

/** POST: lærerens handlinger - start duell, kast spiller, avslutt, lagre til base, slett. */
/** Ytre sikkerhetsnett - se samme mønster i ai-forslag/route.ts. */
export async function POST(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  try {
    return await handlePost(request, context);
  } catch (error) {
    console.error("Uventet feil i ruten POST /api/retorikk/[id]:", error);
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
      const spillere = await prisma.retorikkSpiller.findMany({ where: { oktId: id }, orderBy: { createdAt: "asc" } });
      if (spillere.length < 2) {
        return NextResponse.json({ error: "Dere trenger minst 2 spillere (1 mot 1) for å starte." }, { status: 400 });
      }
      if (spillere.length % 2 !== 0) {
        return NextResponse.json(
          { error: `Dere er ${spillere.length} - duellen trenger like store lag. Vent på én til, eller fjern en spiller.` },
          { status: 400 }
        );
      }
      const tildeling = foreslaLagTildeling(spillere.map((s) => s.id));
      await prisma.$transaction(
        Object.entries(tildeling).map(([spillerId, lag]) =>
          prisma.retorikkSpiller.update({ where: { id: spillerId }, data: { lag } })
        )
      );
      const nyState = startDuell(tomOkt(sak.id), sak);
      await prisma.retorikkOkt.update({
        where: { id },
        data: { status: "spill", state: nyState as unknown as Prisma.InputJsonValue },
      });
      break;
    }
    case "kast": {
      if (body.spillerId) await prisma.retorikkSpiller.deleteMany({ where: { id: body.spillerId, oktId: id } });
      break;
    }
    case "avslutt": {
      await prisma.retorikkOkt.update({ where: { id }, data: { status: "slutt" } });
      break;
    }
    case "skrivTilBase": {
      // Se docs/nettverket/DECISIONS.md for hvorfor merkBaseLagret må gjøres FØR
      // selve base-skrivingen - lærdom fra en reell dobbeltskrivings-bug der.
      if (!okt.classProfileId) return NextResponse.json({ error: "Denne økta er ikke knyttet til en klasse" }, { status: 400 });
      const gjeldende = lesState(okt.state, okt.sakId);
      if (!gjeldende.resultat) return NextResponse.json({ error: "Ingen duell å lagre ennå" }, { status: 400 });
      const merket = await oppdaterOkt(id, (s) => {
        const { state, allerede } = merkBaseLagret(s);
        return { state, resultat: { allerede } };
      });
      if (!merket) return NextResponse.json({ error: "Fant ikke økta" }, { status: 404 });
      if (!merket.resultat?.allerede) {
        const antallKall = gjeldende.spilte.filter((s) => s.fallittKall).length;
        const antallRiktigeKall = gjeldende.spilte.filter((s) => s.fallittKall?.riktig).length;
        await oppdaterBaseEtterDuell(okt.classProfileId, gjeldende.sakId, antallRiktigeKall, antallKall, gjeldende.resultat);
      }
      break;
    }
    case "slett": {
      await prisma.retorikkOkt.delete({ where: { id } });
      break;
    }
    default:
      return NextResponse.json({ error: "Ukjent handling" }, { status: 400 });
  }
  return NextResponse.json({ ok: true });
}
