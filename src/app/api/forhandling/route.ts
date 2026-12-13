import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { lagKode, tomOkt, hentSak } from "@/lib/forhandling/motor";
import type { Prisma } from "@/generated/prisma/client";

/** GET: lærerens tidligere/pågående Forhandlingsbordet-økter. */
/** Ytre sikkerhetsnett - se samme mønster i ai-forslag/route.ts. */
export async function GET() {
  try {
    return await handleGet();
  } catch (error) {
    console.error("Uventet feil i ruten GET /api/forhandling:", error);
    return NextResponse.json({ error: "Noe gikk uventet galt. Prøv igjen." }, { status: 500 });
  }
}

async function handleGet() {
  const session = await getServerSession(authOptions);
  if (!session?.user) return NextResponse.json({ error: "Ikke innlogget" }, { status: 401 });

  const okter = await prisma.samfunnOkt.findMany({
    where: { userId: session.user.id },
    orderBy: { createdAt: "desc" },
    take: 20,
    include: { _count: { select: { spillere: true } } },
  });
  const klasser = await prisma.classProfile.findMany({ where: { userId: session.user.id }, select: { id: true, name: true } });

  return NextResponse.json({
    okter: okter.map((o) => ({
      id: o.id,
      kode: o.kode,
      sakId: o.sakId,
      status: o.status,
      classProfileId: o.classProfileId,
      antallSpillere: o._count.spillere,
      createdAt: o.createdAt.toISOString(),
    })),
    klasser,
  });
}

/** POST: læreren oppretter en ny Forhandlingsbordet-økt. */
/** Ytre sikkerhetsnett - se samme mønster i ai-forslag/route.ts. */
export async function POST(request: NextRequest) {
  try {
    return await handlePost(request);
  } catch (error) {
    console.error("Uventet feil i ruten POST /api/forhandling:", error);
    return NextResponse.json({ error: "Noe gikk uventet galt. Prøv igjen." }, { status: 500 });
  }
}

async function handlePost(request: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user) return NextResponse.json({ error: "Ikke innlogget" }, { status: 401 });
  const body = (await request.json().catch(() => ({}))) as { sakId?: string; classProfileId?: string | null };
  const sak = hentSak(String(body.sakId ?? ""));
  if (!sak) return NextResponse.json({ error: "Ukjent sak" }, { status: 400 });

  let classProfileId: string | null = null;
  if (body.classProfileId) {
    const klasse = await prisma.classProfile.findFirst({ where: { id: body.classProfileId, userId: session.user.id } });
    if (!klasse) return NextResponse.json({ error: "Fant ikke klassen" }, { status: 404 });
    classProfileId = klasse.id;
  }

  for (let i = 0; i < 8; i++) {
    const kode = lagKode();
    const finnes = await prisma.samfunnOkt.findUnique({ where: { kode } });
    if (finnes) continue;
    const okt = await prisma.samfunnOkt.create({
      data: {
        userId: session.user.id,
        kode,
        sakId: sak.id,
        classProfileId,
        state: tomOkt(sak.id) as unknown as Prisma.InputJsonValue,
      },
    });
    return NextResponse.json({ id: okt.id, kode: okt.kode });
  }
  return NextResponse.json({ error: "Klarte ikke å lage en ledig kode" }, { status: 500 });
}
