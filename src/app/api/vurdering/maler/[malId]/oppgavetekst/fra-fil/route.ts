import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { getOwnedMal } from "@/lib/vurdering/getOwnedMal";
import { extractFileText, UnsupportedFileError, EmptyExtractedTextError } from "@/lib/vurdering/extractFileText";
import { KRITERIER_FILE_MAX_SIZE, KRITERIER_FILE_ALLOWED_TYPES } from "@/lib/validations";

/**
 * Trekker ut ren tekst fra en opplastet oppgavetekst-fil - ingen KI-kall,
 * i motsetning til kriterier/fra-fil, siden oppgaveteksten bare skal
 * lagres ordrett (ikke tolkes/struktureres). Læreren ser gjennom og
 * redigerer teksten før den lagres via PATCH på selve malen.
 */
/** Ytre sikkerhetsnett - se samme mønster i ai-forslag/route.ts. */
export async function POST(request: Request, context: { params: Promise<{ malId: string }> }) {
  try {
    return await handlePost(request, context);
  } catch (error) {
    console.error("Uventet feil ved opplasting av oppgavetekst:", error);
    return NextResponse.json({ error: "Noe gikk uventet galt. Prøv igjen." }, { status: 500 });
  }
}

async function handlePost(request: Request, { params }: { params: Promise<{ malId: string }> }) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: "Ikke innlogget" }, { status: 401 });
  }

  const { malId } = await params;
  const mal = await getOwnedMal(malId, session.user.id);
  if (!mal) {
    return NextResponse.json({ error: "Fant ikke vurderingsmalen" }, { status: 404 });
  }

  const formData = await request.formData().catch(() => null);
  const file = formData?.get("file");
  if (!(file instanceof File) || file.size === 0) {
    return NextResponse.json({ error: "Ingen fil ble sendt" }, { status: 400 });
  }
  if (file.size > KRITERIER_FILE_MAX_SIZE) {
    return NextResponse.json({ error: "Filen er for stor (maks 5 MB)" }, { status: 400 });
  }
  if (!(KRITERIER_FILE_ALLOWED_TYPES as readonly string[]).includes(file.type)) {
    return NextResponse.json({ error: "Filtypen støttes ikke. Bruk .docx, .pdf eller .txt." }, { status: 400 });
  }

  try {
    const tekst = await extractFileText(file);
    return NextResponse.json({ tekst });
  } catch (error) {
    if (error instanceof UnsupportedFileError || error instanceof EmptyExtractedTextError) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }
    console.error("Tekstuttrekk fra opplastet oppgavetekst-fil feilet:", error);
    return NextResponse.json({ error: "Klarte ikke å lese filen." }, { status: 400 });
  }
}
