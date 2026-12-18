import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { normaliserRuter } from "@/lib/tegneserie/motor";
import { sortByName } from "@/lib/sortByName";

/** GET: læreren ser ett tegneserie-oppdrag og elevenes innleverte/pågående prosjekter. */
/** Ytre sikkerhetsnett - se samme mønster i ai-forslag/route.ts. */
export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    return await handleGet(await params);
  } catch (error) {
    console.error("Uventet feil i ruten GET /api/tegneserie/[id]:", error);
    return NextResponse.json({ error: "Noe gikk uventet galt. Prøv igjen." }, { status: 500 });
  }
}

async function handleGet({ id }: { id: string }) {
  const session = await getServerSession(authOptions);
  if (!session?.user) return NextResponse.json({ error: "Ikke innlogget" }, { status: 401 });

  const oppdrag = await prisma.tegneserieOppdrag.findFirst({
    where: { id, userId: session.user.id },
    include: { prosjekter: true },
  });
  if (!oppdrag) return NextResponse.json({ error: "Fant ikke oppdraget" }, { status: 404 });

  return NextResponse.json({
    id: oppdrag.id,
    kode: oppdrag.kode,
    tittel: oppdrag.tittel,
    kompetansemaal: oppdrag.kompetansemaal,
    prosjekter: sortByName(oppdrag.prosjekter, (p) => p.navn).map((p) => ({
      id: p.id,
      navn: p.navn,
      boktittel: p.boktittel,
      scene: p.scene,
      sjanger: p.sjanger,
      ruter: normaliserRuter(p.ruter),
      innlevert: p.innlevert,
      updatedAt: p.updatedAt.toISOString(),
    })),
  });
}

/** DELETE: læreren sletter et tegneserie-oppdrag (og elevenes prosjekter med det). */
/** Ytre sikkerhetsnett - se samme mønster i ai-forslag/route.ts. */
export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const session = await getServerSession(authOptions);
    if (!session?.user) return NextResponse.json({ error: "Ikke innlogget" }, { status: 401 });
    const slettet = await prisma.tegneserieOppdrag.deleteMany({ where: { id, userId: session.user.id } });
    if (slettet.count === 0) return NextResponse.json({ error: "Fant ikke oppdraget" }, { status: 404 });
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Uventet feil i ruten DELETE /api/tegneserie/[id]:", error);
    return NextResponse.json({ error: "Noe gikk uventet galt. Prøv igjen." }, { status: 500 });
  }
}
