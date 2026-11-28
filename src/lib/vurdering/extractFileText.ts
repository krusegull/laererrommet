export class UnsupportedFileError extends Error {}
export class EmptyExtractedTextError extends Error {}

const MIN_EXTRACTED_TEXT_LENGTH = 20;

/**
 * Trekker ut ren tekst fra en opplastet .docx/.pdf/.txt-fil, til bruk som
 * KI-inndata (ingen av filene lagres - ren transient tekstekstraksjon).
 */
export async function extractFileText(file: File): Promise<string> {
  const buffer = Buffer.from(await file.arrayBuffer());
  let text: string;

  if (file.type === "application/vnd.openxmlformats-officedocument.wordprocessingml.document") {
    const mammoth = await import("mammoth");
    text = (await mammoth.extractRawText({ buffer })).value;
  } else if (file.type === "application/pdf") {
    const pdfParse = (await import("pdf-parse")).default;
    text = (await pdfParse(buffer)).text;
  } else if (file.type === "text/plain") {
    text = await file.text();
  } else {
    throw new UnsupportedFileError("Filtypen støttes ikke. Last opp en .docx-, .pdf- eller .txt-fil.");
  }

  const trimmed = text.trim();
  if (trimmed.length < MIN_EXTRACTED_TEXT_LENGTH) {
    throw new EmptyExtractedTextError(
      "Fant ikke nok tekst i filen. Hvis dette er en skannet PDF uten tekstlag, må kriteriene tastes inn manuelt."
    );
  }
  return trimmed;
}

export interface ExtractedKriterium {
  name: string;
  description?: string;
  weight: number;
  ekstraBra?: string;
}

/**
 * Validerer/reparerer KI-ens rå JSON-output til en liste gyldige kriterier,
 * og normaliserer vektingen til å alltid summere til eksakt 100 - uansett om
 * dokumentet oppga eksplisitt prosent/poeng (proporsjonal skalering) eller
 * ingen vekting i det hele tatt (lik fordeling). Kaster aldri - ugyldige
 * rader filtreres bort, og en tom liste returneres som et tomt array.
 */
export function repairExtractedKriterier(raw: unknown): ExtractedKriterium[] {
  const list = Array.isArray(raw) ? raw.slice(0, 30) : [];
  const repaired = list
    .filter((k): k is Record<string, unknown> => typeof k === "object" && k !== null)
    .map((k) => ({
      name: typeof k.name === "string" ? k.name.trim().slice(0, 100) : "",
      description: typeof k.description === "string" ? k.description.trim().slice(0, 500) : undefined,
      ekstraBra: typeof k.ekstraBra === "string" ? k.ekstraBra.trim().slice(0, 500) : undefined,
      rawWeight: typeof k.weight === "number" && Number.isFinite(k.weight) ? Math.max(0, k.weight) : null,
    }))
    .filter((k) => k.name.length > 0);

  if (repaired.length === 0) return [];

  const anyWeights = repaired.some((k) => k.rawWeight !== null && k.rawWeight > 0);
  const totalRaw = repaired.reduce((sum, k) => sum + (k.rawWeight ?? 0), 0);
  const weights =
    anyWeights && totalRaw > 0
      ? repaired.map((k) => Math.round(((k.rawWeight ?? 0) / totalRaw) * 100))
      : repaired.map(() => Math.round(100 / repaired.length));
  const diff = 100 - weights.reduce((sum, w) => sum + w, 0);
  weights[weights.length - 1] += diff;

  return repaired.map((k, i) => ({
    name: k.name,
    description: k.description,
    weight: Math.max(0, Math.min(100, weights[i])),
    ekstraBra: k.ekstraBra,
  }));
}
