import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { askClaude, askClaudeWithImages, AIUnavailableError } from "@/lib/anthropic";
import {
  extractFileText,
  UnsupportedFileError,
  EmptyExtractedTextError,
} from "@/lib/vurdering/extractFileText";
import { buildSettSystemPrompt, clampAntallKategorier, repairGeneratedSett } from "@/lib/portal/generateSett";
import {
  PORTAL_GENERATE_DOC_TYPES,
  PORTAL_GENERATE_IMAGE_TYPES,
  PORTAL_GENERATE_FILE_MAX_SIZE,
  PORTAL_GENERATE_MAX_IMAGES,
  PORTAL_GENERATE_TEXT_MAX_LENGTH,
} from "@/lib/validations";

/** KI-genereringen her kan ta mer enn standard tidsgrense for funksjonskjøring - utvid eksplisitt. */
export const maxDuration = 60;

const MIN_PASTED_TEXT_LENGTH = 20;

/** Ytre sikkerhetsnett - se samme mønster i vurdering/.../fra-fil/route.ts. */
export async function POST(request: Request) {
  try {
    return await handlePost(request);
  } catch (error) {
    console.error("Uventet feil i portal/generer-ruten:", error);
    return NextResponse.json({ error: "Noe gikk uventet galt. Prøv igjen." }, { status: 500 });
  }
}

async function handlePost(request: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: "Ikke innlogget" }, { status: 401 });
  }

  const formData = await request.formData().catch(() => null);
  if (!formData) {
    return NextResponse.json({ error: "Ugyldig forespørsel" }, { status: 400 });
  }

  const rightsConfirmed = formData.get("rightsConfirmed");
  if (rightsConfirmed !== "true") {
    return NextResponse.json(
      { error: "Du må bekrefte at du har rett til å bruke dette innholdet" },
      { status: 400 }
    );
  }

  const fag = formData.get("fag");
  if (typeof fag !== "string" || !fag.trim()) {
    return NextResponse.json({ error: "Velg et fag" }, { status: 400 });
  }

  const antallKategorier = clampAntallKategorier(Number(formData.get("antallKategorier")));
  const pastedText = formData.get("text");
  const file = formData.get("file");
  const images = formData.getAll("images");

  let raw: string;
  const systemPrompt = buildSettSystemPrompt(fag.trim().slice(0, 60), antallKategorier);

  const imageFiles = images.filter((i): i is File => i instanceof File && i.size > 0);

  try {
    if (imageFiles.length > 0) {
      if (imageFiles.length > PORTAL_GENERATE_MAX_IMAGES) {
        return NextResponse.json(
          { error: `Maks ${PORTAL_GENERATE_MAX_IMAGES} bilder om gangen.` },
          { status: 400 }
        );
      }
      for (const img of imageFiles) {
        if (img.size > PORTAL_GENERATE_FILE_MAX_SIZE) {
          return NextResponse.json({ error: "Et av bildene er for stort (maks 8 MB per bilde)" }, { status: 400 });
        }
        if (!(PORTAL_GENERATE_IMAGE_TYPES as readonly string[]).includes(img.type)) {
          return NextResponse.json({ error: "Bildetypen støttes ikke. Bruk .jpg, .png eller .webp." }, { status: 400 });
        }
      }
      const encoded = await Promise.all(
        imageFiles.map(async (img) => ({
          base64: Buffer.from(await img.arrayBuffer()).toString("base64"),
          mediaType: img.type as "image/jpeg" | "image/png" | "image/webp",
        }))
      );
      const kontekst = typeof pastedText === "string" && pastedText.trim() ? pastedText.trim().slice(0, 2000) : "";
      raw = await askClaudeWithImages({
        system: systemPrompt,
        prompt: kontekst
          ? `Les innholdet i bildene (${kontekst}) og lag spørsmålssettet som beskrevet.`
          : "Les innholdet i bildene og lag spørsmålssettet som beskrevet.",
        images: encoded,
        maxTokens: 8192,
      });
    } else if (file instanceof File && file.size > 0) {
      if (file.size > PORTAL_GENERATE_FILE_MAX_SIZE) {
        return NextResponse.json({ error: "Filen er for stor (maks 8 MB)" }, { status: 400 });
      }
      if (!(PORTAL_GENERATE_DOC_TYPES as readonly string[]).includes(file.type)) {
        return NextResponse.json({ error: "Filtypen støttes ikke. Bruk .docx, .pdf eller .txt." }, { status: 400 });
      }
      let text: string;
      try {
        text = await extractFileText(file);
      } catch (error) {
        if (error instanceof UnsupportedFileError || error instanceof EmptyExtractedTextError) {
          return NextResponse.json({ error: error.message }, { status: 400 });
        }
        throw error;
      }
      raw = await askClaude({ system: systemPrompt, messages: [{ role: "user", content: text }], maxTokens: 8192 });
    } else if (typeof pastedText === "string" && pastedText.trim().length > 0) {
      const trimmed = pastedText.trim();
      if (trimmed.length < MIN_PASTED_TEXT_LENGTH) {
        return NextResponse.json({ error: "Fant ikke nok tekst. Lim inn mer av innholdet." }, { status: 400 });
      }
      if (trimmed.length > PORTAL_GENERATE_TEXT_MAX_LENGTH) {
        return NextResponse.json(
          { error: `Teksten er for lang (maks ${PORTAL_GENERATE_TEXT_MAX_LENGTH.toLocaleString("nb-NO")} tegn).` },
          { status: 400 }
        );
      }
      raw = await askClaude({ system: systemPrompt, messages: [{ role: "user", content: trimmed }], maxTokens: 8192 });
    } else {
      return NextResponse.json({ error: "Last opp en fil, bilder, eller lim inn tekst." }, { status: 400 });
    }
  } catch (error) {
    if (error instanceof AIUnavailableError) {
      return NextResponse.json({ error: error.message }, { status: 503 });
    }
    console.error("Generering av spørsmålssett feilet:", error);
    return NextResponse.json({ error: "Klarte ikke å generere settet akkurat nå. Prøv igjen." }, { status: 502 });
  }

  const match = raw.match(/\{[\s\S]*\}/);
  if (!match) {
    return NextResponse.json({ error: "Klarte ikke å tolke innholdet. Prøv igjen, eller last opp noe annet." }, { status: 502 });
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(match[0]);
  } catch {
    return NextResponse.json({ error: "Klarte ikke å tolke innholdet. Prøv igjen, eller last opp noe annet." }, { status: 502 });
  }

  const sett = repairGeneratedSett(parsed);
  if (!sett) {
    return NextResponse.json(
      { error: "Fant ikke nok stoff i innholdet til å lage spørsmål. Prøv et annet dokument eller tydeligere bilder." },
      { status: 502 }
    );
  }

  return NextResponse.json({ sett });
}
