import {
  BorderStyle,
  CommentRangeEnd,
  CommentRangeStart,
  CommentReference,
  Document,
  Paragraph,
  TextRun,
} from "docx";
import type { ICommentOptions } from "docx";
import type { getOwnedElevTekst } from "./getOwnedElevTekst";
import { resolveKarakterKvalifikator } from "./karakterKvalifikator";
import type { SkalaEntry } from "./types";

/**
 * Rå kommentarform fra Prisma (ElevTekstKommentar), ikke den klient-
 * serialiserte formen i ./types (der createdAt er en string).
 */
interface DocxCommentRow {
  startOffset: number;
  endOffset: number;
  kommentar: string;
  farge: string | null;
  createdAt: Date;
}

type HighlightValue = "magenta" | "yellow" | "green" | undefined;

const HIGHLIGHT_BY_FARGE: Record<string, "magenta" | "yellow" | "green"> = {
  rosa: "magenta",
  gult: "yellow",
  gront: "green",
};

type ParagraphChild = TextRun | CommentRangeStart | CommentRangeEnd | CommentReference;

/**
 * Bygger Word-avsnitt for elevteksten med fargekodet utheving (rosa=språk,
 * gult=faglig utviklingsområde, gront=mestring) og ekte OOXML-kommentarer.
 *
 * Kommentar-rangen (CommentRangeStart/End + CommentReference) WRAPPER den
 * fargelagte teksten, akkurat som når man setter inn en kommentar manuelt i
 * ekte Word - dette er bevisst, etter at en tidligere variant som ankret
 * kommentaren rett etter teksten i stedet (for å unngå en fryktet grå
 * "kommentert tekst"-skygge over fargen) viste seg å gjøre det vanskelig å
 * se HVILKEN fargelagte frase en gitt kommentarboble faktisk hørte til -
 * Words egen koblingslinje/hakeparentes mellom markert tekst og boble
 * kommer nettopp fra at rangen omslutter teksten. `w:highlight` er uansett
 * en ren løpe-egenskap på selve tekst-runet, uavhengig av kommentar-
 * markup - de to skal ikke kunne komme i konflikt i korrekt generert OOXML.
 *
 * `sortedComments` må være sortert stigende på startOffset og ikke-
 * overlappende (garantert server-side i dag). En kommentar kan krysse et
 * avsnittsskille - gyldig OOXML, håndteres naturlig av gjennomløpet under.
 */
export function buildElevtekstDocxContent(
  text: string,
  sortedComments: DocxCommentRow[],
  authorName: string
): { paragraphs: Paragraph[]; comments: ICommentOptions[] } {
  type Event = { offset: number; kind: "start" | "end"; row: DocxCommentRow; ooxmlId: number };
  const events: Event[] = [];
  sortedComments.forEach((row, index) => {
    events.push({ offset: row.startOffset, kind: "start", row, ooxmlId: index });
    events.push({ offset: row.endOffset, kind: "end", row, ooxmlId: index });
  });
  events.sort((a, b) => a.offset - b.offset || (a.kind === "end" ? -1 : 1));

  const paragraphBreaks: number[] = [];
  {
    let idx = text.indexOf("\n");
    while (idx !== -1) {
      paragraphBreaks.push(idx);
      idx = text.indexOf("\n", idx + 1);
    }
  }

  const paragraphs: Paragraph[] = [];
  const docComments: ICommentOptions[] = [];
  let currentChildren: ParagraphChild[] = [];
  let cursor = 0;
  let eventIdx = 0;
  let breakIdx = 0;
  let activeHighlight: HighlightValue;

  const flushText = (to: number) => {
    if (to > cursor) {
      currentChildren.push(new TextRun({ text: text.slice(cursor, to), highlight: activeHighlight }));
      cursor = to;
    }
  };

  while (cursor < text.length || eventIdx < events.length) {
    const nextEventOffset = eventIdx < events.length ? events[eventIdx].offset : undefined;
    const nextBreakOffset = breakIdx < paragraphBreaks.length ? paragraphBreaks[breakIdx] : undefined;
    const candidates = [nextEventOffset, nextBreakOffset, text.length].filter(
      (v): v is number => v !== undefined
    );
    const next = Math.min(...candidates);

    flushText(next);

    const isBreakHere = nextBreakOffset === next;
    const isEventHere = nextEventOffset === next;

    if (isEventHere) {
      while (eventIdx < events.length && events[eventIdx].offset === next) {
        const ev = events[eventIdx];
        if (ev.kind === "start") {
          currentChildren.push(new CommentRangeStart(ev.ooxmlId));
          activeHighlight = ev.row.farge ? HIGHLIGHT_BY_FARGE[ev.row.farge] : undefined;
        } else {
          activeHighlight = undefined;
          currentChildren.push(new CommentRangeEnd(ev.ooxmlId));
          currentChildren.push(new CommentReference(ev.ooxmlId));
          docComments.push({
            id: ev.ooxmlId,
            author: authorName,
            date: ev.row.createdAt,
            children: [new Paragraph({ children: [new TextRun(ev.row.kommentar)] })],
          });
        }
        eventIdx += 1;
      }
    }

    if (isBreakHere) {
      paragraphs.push(new Paragraph({ children: currentChildren }));
      currentChildren = [];
      breakIdx += 1;
      cursor = next + 1;
    }
  }

  paragraphs.push(new Paragraph({ children: currentChildren }));

  return { paragraphs, comments: docComments };
}

