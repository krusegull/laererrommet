import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { Packer } from "docx";
import { authOptions } from "@/lib/auth";
import { getOwnedElevTekst } from "@/lib/vurdering/getOwnedElevTekst";
import { buildElevtekstDocument } from "@/lib/vurdering/docxContent";

function sanitizeFilenamePart(value: string): string {
  return value.replace(/[\\/:*?"<>|]/g, "").trim() || "elevtekst";
}

export async function GET(_request: Request, { params }: { params: Promise<{ tekstId: string }> }) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: "Ikke innlogget" }, { status: 401 });
  }

  const { tekstId } = await params;
  const tekst = await getOwnedElevTekst(tekstId, session.user.id);
  if (!tekst) {
    return NextResponse.json({ error: "Fant ikke elevteksten" }, { status: 404 });
  }

  if (!tekst.karakter) {
    return NextResponse.json({ error: "Sett en karakter før du eksporterer" }, { status: 400 });
  }

  const authorName = session.user.name ?? "Lærer";
  const doc = buildElevtekstDocument({ tekst, authorName });
  const buffer = await Packer.toBuffer(doc);

  const filename = `${sanitizeFilenamePart(tekst.student.label)}-${sanitizeFilenamePart(tekst.tittel)}.docx`;

  return new NextResponse(new Uint8Array(buffer), {
    headers: {
      "Content-Type": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      "Content-Disposition": `attachment; filename="${encodeURIComponent(filename)}"`,
    },
  });
}
