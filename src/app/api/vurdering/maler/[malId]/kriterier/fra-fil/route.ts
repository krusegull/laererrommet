import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { askClaude, AIUnavailableError } from "@/lib/anthropic";
import { getOwnedMal } from "@/lib/vurdering/getOwnedMal";
import {
  extractFileText,
  repairExtractedKriterier,
  UnsupportedFileError,
  EmptyExtractedTextError,
} from "@/lib/vurdering/extractFileText";
import {
  KRITERIER_FILE_MAX_SIZE,
  KRITERIER_FILE_ALLOWED_TYPES,
  KRITERIER_TEXT_MAX_LENGTH,
} from "@/lib/validations";

/** KI-tolkningen her kan ta mer enn standard tidsgrense for
 * funksjonskjøring (ofte 10s) - utvid eksplisitt. */
export const maxDuration = 60;

const MIN_PASTED_TEXT_LENGTH = 20;

const SYSTEM_PROMPT =
  "Du hjelper en lærer å trekke ut vurderingskriterier fra et dokument de har skrevet selv (f.eks. en " +
  "vurderingsrubrikk). Finn KUN selve kriteriene - IKKE karakterskalaen/poenggrensene hvis dokumentet også " +
  "har en slik tabell (den fylles inn separat av læreren). For hvert kriterium: et kort navn, en vekting i " +
  "prosent KUN hvis dokumentet oppgir dette eksplisitt (utelat feltet helt hvis ikke - ikke gjett et tall), " +
  "en kort beskrivelse av hva kriteriet vurderer, og eventuelt hva som kjennetegner en «ekstra bra» " +
  "besvarelse på dette kriteriet hvis dokumentet nevner noe slikt.\n\n" +
  "Svar KUN med gyldig JSON på nøyaktig denne formen, ingen forklaring og ingen markdown-blokk:\n" +
  '{"kriterier":[{"name":"...","weight":<tall 0-100, valgfritt>,"description":"...","ekstraBra":"..."}]}';

/** Ytre sikkerhetsnett - se samme mønster i ai-forslag/route.ts. */
export async function POST(request: Request, context: { params: Promise<{ malId: string }> }) {
  try {
    return await handlePost(request, context);
  } catch (error) {
    console.error("Uventet feil i kriterier/fra-fil-ruten:", error);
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
  const pastedText = formData?.get("text");

  let text: string;
  if (typeof pastedText === "string" && pastedText.trim().length > 0) {
    const trimmed = pastedText.trim();
    if (trimmed.length < MIN_PASTED_TEXT_LENGTH) {
      return NextResponse.json(
        { error: "Fant ikke nok tekst. Lim inn hele vurderingskriteriene." },
        { status: 400 }
      );
    }
    if (trimmed.length > KRITERIER_TEXT_MAX_LENGTH) {
      return NextResponse.json(
        { error: `Teksten er for lang (maks ${KRITERIER_TEXT_MAX_LENGTH.toLocaleString("nb-NO")} tegn).` },
        { status: 400 }
      );
    }
    text = trimmed;
  } else if (file instanceof File && file.size > 0) {
    if (file.size > KRITERIER_FILE_MAX_SIZE) {
      return NextResponse.json({ error: "Filen er for stor (maks 5 MB)" }, { status: 400 });
    }
    if (!(KRITERIER_FILE_ALLOWED_TYPES as readonly string[]).includes(file.type)) {
      return NextResponse.json({ error: "Filtypen støttes ikke. Bruk .docx, .pdf eller .txt." }, { status: 400 });
    }
    try {
      text = await extractFileText(file);
    } catch (error) {
      if (error instanceof UnsupportedFileError || error instanceof EmptyExtractedTextError) {
        return NextResponse.json({ error: error.message }, { status: 400 });
      }
      console.error("Tekstuttrekk fra opplastet fil feilet:", error);
      return NextResponse.json({ error: "Klarte ikke å lese filen." }, { status: 400 });
    }
  } else {
    return NextResponse.json({ error: "Ingen fil eller tekst ble sendt" }, { status: 400 });
  }

  let raw: string;
  try {
    raw = await askClaude({
      system: SYSTEM_PROMPT,
      messages: [{ role: "user", content: text }],
      maxTokens: 2048,
    });
  } catch (error) {
    if (error instanceof AIUnavailableError) {
      return NextResponse.json({ error: error.message }, { status: 503 });
    }
    console.error("Kriterie-uttrekk fra fil feilet:", error);
    return NextResponse.json({ error: "Klarte ikke å tolke dokumentet akkurat nå. Prøv igjen." }, { status: 502 });
  }

  const match = raw.match(/\{[\s\S]*\}/);
  if (!match) {
    return NextResponse.json({ error: "Klarte ikke å tolke kriteriene fra filen." }, { status: 502 });
  }

  let parsed: { kriterier?: unknown };
  try {
    parsed = JSON.parse(match[0]);
  } catch {
    return NextResponse.json({ error: "Klarte ikke å tolke kriteriene fra filen." }, { status: 502 });
  }

  const kriterier = repairExtractedKriterier(parsed.kriterier);
  if (kriterier.length === 0) {
    return NextResponse.json(
      { error: "Fant ingen kriterier i dokumentet. Prøv et annet dokument, eller legg dem til manuelt." },
      { status: 502 }
    );
  }

  return NextResponse.json({ kriterier });
}