type OwnedElevTekst = NonNullable<Awaited<ReturnType<typeof getOwnedElevTekst>>>;

function textParagraph(text: string) {
  return text.split("\n").map((line) => new Paragraph({ children: [new TextRun({ text: line, color: "000000" })] }));
}

function bulletParagraph(text: string) {
  return new Paragraph({
    children: [new TextRun({ text, color: "000000" })],
    bullet: { level: 0 },
  });
}

/**
 * Overskrift/tittel skrevet som et manuelt, svart, fet tekst-run i stedet
 * for Words innebygde HeadingLevel-stiler - unngår temafargede (ofte blå)
 * standardoverskrifter. All skrift i dokumentet skal være svart.
 */
function sectionTitle(text: string, size: number): Paragraph {
  return new Paragraph({
    children: [new TextRun({ text, bold: true, color: "000000", size })],
    spacing: { before: 240, after: 120 },
  });
}

function fargeLegendeLinje(farge: "magenta" | "yellow" | "green", label: string, forklaring: string): Paragraph {
  return new Paragraph({
    children: [
      new TextRun({ text: `${label}: `, bold: true, color: "000000", highlight: farge }),
      new TextRun({ text: forklaring, color: "000000" }),
    ],
  });
}

/**
 * Fast innledning øverst i dokumentet, tydelig adskilt fra elevteksten -
 * forklarer fargekodene til eleven. Ordrett innhold avtalt med brukeren.
 */
function buildIntroLegend(): Paragraph[] {
  return [
    sectionTitle("Slik leser du tilbakemeldingene dine", 24),
    new Paragraph({
      children: [
        new TextRun({
          text: "I teksten din er det brukt ulike fargekoder for å vise hva du mestrer, og hva du bør jobbe videre med.",
          color: "000000",
        }),
      ],
    }),
    fargeLegendeLinje("magenta", "Rosa", "Rettskriving, grammatikk, tegnsetting og setningsoppbygning."),
    fargeLegendeLinje("yellow", "Gult", "Faglige feil, mangler eller steder der du bør forklare, utdype eller reflektere mer."),
    fargeLegendeLinje("green", "Grønt", "Gode formuleringer, faglig forståelse og refleksjoner. Dette er eksempler på det du mestrer."),
    new Paragraph({
      children: [
        new TextRun({
          text:
            "I kommentarboblene finner du konkrete tilbakemeldinger på teksten din. Nederst i dokumentet finner du " +
            "en samlet vurdering og råd om hva du bør jobbe videre med.",
          color: "000000",
        }),
      ],
    }),
    new Paragraph({
      children: [
        new TextRun({
          text:
            "Ikke alle feil er nødvendigvis markert, men alle tilbakemeldingene er ment å hjelpe deg med å løfte " +
            "tekstene du skriver framover.",
          color: "000000",
        }),
      ],
      spacing: { after: 200 },
      border: { bottom: { style: BorderStyle.SINGLE, size: 6, color: "999999", space: 8 } },
    }),
  ];
}

