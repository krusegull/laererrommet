import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  hentSak,
  lesState,
  svarOppgave,
  merkKlar,
  svarLagsjekk,
  levereBeslutning,
  oppdaterOkt,
} from "@/lib/nettverket/motor";
import type { Sak } from "@/lib/nettverket/typer";
import type { OktState } from "@/lib/nettverket/motor";

export const dynamic = "force-dynamic";

async function finnSpiller(token: string | null) {
  if (!token || token.length < 20) return null;
  return prisma.nettverkSpiller.findUnique({
    where: { token },
    include: { okt: { select: { id: true, kode: true, sakId: true, status: true } } },
  });
}

/** Bygger det akkurat DENNE spilleren skal se - server-håndhevet rollefiltrering. */
function visning(state: OktState, sak: Sak, spillerId: string, rolleId: string | null, medlemmer: { id: string; navn: string; rolle: string | null }[]) {
  const rolle = rolleId ? sak.roller.find((r) => r.id === rolleId) ?? null : null;
  const minFremgang = state.fremgang[spillerId];
  const andreKlare = medlemmer.filter((m) => m.id !== spillerId).map((m) => ({ navn: m.navn, klar: state.fremgang[m.id]?.klar ?? false }));

  if (state.fase === "venter" || !rolle) {
    return { fase: state.fase, rolle: null };
  }

  if (state.fase === "oppgaver") {
    if (!minFremgang) return { fase: state.fase, rolle: null };
    const base = {
      fase: state.fase,
      rolle: { id: rolle.id, navn: rolle.navn, fag: rolle.fag, ikon: rolle.ikon, farge: rolle.farge, briefing: rolle.briefing },
      andreKlare,
      klar: minFremgang.klar,
    };
    if (minFremgang.funnSett) {
      return { ...base, funn: rolle.funn, oppgave: null };
    }
    const oppgave = rolle.oppgaver[minFremgang.oppgaveIdx];
    return {
      ...base,
      funn: null,
      oppgave: oppgave ? { idx: minFremgang.oppgaveIdx, antall: rolle.oppgaver.length, q: oppgave.q, o: oppgave.o } : null,
    };
  }

  if (state.fase === "lagsjekk") {
    const svart = Object.prototype.hasOwnProperty.call(state.lagsjekkSvar, spillerId);
    return {
      fase: state.fase,
      rolle: { id: rolle.id, navn: rolle.navn, fag: rolle.fag, ikon: rolle.ikon, farge: rolle.farge, briefing: rolle.briefing },
      funn: rolle.funn,
      lagsjekk: svart ? null : { q: sak.lagsjekk.q, o: sak.roller.map((r) => r.navn) },
      svart,
      sisteForsokFeilet: state.lagsjekkLast === false,
      antallSvart: Object.keys(state.lagsjekkSvar).length,
      antallSpillere: medlemmer.length,
    };
  }

  if (state.fase === "beslutning") {
    return {
      fase: state.fase,
      rolle: { id: rolle.id, navn: rolle.navn, fag: rolle.fag, ikon: rolle.ikon, farge: rolle.farge, briefing: rolle.briefing },
      beslutninger: sak.beslutninger.map((b) => ({ id: b.id, tittel: b.tittel, beskrivelse: b.beskrivelse })),
    };
  }

  // resultat
  return {
    fase: state.fase,
    rolle: { id: rolle.id, navn: rolle.navn, fag: rolle.fag, ikon: rolle.ikon, farge: rolle.farge, briefing: rolle.briefing },
    resultat: state.resultat,
    begrunnelse: state.begrunnelse,
  };
}

/** Ytre sikkerhetsnett - se samme mønster i ai-forslag/route.ts. */
export async function GET(request: NextRequest) {
  try {
    return await handleGet(request);
  } catch (error) {
    console.error("Uventet feil i ruten GET /api/nettverket/spiller:", error);
    return NextResponse.json({ error: "Noe gikk uventet galt. Prøv igjen." }, { status: 500 });
  }
}

