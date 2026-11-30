import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

/** Ytre sikkerhetsnett - se samme mønster i ai-forslag/route.ts. */
export async function GET(request: Request) {
  try {
    return await handleGet(request);
  } catch (error) {
    console.error("Uventet feil i ruten GET /api/brukere:", error);
    return NextResponse.json({ error: "Noe gikk uventet galt. Prøv igjen." }, { status: 500 });
  }
}

async function handleGet(request: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: "Ikke innlogget" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const q = searchParams.get("q")?.trim();
  if (!q || q.length < 2) {
    return NextResponse.json({ users: [] });
  }

  const users = await prisma.user.findMany({
    where: {
      id: { not: session.user.id },
      name: { contains: q, mode: "insensitive" },
    },
    select: { id: true, name: true, school: true, subject: true },
    take: 10,
  });

  return NextResponse.json({ users });
}