/**
 * Bygger hele eksportdokumentet for en elevtekst. Viser ALDRI score/prosent
 * eller per-kriterium poengandel - kun karakter (med kvalifikator) og
 * kvalitativ tekst, siden dette er ment å gis videre til eleven.
 * `creator`/`lastModifiedBy` og alle kommentarforfattere settes til
 * læreren, uavhengig av om innholdet opprinnelig kom fra et KI-forslag
 * eller ble skrevet manuelt (kilde-feltet er internt i Lærerrommet og skal
 * ikke med i den eksporterte filen).
 */
export function buildElevtekstDocument(args: { tekst: OwnedElevTekst; authorName: string }): Document {
  const { tekst, authorName } = args;

  const { paragraphs: tekstParagraphs, comments } = buildElevtekstDocxContent(
    tekst.tekst,
    tekst.kommentarer.map((k) => ({
      startOffset: k.startOffset,
      endOffset: k.endOffset,
      kommentar: k.kommentar,
      farge: k.farge,
      createdAt: k.createdAt,
    })),
    authorName
  );

  const kvalifikator = tekst.score != null
    ? resolveKarakterKvalifikator(tekst.score, tekst.mal.skala as unknown as SkalaEntry[])
    : null;
  const karakterLinje = tekst.karakter
    ? kvalifikator?.paaGrensenTil
      ? `Karakterforslag: ${kvalifikator.karakter}, på grensen til ${kvalifikator.paaGrensenTil}`
      : kvalifikator?.kvalifikator
        ? `Karakterforslag: ${kvalifikator.kvalifikator} ${kvalifikator.karakter}`
        : `Karakterforslag: ${tekst.karakter}`
    : null;

  const children: Paragraph[] = [
    ...buildIntroLegend(),
    sectionTitle(tekst.tittel, 32),
    new Paragraph({
      children: [
        new TextRun({
          text: `${tekst.student.label} · ${new Date(tekst.dato).toLocaleDateString("nb-NO")}`,
          color: "000000",
        }),
      ],
    }),
    sectionTitle("Tekst", 24),
    ...tekstParagraphs,
  ];

  if (tekst.tilbakemelding) {
    children.push(sectionTitle("Samlet vurdering", 24));
    children.push(...textParagraph(tekst.tilbakemelding));
  }

  if (tekst.feedForward) {
    children.push(sectionTitle("Dette bør du jobbe videre med:", 24));
    children.push(...tekst.feedForward.split("\n").filter((line) => line.trim().length > 0).map(bulletParagraph));
  }

  const kriterieVurdering = Array.isArray(tekst.kriterieVurdering)
    ? (tekst.kriterieVurdering as unknown as { kriteriumId: string; kommentar: string }[])
    : null;

  if (kriterieVurdering && tekst.mal.kriterier.length > 0) {
    const perKriterium = tekst.mal.kriterier
      .map((kriterium) => {
        const vurdering = kriterieVurdering.find((v) => v.kriteriumId === kriterium.id);
        return vurdering?.kommentar
          ? { name: kriterium.name, kommentar: vurdering.kommentar, kompetansemaal: kriterium.kompetansemaal }
          : null;
      })
      .filter((v): v is { name: string; kommentar: string; kompetansemaal: string | null } => v !== null);

    if (perKriterium.length > 0) {
      children.push(sectionTitle("Vurdering per kriterium", 24));
      for (const { name, kommentar, kompetansemaal } of perKriterium) {
        children.push(
          new Paragraph({
            children: [
              new TextRun({ text: name, bold: true, color: "000000" }),
              ...(kompetansemaal
                ? [new TextRun({ text: ` (${kompetansemaal})`, italics: true, color: "444444" })]
                : []),
            ],
          })
        );
        children.push(...textParagraph(kommentar));
      }
    }
  }

  if (karakterLinje) {
    children.push(
      new Paragraph({
        children: [new TextRun({ text: karakterLinje, bold: true, color: "000000", size: 24 })],
        spacing: { before: 200 },
      })
    );
  }

  return new Document({
    creator: authorName,
    lastModifiedBy: authorName,
    comments: { children: comments },
    sections: [{ children }],
  });
}