async function handleGet(request: NextRequest) {
  const spiller = await finnSpiller(request.nextUrl.searchParams.get("token"));
  if (!spiller) return NextResponse.json({ error: "Ukjent spiller" }, { status: 404 });
  const sak = hentSak(spiller.okt.sakId);
  if (!sak) return NextResponse.json({ error: "Ukjent sak" }, { status: 400 });
  prisma.nettverkSpiller.update({ where: { id: spiller.id }, data: { sistSett: new Date() } }).catch(() => {});

  const medlemmer = await prisma.nettverkSpiller.findMany({
    where: { oktId: spiller.okt.id },
    orderBy: { createdAt: "asc" },
    select: { id: true, navn: true, rolle: true },
  });

  const grunn = { status: spiller.okt.status, sakTittel: sak.tittel, sakIkon: sak.ikon, navn: spiller.navn, naa: Date.now() };
  if (spiller.okt.status === "lobby") {
    return NextResponse.json({ ...grunn, medlemmer: medlemmer.map((m) => m.navn) });
  }

  const oktRad = await prisma.nettverkOkt.findUnique({ where: { id: spiller.okt.id } });
  const state = lesState(oktRad?.state ?? {}, spiller.okt.sakId);
  return NextResponse.json({ ...grunn, ...visning(state, sak, spiller.id, spiller.rolle, medlemmer) });
}

/** POST: elevens handlinger i spillet. */
/** Ytre sikkerhetsnett - se samme mønster i ai-forslag/route.ts. */
export async function POST(request: NextRequest) {
  try {
    return await handlePost(request);
  } catch (error) {
    console.error("Uventet feil i ruten POST /api/nettverket/spiller:", error);
    return NextResponse.json({ error: "Noe gikk uventet galt. Prøv igjen." }, { status: 500 });
  }
}

async function handlePost(request: NextRequest) {
  const body = (await request.json().catch(() => ({}))) as {
    token?: string;
    handling?: string;
    valg?: number;
    beslutningId?: string;
    begrunnelse?: string;
  };
  const spiller = await finnSpiller(body.token ?? null);
  if (!spiller || !spiller.rolle) return NextResponse.json({ error: "Ukjent spiller eller ingen rolle tildelt" }, { status: 404 });
  if (spiller.okt.status !== "spill") return NextResponse.json({ error: "Økta er ikke i gang" }, { status: 400 });

  const medlemmer = await prisma.nettverkSpiller.findMany({ where: { oktId: spiller.okt.id }, select: { id: true } });

  switch (body.handling) {
    case "svarOppgave": {
      const { resultat } = (await oppdaterOkt(spiller.okt.id, (s, sak) => {
        const r = svarOppgave(s, sak, spiller.rolle as string, spiller.id, Number(body.valg));
        return { state: r.state, resultat: { riktig: r.riktig, hint: r.hint } };
      })) ?? { resultat: undefined };
      return NextResponse.json(resultat ?? {});
    }
    case "merkKlar": {
      await oppdaterOkt(spiller.okt.id, (s) => ({ state: merkKlar(s, spiller.id) }));
      return NextResponse.json({ ok: true });
    }
    case "svarLagsjekk": {
      await oppdaterOkt(spiller.okt.id, (s, sak) => ({
        state: svarLagsjekk(s, sak, spiller.id, Number(body.valg), medlemmer.length),
      }));
      return NextResponse.json({ ok: true });
    }
    case "leverBeslutning": {
      if (!body.beslutningId) return NextResponse.json({ error: "Mangler beslutning" }, { status: 400 });
      await oppdaterOkt(spiller.okt.id, (s, sak) => ({
        state: levereBeslutning(s, sak, spiller.id, body.beslutningId as string, String(body.begrunnelse ?? "")),
      }));
      return NextResponse.json({ ok: true });
    }
    default:
      return NextResponse.json({ error: "Ukjent handling" }, { status: 400 });
  }
}
