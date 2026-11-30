import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { Prisma } from "@/generated/prisma/client";
import { podLayoutUpdateSchema } from "@/lib/validations";
import { getOwnedChart } from "@/lib/klassekart/getOwnedChart";
import { generateSeating } from "@/lib/klassekart/seating";
import type { LockEntry } from "@/lib/klassekart/types";

/** Ytre sikkerhetsnett - se samme mønster i ai-forslag/route.ts. */
export async function PUT(
  request: Request,
  { params }: { params: Promise<{ classId: string; chartId: string }> }
) {
  try {
    return await handlePut(request, { params });
  } catch (error) {
    console.error("Uventet feil i ruten PUT /api/klassekart/[classId]/charts/[chartId]/pods:", error);
    return NextResponse.json({ error: "Noe gikk uventet galt. Prøv igjen." }, { status: 500 });
  }
}

async function handlePut(
  request: Request,
  { params }: { params: Promise<{ classId: string; chartId: string }> }
) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: "Ikke innlogget" }, { status: 401 });
  }

  const { classId, chartId } = await params;
  const chart = await getOwnedChart(classId, chartId, session.user.id);
  if (!chart) {
    return NextResponse.json({ error: "Fant ikke klassekartet" }, { status: 404 });
  }

  const body = await request.json().catch(() => null);
  const parsed = podLayoutUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Ugyldige opplysninger" },
      { status: 400 }
    );
  }

  if (parsed.data.regenerate === false) {
    await prisma.seatingChart.update({
      where: { id: chartId },
      data: { podLayout: parsed.data.podLayout },
    });
    return NextResponse.json({
      podLayout: parsed.data.podLayout,
      pods: chart.pods,
      locks: chart.locks,
    });
  }

  // Antall/størrelse på pultgrupper er endret - genererer kartet på nytt for
  // det nye oppsettet, akkurat som når læreren klikker "Generer nytt kart".
  const students = chart.classProfile.students.map((s) => ({ id: s.id, name: s.name, gender: s.gender as "gutt" | "jente" | "ukjent" }));
  const existingLocks = (chart.locks as unknown as LockEntry[] | null) ?? [];
  const { pods, locks } = generateSeating(students, parsed.data.podLayout, existingLocks);

  await prisma.seatingChart.update({
    where: { id: chartId },
    data: { podLayout: parsed.data.podLayout, pods, locks: locks as unknown as Prisma.InputJsonValue },
  });

  return NextResponse.json({ podLayout: parsed.data.podLayout, pods, locks });
}
