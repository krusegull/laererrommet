import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { hentSak, lesState, foreslaOpsjon, bekreftForslag, skrivRefleksjon, oppdaterOkt } from "@/lib/forhandling/motor";
import type { Sak } from "@/lib/forhandling/typer";
import type { OktState } from "@/lib/forhandling/motor";

export const dynamic = "force-dynamic";

async function finnSpiller(token: string | null) {
  if (!token || token.length < 20) return null;
  return prisma.samfunnSpiller.findUnique({
    where: { token },
    include: { okt: { select: { id: true, kode: true, sakId: true, status: true } } },
  });
}

/** Bygger det akkurat DENNE spilleren skal se - server-håndhevet delegasjonsfiltrering. */
function visning(state: OktState, sak: Sak, spillerId: string, delegasjonId: string | null) {
  const delegasjon = delegasjonId ? sak.delegasjoner.find((d) => d.id === delegasjonId) ?? null : null;
  const delegasjonInfo = delegasjon
    ? { id: delegasjon.id, navn: delegasjon.navn, ikon: delegasjon.ikon, farge: delegasjon.farge, dossier: delegasjon.dossier }
    : null;

  if (state.fase === "venter" || !delegasjon) {
    return { fase: state.fase, delegasjon: delegasjonInfo };
  }

  const historikk = state.rundeHistorikk.map((r) => ({
    rundeIdx: r.rundeIdx,
    sporsmal: sak.runder[r.rundeIdx]?.sporsmal ?? "",
    valg: Object.fromEntries(
      Object.entries(r.valg).map(([dId, v]) => [
        dId,
        v
          ? { opsjonTekst: sak.runder[r.rundeIdx]?.opsjoner.find((o) => o.id === v.opsjonId)?.tekst ?? "", ambisjonsniva: v.ambisjonsniva }
          : null,
      ])
    ),
  }));

  if (state.fase === "forhandling") {
    const runde = sak.runder[state.rundeIdx];
    const mittForslag = state.forslag[delegasjon.id] ?? null;
    const andreStatus = sak.delegasjoner
      .filter((d) => d.id !== delegasjon.id)
      .map((d) => ({ navn: d.navn, ikon: d.ikon, last: !!state.forslag[d.id]?.last }));
    return {
      fase: state.fase,
      delegasjon: delegasjonInfo,
      rundeIdx: state.rundeIdx,
      antallRunder: sak.runder.length,
      sporsmal: runde?.sporsmal ?? "",
      opsjoner: runde?.opsjoner.map((o) => ({ id: o.id, tekst: o.tekst })) ?? [],
      mittForslag: mittForslag
        ? {
            valgtOpsjonId: mittForslag.valgtOpsjonId,
            antallBekreftet: mittForslag.bekreftetAv.length,
            jegHarBekreftet: mittForslag.bekreftetAv.includes(spillerId),
            last: mittForslag.last,
          }
        : null,
      andreStatus,
      meter: state.meter,
      historikk,
    };
  }

  if (state.fase === "refleksjon") {
    return {
      fase: state.fase,
      delegasjon: delegasjonInfo,
      meter: state.meter,
      historikk,
      minRefleksjon: state.refleksjoner[spillerId] ?? null,
      antallLevert: Object.keys(state.refleksjoner).length,
    };
  }

  // resultat
  return {
    fase: state.fase,
    delegasjon: delegasjonInfo,
    historikk,
    resultat: state.resultat,
    minRefleksjon: state.refleksjoner[spillerId] ?? null,
  };
}

/** Ytre sikkerhetsnett - se samme mønster i ai-forslag/route.ts. */
export async function GET(request: NextRequest) {
  try {
    return await handleGet(request);
  } catch (error) {
    console.error("Uventet feil i ruten GET /api/forhandling/spiller:", error);
    return NextResponse.json({ error: "Noe gikk uventet galt. Prøv igjen." }, { status: 500 });
  }
}

async function handleGet(request: NextRequest) {
  const spiller = await finnSpiller(request.nextUrl.searchParams.get("token"));
  if (!spiller) return NextResponse.json({ error: "Ukjent spiller" }, { status: 404 });
  const sak = hentSak(spiller.okt.sakId);
  if (!sak) return NextResponse.json({ error: "Ukjent sak" }, { status: 400 });
  prisma.samfunnSpiller.update({ where: { id: spiller.id }, data: { sistSett: new Date() } }).catch(() => {});

  const medlemmer = await prisma.samfunnSpiller.findMany({
    where: { oktId: spiller.okt.id },
    orderBy: { createdAt: "asc" },
    select: { id: true, navn: true, delegasjon: true },
  });

  const grunn = { status: spiller.okt.status, sakTittel: sak.tittel, sakIkon: sak.ikon, navn: spiller.navn, naa: Date.now() };
  if (spiller.okt.status === "lobby") {
    return NextResponse.json({ ...grunn, medlemmer: medlemmer.map((m) => m.navn) });
  }

  const oktRad = await prisma.samfunnOkt.findUnique({ where: { id: spiller.okt.id } });
  const state = lesState(oktRad?.state ?? {}, spiller.okt.sakId);
  return NextResponse.json({ ...grunn, ...visning(state, sak, spiller.id, spiller.delegasjon) });
}

/** POST: elevens handlinger i forhandlingen. */
/** Ytre sikkerhetsnett - se samme mønster i ai-forslag/route.ts. */
export async function POST(request: NextRequest) {
  try {
    return await handlePost(request);
  } catch (error) {
    console.error("Uventet feil i ruten POST /api/forhandling/spiller:", error);
    return NextResponse.json({ error: "Noe gikk uventet galt. Prøv igjen." }, { status: 500 });
  }
}

async function handlePost(request: NextRequest) {
  const body = (await request.json().catch(() => ({}))) as { token?: string; handling?: string; opsjonId?: string; tekst?: string };
  const spiller = await finnSpiller(body.token ?? null);
  if (!spiller || !spiller.delegasjon) return NextResponse.json({ error: "Ukjent spiller eller ikke tildelt en delegasjon" }, { status: 404 });
  if (spiller.okt.status !== "spill") return NextResponse.json({ error: "Økta er ikke i gang" }, { status: 400 });
  const delegasjonId = spiller.delegasjon;

  switch (body.handling) {
    case "foreslaOpsjon": {
      if (!body.opsjonId) return NextResponse.json({ error: "Mangler opsjonId" }, { status: 400 });
      await oppdaterOkt(spiller.okt.id, (s, sak) => ({ state: foreslaOpsjon(s, sak, delegasjonId, spiller.id, body.opsjonId as string) }));
      return NextResponse.json({ ok: true });
    }
    case "bekreftForslag": {
      await oppdaterOkt(spiller.okt.id, (s, sak) => ({ state: bekreftForslag(s, sak, delegasjonId, spiller.id) }));
      return NextResponse.json({ ok: true });
    }
    case "skrivRefleksjon": {
      const medlemmer = await prisma.samfunnSpiller.findMany({ where: { oktId: spiller.okt.id }, select: { id: true } });
      await oppdaterOkt(spiller.okt.id, (s) => ({
        state: skrivRefleksjon(s, spiller.id, String(body.tekst ?? ""), medlemmer.map((m) => m.id)),
      }));
      return NextResponse.json({ ok: true });
    }
    default:
      return NextResponse.json({ error: "Ukjent handling" }, { status: 400 });
  }
}
