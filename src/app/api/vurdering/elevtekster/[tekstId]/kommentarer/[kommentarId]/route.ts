import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { elevTekstKommentarUpdateSchema } from "@/lib/validations";
import { getOwnedElevTekst } from "@/lib/vurdering/getOwnedElevTekst";

/** Ytre sikkerhetsnett - se samme mønster i ai-forslag/route.ts. */
export async function PATCH(
  request: Request,
  context: { params: Promise<{ tekstId: string; kommentarId: string }> }
) {
  try {
    return await handlePatch(request, context);
  } catch (error) {
    console.error("Uventet feil ved oppdatering av kommentar:", error);
    return NextResponse.json({ error: "Noe gikk uventet galt. Prøv igjen." }, { status: 500 });
  }
}

async function handlePatch(
  request: Request,
  { params }: { params: Promise<{ tekstId: string; kommentarId: string }> }
) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: "Ikke innlogget" }, { status: 401 });
  }

  const { tekstId, kommentarId } = await params;
  const tekst = await getOwnedElevTekst(tekstId, session.user.id);
  if (!tekst) {
    return NextResponse.json({ error: "Fant ikke elevteksten" }, { status: 404 });
  }
  if (!tekst.kommentarer.some((k) => k.id === kommentarId)) {
    return NextResponse.json({ error: "Fant ikke kommentaren" }, { status: 404 });
  }

  const body = await request.json().catch(() => null);
  const parsed = elevTekstKommentarUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Ugyldige opplysninger" },
      { status: 400 }
    );
  }

  const updated = await prisma.elevTekstKommentar.update({
    where: { id: kommentarId },
    data: {
      kommentar: parsed.data.kommentar,
      ...(parsed.data.farge !== undefined ? { farge: parsed.data.farge } : {}),
    },
  });

  return NextResponse.json({
    kommentar: {
      id: updated.id,
      startOffset: updated.startOffset,
      endOffset: updated.endOffset,
      kommentar: updated.kommentar,
      kilde: updated.kilde,
      farge: updated.farge,
      createdAt: updated.createdAt.toISOString(),
    },
  });
}

/** Ytre sikkerhetsnett - se samme mønster i ai-forslag/route.ts. */
export async function DELETE(
  request: Request,
  context: { params: Promise<{ tekstId: string; kommentarId: string }> }
) {
  try {
    return await handleDelete(request, context);
  } catch (error) {
    console.error("Uventet feil ved sletting av kommentar:", error);
    return NextResponse.json({ error: "Noe gikk uventet galt. Prøv igjen." }, { status: 500 });
  }
}

async function handleDelete(
  _request: Request,
  { params }: { params: Promise<{ tekstId: string; kommentarId: string }> }
) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: "Ikke innlogget" }, { status: 401 });
  }

  const { tekstId, kommentarId } = await params;
  const tekst = await getOwnedElevTekst(tekstId, session.user.id);
  if (!tekst) {
    return NextResponse.json({ error: "Fant ikke elevteksten" }, { status: 404 });
  }
  if (!tekst.kommentarer.some((k) => k.id === kommentarId)) {
    return NextResponse.json({ error: "Fant ikke kommentaren" }, { status: 404 });
  }

  await prisma.elevTekstKommentar.delete({ where: { id: kommentarId } });

  return NextResponse.json({ ok: true });
}
