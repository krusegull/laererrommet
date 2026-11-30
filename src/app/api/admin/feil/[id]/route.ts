import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminApi } from "@/lib/requireAdmin";

/** Ytre sikkerhetsnett - se samme mønster i ai-forslag/route.ts. */
export async function PATCH(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    return await handlePatch(_request, { params });
  } catch (error) {
    console.error("Uventet feil i ruten PATCH /api/admin/feil/[id]:", error);
    return NextResponse.json({ error: "Noe gikk uventet galt. Prøv igjen." }, { status: 500 });
  }
}

async function handlePatch(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await requireAdminApi();
  if (!session) {
    return NextResponse.json({ error: "Ingen tilgang" }, { status: 403 });
  }

  const { id } = await params;
  const report = await prisma.errorReport.findUnique({ where: { id } });
  if (!report) {
    return NextResponse.json({ error: "Fant ikke rapporten" }, { status: 404 });
  }

  const updated = await prisma.errorReport.update({
    where: { id },
    data: { status: "løst" },
  });

  return NextResponse.json({ report: updated });
}
