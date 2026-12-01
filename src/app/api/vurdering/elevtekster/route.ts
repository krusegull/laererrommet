import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { elevTekstCreateSchema } from "@/lib/validations";
import { resolveStudentLink } from "@/lib/vurdering/resolveStudentLink";
import { resolveKarakter } from "@/lib/vurdering/karakter";
import { computeGoalContext } from "@/lib/vurdering/distanceToGoal";
import type { SkalaEntry } from "@/lib/vurdering/types";

/**
 * Databasen (Neon) kan ha en kald oppstart når den har vært inaktiv - standard
 * funksjonstidsavbrudd (10s) kan da slå til FØR vårt eget try/catch rekker å
 * fange noe, og Vercel returnerer da sin egen feilside (ikke gyldig JSON) -
 * dette er trolig årsaken til "Unexpected token 'A' ... is not valid JSON" ved
 * opprettelse av elevtekst. Se samme resonnement i prisma.config.ts sin
 * kommentar om Neon-kaldstart ved migrering.
 */
export const maxDuration = 30;

/** Ytre sikkerhetsnett - se samme mønster i ai-forslag/route.ts. */
export async function GET(request: Request) {
  try {
    return await handleGet(request);
  } catch (error) {
    console.error("Uventet feil ved henting av elevtekster:", error);
    return NextResponse.json({ error: "Noe gikk uventet galt. Prøv igjen." }, { status: 500 });
  }
}

async function handleGet(request: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: "Ikke innlogget" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const studentId = searchParams.get("studentId");
  const malId = searchParams.get("malId");

  const tekster = await prisma.elevTekst.findMany({
    where: {
      userId: session.user.id,
      ...(studentId ? { studentId } : {}),
      ...(malId ? { malId } : {}),
    },
    include: { student: true, mal: { select: { id: true, name: true } } },
    orderBy: { dato: "desc" },
  });

  return NextResponse.json({
    tekster: tekster.map((t) => ({
      id: t.id,
      studentId: t.studentId,
      studentName: t.student.label,
      malId: t.malId,
      malName: t.mal.name,
      tittel: t.tittel,
      score: t.score,
      karakter: t.karakter,
      dato: t.dato.toISOString(),
      updatedAt: t.updatedAt.toISOString(),
    })),
  });
}

/** Ytre sikkerhetsnett - se samme mønster i ai-forslag/route.ts. */
export async function POST(request: Request) {
  try {
    return await handlePost(request);
  } catch (error) {
    console.error("Uventet feil ved opprettelse av elevtekst:", error);
    return NextResponse.json({ error: "Noe gikk uventet galt. Prøv igjen." }, { status: 500 });
  }
}

async function handlePost(request: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: "Ikke innlogget" }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  const parsed = elevTekstCreateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Ugyldige opplysninger" },
      { status: 400 }
    );
  }

  const classStudent = await prisma.classStudent.findUnique({
    where: { id: parsed.data.classStudentId },
    include: { classProfile: true },
  });
  if (
    !classStudent ||
    classStudent.classProfileId !== parsed.data.classId ||
    classStudent.classProfile.userId !== session.user.id
  ) {
    return NextResponse.json({ error: "Fant ikke eleven i klassen" }, { status: 404 });
  }

  const mal = await prisma.vurderingsMal.findUnique({ where: { id: parsed.data.malId } });
  if (!mal || mal.userId !== session.user.id) {
    return NextResponse.json({ error: "Fant ikke vurderingsmalen" }, { status: 404 });
  }

  const studentId = await resolveStudentLink(classStudent, session.user.id);

  const parsedDato = parsed.data.dato ? new Date(parsed.data.dato) : new Date();
  const dato = Number.isNaN(parsedDato.getTime()) ? new Date() : parsedDato;
  const score = parsed.data.score ?? null;
  const karakter = resolveKarakter(score, mal.skala as unknown as SkalaEntry[]);

  const tekst = await prisma.elevTekst.create({
    data: {
      userId: session.user.id,
      studentId,
      classStudentId: classStudent.id,
      malId: mal.id,
      tittel: parsed.data.tittel,
      tekst: parsed.data.tekst,
      score,
      karakter,
      tilbakemelding: parsed.data.tilbakemelding,
      erTentamen: parsed.data.erTentamen ?? false,
      dato,
    },
    include: { student: true, mal: { select: { id: true, name: true, skala: true } } },
  });

  const maalRow = await prisma.maal.findUnique({ where: { studentId_malId: { studentId, malId: mal.id } } });
  const maalContext = computeGoalContext(
    tekst.score,
    tekst.mal.skala as unknown as SkalaEntry[],
    maalRow?.elevMaal ?? null,
    maalRow?.laererMaal ?? null
  );

  return NextResponse.json({
    tekst: {
      id: tekst.id,
      studentId: tekst.studentId,
      studentName: tekst.student.label,
      malId: tekst.malId,
      malName: tekst.mal.name,
      tittel: tekst.tittel,
      tekst: tekst.tekst,
      score: tekst.score,
      karakter: tekst.karakter,
      tilbakemelding: tekst.tilbakemelding,
      feedForward: tekst.feedForward,
      erTentamen: tekst.erTentamen,
      maalContext,
      kriterieVurdering: tekst.kriterieVurdering,
      kommentarer: [] as const,
      skala: tekst.mal.skala,
      dato: tekst.dato.toISOString(),
      updatedAt: tekst.updatedAt.toISOString(),
    },
  });
}
