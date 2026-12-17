import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { lagKode } from "@/lib/tegneserie/motor";

/** GET: lærerens tidligere/pågående tegneserie-oppdrag. */
/** Ytre sikkerhetsnett - se samme mønster i ai-forslag/route.ts. */
export async function GET() {
  try {
    return await handleGet();
  } catch (error) {
    console.error("Uventet feil i ruten GET /api/tegneserie:", error);
    return NextResponse.json({ error: "Noe gikk uventet galt. Prøv igjen." }, { status: 500 });
  }
}

async function handleGet() {
  const session = await getServerSession(authOptions);
  if (!session?.user) return NextResponse.json({ error: "Ikke innlogget" }, { status: 401 });

  const oppdrag = await prisma.tegneserieOppdrag.findMany({
    where: { userId: session.user.id },
    orderBy: { createdAt: "desc" },
    take: 30,
    include: { _count: { select: { prosjekter: true } } },
  });
  const klasser = await prisma.classProfile.findMany({ where: { userId: session.user.id }, select: { id: true, name: true } });

  return NextResponse.json({
    oppdrag: oppdrag.map((o) => ({
      id: o.id,
      kode: o.kode,
      tittel: o.tittel,
      kompetansemaal: o.kompetansemaal,
      classProfileId: o.classProfileId,
      antallProsjekter: o._count.prosjekter,
      createdAt: o.createdAt.toISOString(),
    })),
    klasser,
  });
}

/** POST: læreren oppretter et nytt tegneserie-oppdrag. */
/** Ytre sikkerhetsnett - se samme mønster i ai-forslag/route.ts. */
export async function POST(request: NextRequest) {
  try {
    return await handlePost(request);
  } catch (error) {
    console.error("Uventet feil i ruten POST /api/tegneserie:", error);
    return NextResponse.json({ error: "Noe gikk uventet galt. Prøv igjen." }, { status: 500 });
  }
}

async function handlePost(request: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user) return NextResponse.json({ error: "Ikke innlogget" }, { status: 401 });

  const body = (await request.json().catch(() => ({}))) as {
    tittel?: string;
    kompetansemaal?: string | null;
    classProfileId?: string | null;
  };
  const tittel = String(body.tittel ?? "").trim().slice(0, 120);
  if (tittel.length < 2) return NextResponse.json({ error: "Skriv en tittel på oppdraget" }, { status: 400 });
  const kompetansemaal = body.kompetansemaal ? String(body.kompetansemaal).trim().slice(0, 500) : null;

  let classProfileId: string | null = null;
  if (body.classProfileId) {
    const klasse = await prisma.classProfile.findFirst({ where: { id: body.classProfileId, userId: session.user.id } });
    if (!klasse) return NextResponse.json({ error: "Fant ikke klassen" }, { status: 404 });
    classProfileId = klasse.id;
  }

  for (let i = 0; i < 8; i++) {
    const kode = lagKode();
    const finnes = await prisma.tegneserieOppdrag.findUnique({ where: { kode } });
    if (finnes) continue;
    const oppdrag = await prisma.tegneserieOppdrag.create({
      data: { userId: session.user.id, kode, tittel, kompetansemaal, classProfileId },
    });
    return NextResponse.json({ id: oppdrag.id, kode: oppdrag.kode });
  }
  return NextResponse.json({ error: "Klarte ikke å lage en ledig kode" }, { status: 500 });
}
