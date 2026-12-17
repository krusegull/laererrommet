import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { lagToken, tomtProsjekt } from "@/lib/tegneserie/motor";
import type { Prisma } from "@/generated/prisma/client";

/** POST (offentlig): elev blir med i et tegneserie-oppdrag med kode og fornavn. */
/** Ytre sikkerhetsnett - se samme mønster i ai-forslag/route.ts. */
export async function POST(request: NextRequest) {
  try {
    return await handlePost(request);
  } catch (error) {
    console.error("Uventet feil i ruten POST /api/tegneserie/bli-med:", error);
    return NextResponse.json({ error: "Noe gikk uventet galt. Prøv igjen." }, { status: 500 });
  }
}

async function handlePost(request: NextRequest) {
  const body = (await request.json().catch(() => ({}))) as { kode?: string; navn?: string };
  const kode = String(body.kode ?? "").replace(/\D/g, "");
  const navn = String(body.navn ?? "").replace(/\s+/g, " ").trim().slice(0, 20);
  if (!/^\d{6}$/.test(kode)) return NextResponse.json({ error: "Koden har seks siffer" }, { status: 400 });
  if (navn.length < 2) return NextResponse.json({ error: "Skriv fornavnet ditt" }, { status: 400 });

  const oppdrag = await prisma.tegneserieOppdrag.findUnique({
    where: { kode },
    select: { id: true, tittel: true, kompetansemaal: true },
  });
  if (!oppdrag) return NextResponse.json({ error: "Fant ikke et oppdrag med denne koden" }, { status: 404 });

  const token = lagToken();
  await prisma.tegneserieProsjekt.create({
    data: {
      oppdragId: oppdrag.id,
      token,
      navn,
      ruter: tomtProsjekt() as unknown as Prisma.InputJsonValue,
    },
  });
  return NextResponse.json({ token, oppdragTittel: oppdrag.tittel });
}
