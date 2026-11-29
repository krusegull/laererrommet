import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { malUpdateSchema } from "@/lib/validations";
import { getOwnedMal } from "@/lib/vurdering/getOwnedMal";

/** Ytre sikkerhetsnett - se samme mønster i ai-forslag/route.ts. */
export async function GET(request: Request, context: { params: Promise<{ malId: string }> }) {
  try {
    return await handleGet(request, context);
  } catch (error) {
    console.error("Uventet feil ved henting av mal:", error);
    return NextResponse.json({ error: "Noe gikk uventet galt. Prøv igjen." }, { status: 500 });
  }
}

async function handleGet(_request: Request, { params }: { params: Promise<{ malId: string }> }) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: "Ikke innlogget" }, { status: 401 });
  }

  const { malId } = await params;
  const mal = await getOwnedMal(malId, session.user.id);
  if (!mal) {
    return NextResponse.json({ error: "Fant ikke vurderingsmalen" }, { status: 404 });
  }

  return NextResponse.json({
    mal: {
      id: mal.id,
      name: mal.name,
      description: mal.description,
      oppgavetekst: mal.oppgavetekst,
      skala: mal.skala,
      kriterier: mal.kriterier.map((k) => ({
        id: k.id,
        name: k.name,
        description: k.description,
        weight: k.weight,
        ekstraBra: k.ekstraBra,
        kompetansemaal: k.kompetansemaal,
      })),
      updatedAt: mal.updatedAt.toISOString(),
    },
  });
}

/** Ytre sikkerhetsnett - se samme mønster i ai-forslag/route.ts. */
export async function PATCH(request: Request, context: { params: Promise<{ malId: string }> }) {
  try {
    return await handlePatch(request, context);
  } catch (error) {
    console.error("Uventet feil ved oppdatering av mal:", error);
    return NextResponse.json({ error: "Noe gikk uventet galt. Prøv igjen." }, { status: 500 });
  }
}

async function handlePatch(request: Request, { params }: { params: Promise<{ malId: string }> }) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: "Ikke innlogget" }, { status: 401 });
  }

  const { malId } = await params;
  const mal = await getOwnedMal(malId, session.user.id);
  if (!mal) {
    return NextResponse.json({ error: "Fant ikke vurderingsmalen" }, { status: 404 });
  }

  const body = await request.json().catch(() => null);
  const parsed = malUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Ugyldige opplysninger" },
      { status: 400 }
    );
  }

  const updated = await prisma.vurderingsMal.update({
    where: { id: malId },
    data: parsed.data,
  });

  return NextResponse.json({
    mal: { id: updated.id, name: updated.name, description: updated.description, oppgavetekst: updated.oppgavetekst },
  });
}

/** Ytre sikkerhetsnett - se samme mønster i ai-forslag/route.ts. */
export async function DELETE(request: Request, context: { params: Promise<{ malId: string }> }) {
  try {
    return await handleDelete(request, context);
  } catch (error) {
    console.error("Uventet feil ved sletting av mal:", error);
    return NextResponse.json({ error: "Noe gikk uventet galt. Prøv igjen." }, { status: 500 });
  }
}

async function handleDelete(_request: Request, { params }: { params: Promise<{ malId: string }> }) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: "Ikke innlogget" }, { status: 401 });
  }

  const { malId } = await params;
  const mal = await getOwnedMal(malId, session.user.id);
  if (!mal) {
    return NextResponse.json({ error: "Fant ikke vurderingsmalen" }, { status: 404 });
  }

  const elevTekstCount = await prisma.elevTekst.count({ where: { malId } });
  if (elevTekstCount > 0) {
    return NextResponse.json(
      { error: `Kan ikke slette malen - den er i bruk av ${elevTekstCount} elevtekst(er).` },
      { status: 400 }
    );
  }

  await prisma.vurderingsMal.delete({ where: { id: malId } });

  return NextResponse.json({ ok: true });
}
