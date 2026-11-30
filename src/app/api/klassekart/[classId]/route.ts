import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { classProfileUpdateSchema } from "@/lib/validations";
import { getOwnedClass } from "@/lib/klassekart/getOwnedClass";
import { sortByName } from "@/lib/sortByName";

/** Ytre sikkerhetsnett - se samme mønster i ai-forslag/route.ts. */
export async function GET(_request: Request, { params }: { params: Promise<{ classId: string }> }) {
  try {
    return await handleGet(_request, { params });
  } catch (error) {
    console.error("Uventet feil i ruten GET /api/klassekart/[classId]:", error);
    return NextResponse.json({ error: "Noe gikk uventet galt. Prøv igjen." }, { status: 500 });
  }
}

async function handleGet(_request: Request, { params }: { params: Promise<{ classId: string }> }) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: "Ikke innlogget" }, { status: 401 });
  }

  const { classId } = await params;
  const classProfile = await getOwnedClass(classId, session.user.id);
  if (!classProfile) {
    return NextResponse.json({ error: "Fant ikke klassen" }, { status: 404 });
  }

  return NextResponse.json({
    class: {
      id: classProfile.id,
      name: classProfile.name,
      students: sortByName(classProfile.students, (s) => s.name).map((s) => ({ id: s.id, name: s.name, gender: s.gender })),
      charts: classProfile.seatingCharts.map((c) => ({
        id: c.id,
        label: c.label,
        week: c.week,
        year: c.year,
        updatedAt: c.updatedAt.toISOString(),
      })),
    },
  });
}

/** Ytre sikkerhetsnett - se samme mønster i ai-forslag/route.ts. */
export async function PATCH(request: Request, { params }: { params: Promise<{ classId: string }> }) {
  try {
    return await handlePatch(request, { params });
  } catch (error) {
    console.error("Uventet feil i ruten PATCH /api/klassekart/[classId]:", error);
    return NextResponse.json({ error: "Noe gikk uventet galt. Prøv igjen." }, { status: 500 });
  }
}

async function handlePatch(request: Request, { params }: { params: Promise<{ classId: string }> }) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: "Ikke innlogget" }, { status: 401 });
  }

  const { classId } = await params;
  const classProfile = await getOwnedClass(classId, session.user.id);
  if (!classProfile) {
    return NextResponse.json({ error: "Fant ikke klassen" }, { status: 404 });
  }

  const body = await request.json().catch(() => null);
  const parsed = classProfileUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Ugyldige opplysninger" },
      { status: 400 }
    );
  }

  const updated = await prisma.classProfile.update({
    where: { id: classId },
    data: { name: parsed.data.name },
  });

  return NextResponse.json({ class: { id: updated.id, name: updated.name } });
}

/** Ytre sikkerhetsnett - se samme mønster i ai-forslag/route.ts. */
export async function DELETE(_request: Request, { params }: { params: Promise<{ classId: string }> }) {
  try {
    return await handleDelete(_request, { params });
  } catch (error) {
    console.error("Uventet feil i ruten DELETE /api/klassekart/[classId]:", error);
    return NextResponse.json({ error: "Noe gikk uventet galt. Prøv igjen." }, { status: 500 });
  }
}

async function handleDelete(_request: Request, { params }: { params: Promise<{ classId: string }> }) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: "Ikke innlogget" }, { status: 401 });
  }

  const { classId } = await params;
  const classProfile = await getOwnedClass(classId, session.user.id);
  if (!classProfile) {
    return NextResponse.json({ error: "Fant ikke klassen" }, { status: 404 });
  }

  await prisma.classProfile.delete({ where: { id: classId } });

  return NextResponse.json({ ok: true });
}
