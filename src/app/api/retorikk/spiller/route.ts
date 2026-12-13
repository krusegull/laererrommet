import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { hentSak, lesState, spillKort, laStaa, fallittKall, skrivRefleksjon, oppdaterOkt } from "@/lib/retorikk/motor";
import type { Sak, Kort, Lag } from "@/lib/retorikk/typer";
import type { OktState, SpiltKort } from "@/lib/retorikk/motor";

export const dynamic = "force-dynamic";

async function finnSpiller(token: string | null) {
  if (!token || token.length < 20) return null;
  return prisma.retorikkSpiller.findUnique({
    where: { token },
    include: { okt: { select: { id: true, kode: true, sakId: true, status: true } } },
  });
}

function kortInfo(sak: Sak, kortId: string): Pick<Kort, "id" | "tekst" | "appellform"> | null {
  const k = sak.kort.find((c) => c.id === kortId);
  return k ? { id: k.id, tekst: k.tekst, appellform: k.appellform } : null;
}

function avsloerKort(sak: Sak, spilt: SpiltKort) {
  const k = sak.kort.find((c) => c.id === spilt.kortId);
  if (!k) return null;
  return {
    kortId: k.id,
    tekst: k.tekst,
    appellform: k.appellform,
    gyldig: k.gyldig,
    feilslutning: k.feilslutning ?? null,
    forklaring: k.forklaring,
    lag: spilt.lag,
    fallittKall: spilt.fallittKall ?? null,
  };
}

/** Bygger det akkurat DENNE spilleren skal se - server-håndhevet lagfiltrering (skjult hånd). */
function visning(state: OktState, sak: Sak, spillerId: string, lag: Lag | null, antallSpillere: number) {
  if (state.fase === "venter" || !lag) {
    return { fase: state.fase, lag };
  }

  const historie = state.spilte.filter((s) => s.avgjort).map((s) => avsloerKort(sak, s));
  const motstanderLag: Lag = lag === "a" ? "b" : "a";

  if (state.fase === "duell") {
    const minHand = state.hender[lag].map((id) => kortInfo(sak, id)).filter((k): k is NonNullable<typeof k> => !!k);
    const ventendeKort = state.ventendeKortId ? kortInfo(sak, state.ventendeKortId) : null;
    const sisteSpiller = state.spilte[state.spilte.length - 1];
    const erMinResponstur = !!ventendeKort && sisteSpiller?.lag === motstanderLag;
    return {
      fase: state.fase,
      lag,
      poeng: state.poeng,
      pastand: sak.pastand,
      erMinSpilletur: state.turLag === lag && !state.ventendeKortId,
      hand: minHand,
      motstanderAntallKort: state.hender[motstanderLag].length,
      ventendeKort: erMinResponstur ? ventendeKort : null,
      feilslutningsalternativer: erMinResponstur ? sak.feilslutningsalternativer : null,
      historie,
    };
  }

  if (state.fase === "refleksjon") {
    return {
      fase: state.fase,
      lag,
      poeng: state.poeng,
      pastand: sak.pastand,
      historie,
      minRefleksjon: state.refleksjoner[spillerId] ?? null,
      antallLevert: Object.keys(state.refleksjoner).length,
      antallSpillere,
    };
  }

  // resultat
  return {
    fase: state.fase,
    lag,
    pastand: sak.pastand,
    historie,
    resultat: state.resultat,
    minRefleksjon: state.refleksjoner[spillerId] ?? null,
  };
}

/** Ytre sikkerhetsnett - se samme mønster i ai-forslag/route.ts. */
export async function GET(request: NextRequest) {
  try {
    return await handleGet(request);
  } catch (error) {
    console.error("Uventet feil i ruten GET /api/retorikk/spiller:", error);
    return NextResponse.json({ error: "Noe gikk uventet galt. Prøv igjen." }, { status: 500 });
  }
}

async function handleGet(request: NextRequest) {
  const spiller = await finnSpiller(request.nextUrl.searchParams.get("token"));
  if (!spiller) return NextResponse.json({ error: "Ukjent spiller" }, { status: 404 });
  const sak = hentSak(spiller.okt.sakId);
  if (!sak) return NextResponse.json({ error: "Ukjent sak" }, { status: 400 });
  prisma.retorikkSpiller.update({ where: { id: spiller.id }, data: { sistSett: new Date() } }).catch(() => {});

  const medlemmer = await prisma.retorikkSpiller.findMany({
    where: { oktId: spiller.okt.id },
    orderBy: { createdAt: "asc" },
    select: { id: true, navn: true, lag: true },
  });

  const grunn = { status: spiller.okt.status, sakTittel: sak.tittel, sakIkon: sak.ikon, navn: spiller.navn, naa: Date.now() };
  if (spiller.okt.status === "lobby") {
    return NextResponse.json({ ...grunn, medlemmer: medlemmer.map((m) => m.navn) });
  }

  const oktRad = await prisma.retorikkOkt.findUnique({ where: { id: spiller.okt.id } });
  const state = lesState(oktRad?.state ?? {}, spiller.okt.sakId);
  return NextResponse.json({ ...grunn, ...visning(state, sak, spiller.id, spiller.lag as Lag | null, medlemmer.length) });
}

/** POST: elevens handlinger i duellen. */
/** Ytre sikkerhetsnett - se samme mønster i ai-forslag/route.ts. */
export async function POST(request: NextRequest) {
  try {
    return await handlePost(request);
  } catch (error) {
    console.error("Uventet feil i ruten POST /api/retorikk/spiller:", error);
    return NextResponse.json({ error: "Noe gikk uventet galt. Prøv igjen." }, { status: 500 });
  }
}

async function handlePost(request: NextRequest) {
  const body = (await request.json().catch(() => ({}))) as {
    token?: string;
    handling?: string;
    kortId?: string;
    valgtNavn?: string;
    tekst?: string;
  };
  const spiller = await finnSpiller(body.token ?? null);
  if (!spiller || !spiller.lag) return NextResponse.json({ error: "Ukjent spiller eller ikke tildelt et lag" }, { status: 404 });
  if (spiller.okt.status !== "spill") return NextResponse.json({ error: "Økta er ikke i gang" }, { status: 400 });
  const lag = spiller.lag as Lag;

  switch (body.handling) {
    case "spillKort": {
      if (!body.kortId) return NextResponse.json({ error: "Mangler kortId" }, { status: 400 });
      await oppdaterOkt(spiller.okt.id, (s) => ({ state: spillKort(s, lag, spiller.id, body.kortId as string) }));
      return NextResponse.json({ ok: true });
    }
    case "laStaa": {
      await oppdaterOkt(spiller.okt.id, (s, sak) => ({ state: laStaa(s, sak, lag) }));
      return NextResponse.json({ ok: true });
    }
    case "fallittKall": {
      if (!body.valgtNavn) return NextResponse.json({ error: "Mangler valgtNavn" }, { status: 400 });
      await oppdaterOkt(spiller.okt.id, (s, sak) => ({
        state: fallittKall(s, sak, lag, spiller.id, body.valgtNavn as string),
      }));
      return NextResponse.json({ ok: true });
    }
    case "skrivRefleksjon": {
      const medlemmer = await prisma.retorikkSpiller.findMany({ where: { oktId: spiller.okt.id }, select: { id: true } });
      await oppdaterOkt(spiller.okt.id, (s) => ({
        state: skrivRefleksjon(s, spiller.id, String(body.tekst ?? ""), medlemmer.map((m) => m.id)),
      }));
      return NextResponse.json({ ok: true });
    }
    default:
      return NextResponse.json({ error: "Ukjent handling" }, { status: 400 });
  }
}
