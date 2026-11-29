import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { maalUpsertSchema } from "@/lib/validations";

/** Ytre sikkerhetsnett - se samme mønster i ai-forslag/route.ts. */
export async function GET(request: Request) {
  try {
    return await handleGet(request);
  } catch (error) {
    console.error("Uventet feil ved henting av mål:", error);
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
  if (!studentId || !malId) {
    return NextResponse.json({ error: "Mangler studentId eller malId" }, { status: 400 });
  }

  const maal = await prisma.maal.findUnique({ where: { studentId_malId: { studentId, malId } } });
  if (maal && maal.userId !== session.user.id) {
    return NextResponse.json({ error: "Fant ikke eleven" }, { status: 404 });
  }

  return NextResponse.json({
    maal: maal
      ? {
          elevMaal: maal.elevMaal,
          laererMaal: maal.laererMaal,
          notat: maal.notat,
          fokusInstruks: maal.fokusInstruks,
        }
      : null,
  });
}

/** Ytre sikkerhetsnett - se samme mønster i ai-forslag/route.ts. */
export async function POST(request: Request) {
  try {
    return await handlePost(request);
  } catch (error) {
    console.error("Uventet feil ved lagring av mål:", error);
    return NextResponse.json({ error: "Noe gikk uventet galt. Prøv igjen." }, { status: 500 });
  }
}

async function handlePost(request: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: "Ikke innlogget" }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  const parsed = maalUpsertSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Ugyldige opplysninger" },
      { status: 400 }
    );
  }

  const [student, mal] = await Promise.all([
    prisma.student.findUnique({ where: { id: parsed.data.studentId } }),
    prisma.vurderingsMal.findUnique({ where: { id: parsed.data.malId } }),
  ]);
  if (!student || student.userId !== session.user.id) {
    return NextResponse.json({ error: "Fant ikke eleven" }, { status: 404 });
  }
  if (!mal || mal.userId !== session.user.id) {
    return NextResponse.json({ error: "Fant ikke vurderingsmalen" }, { status: 404 });
  }

  const maal = await prisma.maal.upsert({
    where: { studentId_malId: { studentId: parsed.data.studentId, malId: parsed.data.malId } },
    create: {
      userId: session.user.id,
      studentId: parsed.data.studentId,
      malId: parsed.data.malId,
      elevMaal: parsed.data.elevMaal,
      laererMaal: parsed.data.laererMaal,
      notat: parsed.data.notat,
      fokusInstruks: parsed.data.fokusInstruks,
    },
    update: {
      elevMaal: parsed.data.elevMaal,
      laererMaal: parsed.data.laererMaal,
      notat: parsed.data.notat,
      fokusInstruks: parsed.data.fokusInstruks,
    },
  });

  return NextResponse.json({
    maal: {
      elevMaal: maal.elevMaal,
      laererMaal: maal.laererMaal,
      notat: maal.notat,
      fokusInstruks: maal.fokusInstruks,
    },
  });
}
