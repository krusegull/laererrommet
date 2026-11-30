import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminApi } from "@/lib/requireAdmin";
import { ideaSchema } from "@/lib/validations";

/** Ytre sikkerhetsnett - se samme mønster i ai-forslag/route.ts. */
export async function GET() {
  try {
    return await handleGet();
  } catch (error) {
    console.error("Uventet feil i ruten GET /api/admin/ideer:", error);
    return NextResponse.json({ error: "Noe gikk uventet galt. Prøv igjen." }, { status: 500 });
  }
}

async function handleGet() {
  const session = await requireAdminApi();
  if (!session) {
    return NextResponse.json({ error: "Ingen tilgang" }, { status: 403 });
  }

  const ideas = await prisma.idea.findMany({ orderBy: { createdAt: "desc" } });
  return NextResponse.json({ ideas });
}

/** Ytre sikkerhetsnett - se samme mønster i ai-forslag/route.ts. */
export async function POST(request: Request) {
  try {
    return await handlePost(request);
  } catch (error) {
    console.error("Uventet feil i ruten POST /api/admin/ideer:", error);
    return NextResponse.json({ error: "Noe gikk uventet galt. Prøv igjen." }, { status: 500 });
  }
}

async function handlePost(request: Request) {
  const session = await requireAdminApi();
  if (!session) {
    return NextResponse.json({ error: "Ingen tilgang" }, { status: 403 });
  }

  const body = await request.json().catch(() => null);
  const parsed = ideaSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Ugyldige opplysninger" },
      { status: 400 }
    );
  }

  const idea = await prisma.idea.create({ data: parsed.data });
  return NextResponse.json({ idea });
}
