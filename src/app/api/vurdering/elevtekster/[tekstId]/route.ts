import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { Prisma } from "@/generated/prisma/client";
import { elevTekstUpdateSchema } from "@/lib/validations";
import { getOwnedElevTekst } from "@/lib/vurdering/getOwnedElevTekst";
import { resolveKarakter } from "@/lib/vurdering/karakter";
import { computeGoalContext } from "@/lib/vurdering/distanceToGoal";
import type { SkalaEntry } from "@/lib/vurdering/types";

function serialize(tekst: Awaited<ReturnType<typeof getOwnedElevTekst>>, maalContext: ReturnType<typeof computeGoalContext>) {
  if (!tekst) return null;
  return {
    id: tekst.id,
    studentId: tekst.studentId,
    studentName: tekst.student.label,
    malId: tekst.malId,
    malName: tekst.mal.name,
    tittel: tekst.tittel,
    tekst: tekst.tekst,
    score: tekst.score,
    karakter: tekst.karakter,
    kriterieVurdering: tekst.kriterieVurdering,
    tilbakemelding: tekst.tilbakemelding,
    feedForward: tekst.feedForward,
    erTentamen: tekst.erTentamen,
    maalContext,
    kommentarer: tekst.kommentarer.map((k) => ({
      id: k.id,
      startOffset: k.startOffset,
      endOffset: k.endOffset,
      kommentar: k.kommentar,
      kilde: k.kilde,
      farge: k.farge,
      createdAt: k.createdAt.toISOString(),
    })),
    skala: tekst.mal.skala,
    dato: tekst.dato.toISOString(),
    updatedAt: tekst.updatedAt.toISOString(),
  };
}

async function getMaalContext(tekst: NonNullable<Awaited<ReturnType<typeof getOwnedElevTekst>>>) {
  const maal = await prisma.maal.findUnique({
    where: { studentId_malId: { studentId: tekst.studentId, malId: tekst.malId } },
  });
  return computeGoalContext(
    tekst.score,
    tekst.mal.skala as unknown as SkalaEntry[],
    maal?.elevMaal ?? null,
    maal?.laererMaal ?? null
  );
}

/**
 * Se samme begrunnelse i src/app/api/vurdering/elevtekster/route.ts -
 * Neon-kaldstart kan ellers utløse funksjonstidsavbrudd før vårt eget
 * try/catch fanger det.
 */
export const maxDuration = 30;

/** Ytre sikkerhetsnett - se samme mønster i ai-forslag/route.ts. */
export async function GET(request: Request, context: { params: Promise<{ tekstId: string }> }) {
  try {
    return await handleGet(request, context);
  } catch (error) {
    console.error("Uventet feil ved henting av elevtekst:", error);
    return NextResponse.json({ error: "Noe gikk uventet galt. Prøv igjen." }, { status: 500 });
  }
}

async function handleGet(_request: Request, { params }: { params: Promise<{ tekstId: string }> }) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: "Ikke innlogget" }, { status: 401 });
  }

  const { tekstId } = await params;
  const tekst = await getOwnedElevTekst(tekstId, session.user.id);
  if (!tekst) {
    return NextResponse.json({ error: "Fant ikke elevteksten" }, { status: 404 });
  }

  const maalContext = await getMaalContext(tekst);
  return NextResponse.json({ tekst: serialize(tekst, maalContext) });
}

/** Ytre sikkerhetsnett - se samme mønster i ai-forslag/route.ts. */
export async function PATCH(request: Request, context: { params: Promise<{ tekstId: string }> }) {
  try {
    return await handlePatch(request, context);
  } catch (error) {
    console.error("Uventet feil ved oppdatering av elevtekst:", error);
    return NextResponse.json({ error: "Noe gikk uventet galt. Prøv igjen." }, { status: 500 });
  }
}

async function handlePatch(request: Request, { params }: { params: Promise<{ tekstId: string }> }) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: "Ikke innlogget" }, { status: 401 });
  }

  const { tekstId } = await params;
  const tekst = await getOwnedElevTekst(tekstId, session.user.id);
  if (!tekst) {
    return NextResponse.json({ error: "Fant ikke elevteksten" }, { status: 404 });
  }

  const body = await request.json().catch(() => null);
  const parsed = elevTekstUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Ugyldige opplysninger" },
      { status: 400 }
    );
  }

  const nextScore = parsed.data.score !== undefined ? parsed.data.score : tekst.score;
  const karakter = resolveKarakter(nextScore, tekst.mal.skala as unknown as SkalaEntry[]);

  const updated = await prisma.elevTekst.update({
    where: { id: tekstId },
    data: {
      ...(parsed.data.tittel !== undefined ? { tittel: parsed.data.tittel } : {}),
      ...(parsed.data.tekst !== undefined ? { tekst: parsed.data.tekst } : {}),
      ...(parsed.data.dato !== undefined ? { dato: new Date(parsed.data.dato) } : {}),
      ...(parsed.data.score !== undefined ? { score: parsed.data.score, karakter } : {}),
      ...(parsed.data.tilbakemelding !== undefined ? { tilbakemelding: parsed.data.tilbakemelding } : {}),
      ...(parsed.data.feedForward !== undefined ? { feedForward: parsed.data.feedForward } : {}),
      ...(parsed.data.erTentamen !== undefined ? { erTentamen: parsed.data.erTentamen } : {}),
      ...(parsed.data.kriterieVurdering !== undefined
        ? {
            kriterieVurdering:
              parsed.data.kriterieVurdering === null
                ? Prisma.JsonNull
                : (parsed.data.kriterieVurdering as unknown as Prisma.InputJsonValue),
          }
        : {}),
    },
    include: {
      student: true,
      mal: { include: { kriterier: { orderBy: { order: "asc" } } } },
      kommentarer: { orderBy: { startOffset: "asc" } },
    },
  });

  const maalContext = await getMaalContext(updated);
  return NextResponse.json({ tekst: serialize(updated, maalContext) });
}

/** Ytre sikkerhetsnett - se samme mønster i ai-forslag/route.ts. */
export async function DELETE(request: Request, context: { params: Promise<{ tekstId: string }> }) {
  try {
    return await handleDelete(request, context);
  } catch (error) {
    console.error("Uventet feil ved sletting av elevtekst:", error);
    return NextResponse.json({ error: "Noe gikk uventet galt. Prøv igjen." }, { status: 500 });
  }
}

async function handleDelete(_request: Request, { params }: { params: Promise<{ tekstId: string }> }) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: "Ikke innlogget" }, { status: 401 });
  }

  const { tekstId } = await params;
  const tekst = await getOwnedElevTekst(tekstId, session.user.id);
  if (!tekst) {
    return NextResponse.json({ error: "Fant ikke elevteksten" }, { status: 404 });
  }

  await prisma.elevTekst.delete({ where: { id: tekstId } });

  return NextResponse.json({ ok: true });
}
