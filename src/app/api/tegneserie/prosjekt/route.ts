import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { normaliserRuter, type Rute } from "@/lib/tegneserie/motor";
import { SJANGERE } from "@/lib/tegneserie/stil";
import type { Prisma } from "@/generated/prisma/client";

const SJANGER_IDER = SJANGERE.map((s) => s.id) as string[];

export const dynamic = "force-dynamic";

async function finnProsjekt(token: string | null) {
  if (!token || token.length < 20) return null;
  return prisma.tegneserieProsjekt.findUnique({
    where: { token },
    include: { oppdrag: { select: { tittel: true, kompetansemaal: true } } },
  });
}

function visning(p: NonNullable<Awaited<ReturnType<typeof finnProsjekt>>>) {
  return {
    navn: p.navn,
    boktittel: p.boktittel,
    scene: p.scene,
    sjanger: p.sjanger,
    ruter: normaliserRuter(p.ruter),
    innlevert: p.innlevert,
    oppdragTittel: p.oppdrag.tittel,
    kompetansemaal: p.oppdrag.kompetansemaal,
  };
}

/** GET (offentlig, token-autentisert): hent elevens tegneserie-prosjekt. */
/** Ytre sikkerhetsnett - se samme mønster i ai-forslag/route.ts. */
export async function GET(request: NextRequest) {
  try {
    const token = request.nextUrl.searchParams.get("token");
    const p = await finnProsjekt(token);
    if (!p) return NextResponse.json({ error: "Fant ikke prosjektet" }, { status: 404 });
    return NextResponse.json(visning(p));
  } catch (error) {
    console.error("Uventet feil i ruten GET /api/tegneserie/prosjekt:", error);
    return NextResponse.json({ error: "Noe gikk uventet galt. Prøv igjen." }, { status: 500 });
  }
}

/** POST (offentlig, token-autentisert): lagre elevens tegneserie-prosjekt. */
/** Ytre sikkerhetsnett - se samme mønster i ai-forslag/route.ts. */
export async function POST(request: NextRequest) {
  try {
    return await handlePost(request);
  } catch (error) {
    console.error("Uventet feil i ruten POST /api/tegneserie/prosjekt:", error);
    return NextResponse.json({ error: "Noe gikk uventet galt. Prøv igjen." }, { status: 500 });
  }
}

async function handlePost(request: NextRequest) {
  const body = (await request.json().catch(() => ({}))) as {
    token?: string;
    ruter?: Rute[];
    boktittel?: string | null;
    scene?: string | null;
    sjanger?: string | null;
    innlevert?: boolean;
  };
  const p = await finnProsjekt(body.token ?? null);
  if (!p) return NextResponse.json({ error: "Fant ikke prosjektet" }, { status: 404 });
  if (p.innlevert) return NextResponse.json({ error: "Prosjektet er allerede levert inn" }, { status: 400 });

  const data: Prisma.TegneserieProsjektUpdateInput = {};
  if (body.ruter !== undefined) data.ruter = normaliserRuter(body.ruter) as unknown as Prisma.InputJsonValue;
  if (body.boktittel !== undefined) data.boktittel = body.boktittel ? String(body.boktittel).trim().slice(0, 200) : null;
  if (body.scene !== undefined) data.scene = body.scene ? String(body.scene).trim().slice(0, 300) : null;
  if (body.sjanger !== undefined) data.sjanger = body.sjanger && SJANGER_IDER.includes(body.sjanger) ? body.sjanger : null;
  if (body.innlevert === true) data.innlevert = true;

  const oppdatert = await prisma.tegneserieProsjekt.update({
    where: { id: p.id },
    data,
    include: { oppdrag: { select: { tittel: true, kompetansemaal: true } } },
  });
  return NextResponse.json(visning(oppdatert));
}
