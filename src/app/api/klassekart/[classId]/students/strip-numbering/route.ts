import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getOwnedClass } from "@/lib/klassekart/getOwnedClass";
import { hasLeadingNumber, stripLeadingNumber } from "@/lib/klassekart/stripNumbering";
import { sortByName } from "@/lib/sortByName";

/**
 * Fjerner ledende listenummerering («15. Usman» -> «Usman») fra alle elever
 * i klassen som har det - ment for å rydde opp i navn som kom inn slik via
 * bilde-import av et klasseromskart (se import-image/route.ts) før den
 * nummereringen ble filtrert bort der.
 */
/** Ytre sikkerhetsnett - se samme mønster i ai-forslag/route.ts. */
export async function POST(_request: Request, { params }: { params: Promise<{ classId: string }> }) {
  try {
    return await handlePost(_request, { params });
  } catch (error) {
    console.error("Uventet feil i ruten POST /api/klassekart/[classId]/students/strip-numbering:", error);
    return NextResponse.json({ error: "Noe gikk uventet galt. Prøv igjen." }, { status: 500 });
  }
}

async function handlePost(_request: Request, { params }: { params: Promise<{ classId: string }> }) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: "Ikke innlogget" }, { status: 401 });
  }

  const { classId } = await params;
  const classProfile = await getOwnedClass(classId, session.user.id);
  if (!classProfile) {
    return NextResponse.json({ error: "Fant ikke klassen" }, { status: 404 });
  }

  const toFix = classProfile.students.filter((s) => hasLeadingNumber(s.name));

  if (toFix.length > 0) {
    await prisma.$transaction(
      toFix.map((s) =>
        prisma.classStudent.update({ where: { id: s.id }, data: { name: stripLeadingNumber(s.name) } })
      )
    );
  }

  const students = await prisma.classStudent.findMany({ where: { classProfileId: classId } });

  return NextResponse.json({
    fixedCount: toFix.length,
    students: sortByName(students, (s) => s.name).map((s) => ({ id: s.id, name: s.name, gender: s.gender })),
  });
}
