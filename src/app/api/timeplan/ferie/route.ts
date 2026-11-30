import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { schoolBreakSchema } from "@/lib/validations";

/** Ytre sikkerhetsnett - se samme mønster i ai-forslag/route.ts. */
export async function GET() {
  try {
    return await handleGet();
  } catch (error) {
    console.error("Uventet feil i ruten GET /api/timeplan/ferie:", error);
    return NextResponse.json({ error: "Noe gikk uventet galt. Prøv igjen." }, { status: 500 });
  }
}

async function handleGet() {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: "Ikke innlogget" }, { status: 401 });
  }

  const breaks = await prisma.schoolBreak.findMany({
    where: { userId: session.user.id },
    orderBy: { startDate: "asc" },
  });

  return NextResponse.json({
    breaks: breaks.map((b) => ({
      id: b.id,
      name: b.name,
      startDate: b.startDate.toISOString(),
      endDate: b.endDate.toISOString(),
    })),
  });
}

/** Ytre sikkerhetsnett - se samme mønster i ai-forslag/route.ts. */
export async function POST(request: Request) {
  try {
    return await handlePost(request);
  } catch (error) {
    console.error("Uventet feil i ruten POST /api/timeplan/ferie:", error);
    return NextResponse.json({ error: "Noe gikk uventet galt. Prøv igjen." }, { status: 500 });
  }
}

async function handlePost(request: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: "Ikke innlogget" }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  const parsed = schoolBreakSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Ugyldige opplysninger" },
      { status: 400 }
    );
  }

  const schoolBreak = await prisma.schoolBreak.create({
    data: { ...parsed.data, userId: session.user.id },
  });

  return NextResponse.json({
    schoolBreak: {
      id: schoolBreak.id,
      name: schoolBreak.name,
      startDate: schoolBreak.startDate.toISOString(),
      endDate: schoolBreak.endDate.toISOString(),
    },
  });
}
