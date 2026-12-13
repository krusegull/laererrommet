import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { lagToken } from "@/lib/forhandling/motor";

const MAKS_SPILLERE = 18;

/** POST (offentlig): elev blir med i en Forhandlingsbordet-økt med kode og fornavn. */
/** Ytre sikkerhetsnett - se samme mønster i ai-forslag/route.ts. */
export async function POST(request: NextRequest) {
  try {
    return await handlePost(request);
  } catch (error) {
    console.error("Uventet feil i ruten POST /api/forhandling/bli-med:", error);
    return NextResponse.json({ error: "Noe gikk uventet galt. Prøv igjen." }, { status: 500 });
  }
}

async function handlePost(request: NextRequest) {
  const body = (await request.json().catch(() => ({}))) as { kode?: string; navn?: string };
  const kode = String(body.kode ?? "").replace(/\D/g, "");
  let navn = String(body.navn ?? "").replace(/\s+/g, " ").trim().slice(0, 20);
  if (!/^\d{6}$/.test(kode)) return NextResponse.json({ error: "Koden har seks siffer" }, { status: 400 });
  if (navn.length < 2) return NextResponse.json({ error: "Skriv fornavnet ditt" }, { status: 400 });

  const okt = await prisma.samfunnOkt.findUnique({ where: { kode }, select: { id: true, status: true } });
  if (!okt || okt.status !== "lobby") {
    return NextResponse.json({ error: "Fant ikke en ledig økt med denne koden" }, { status: 404 });
  }

  const andre = await prisma.samfunnSpiller.findMany({ where: { oktId: okt.id }, select: { navn: true } });
  if (andre.length >= MAKS_SPILLERE) return NextResponse.json({ error: "Denne forhandlingen er full" }, { status: 400 });
  const navnene = new Set(andre.map((a) => a.navn.toLowerCase()));
  if (navnene.has(navn.toLowerCase())) {
    let n = 2;
    while (navnene.has(`${navn} ${n}`.toLowerCase())) n++;
    navn = `${navn} ${n}`;
  }

  const token = lagToken();
  await prisma.samfunnSpiller.create({ data: { oktId: okt.id, token, navn } });
  return NextResponse.json({ token, navn });
}
