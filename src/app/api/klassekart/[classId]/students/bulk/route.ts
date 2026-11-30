import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { classStudentsBulkSchema } from "@/lib/validations";
import { getOwnedClass } from "@/lib/klassekart/getOwnedClass";

/** Ytre sikkerhetsnett - se samme mønster i ai-forslag/route.ts. */
export async function POST(request: Request, { params }: { params: Promise<{ classId: string }> }) {
  try {
    return await handlePost(request, { params });
  } catch (error) {
    console.error("Uventet feil i ruten POST /api/klassekart/[classId]/students/bulk:", error);
    return NextResponse.json({ error: "Noe gikk uventet galt. Prøv igjen." }, { status: 500 });
  }
}

async function handlePost(request: Request, { params }: { params: Promise<{ classId: string }> }) {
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
  const parsed = classStudentsBulkSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Ugyldige opplysninger" },
      { status: 400 }
    );
  }

  const students = await prisma.$transaction(
    parsed.data.students.map((s) =>
      prisma.classStudent.create({ data: { classProfileId: classId, name: s.name, gender: s.gender } })
    )
  );

  return NextResponse.json({
    students: students.map((s) => ({ id: s.id, name: s.name, gender: s.gender })),
  });
}
