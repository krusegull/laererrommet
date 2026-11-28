import {
  CommentRangeEnd,
  CommentRangeStart,
  CommentReference,
  Document,
  HeadingLevel,
  Paragraph,
  TextRun,
} from "docx";
import type { ICommentOptions } from "docx";
import type { getOwnedElevTekst } from "./getOwnedElevTekst";

/**
 * Rå kommentarform fra Prisma (ElevTekstKommentar), ikke den klient-
 * serialiserte formen i ./types (der createdAt er en string).
 */
interface DocxCommentRow {
  startOffset: number;
  endOffset: number;
  kommentar: string;
  createdAt: Date;
}

type ParagraphChild = TextRun | CommentRangeStart | CommentRangeEnd | CommentReference;

/**
 * Bygger Word-avsnitt for elevteksten med innskutte kommentarer som ekte
 * OOXML-kommentarer (CommentRangeStart/End + CommentReference), ikke bare
 * fremhevet tekst. `sortedComments` må være sortert stigende på startOffset
 * og ikke-overlappende (garantert server-side i dag).
 *
 * En kommentar kan krysse et avsnittsskille: CommentRangeStart havner i et
 * avsnitt, CommentRangeEnd/CommentReference i et senere - dette er gyldig
 * OOXML og håndteres naturlig av det ene gjennomløpet under.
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

  const flushText = (to: number) => {
    if (to > cursor) {
      currentChildren.push(new TextRun(text.slice(cursor, to)));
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
        } else {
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
  return text.split("\n").map((line) => new Paragraph({ children: [new TextRun(line)] }));
}

/**
 * Bygger hele eksportdokumentet for en elevtekst. Viser ALDRI score/prosent
 * eller per-kriterium poengandel - kun karakter og kvalitativ tekst, siden
 * dette er ment å gis videre til eleven. `creator`/`lastModifiedBy` og alle
 * kommentarforfattere settes til læreren, uavhengig av om innholdet opprinnelig
 * kom fra et KI-forslag eller ble skrevet manuelt (kilde-feltet er internt i
 * Lærerrommet og skal ikke med i den eksporterte filen).
 */
export function buildElevtekstDocument(args: { tekst: OwnedElevTekst; authorName: string }): Document {
  const { tekst, authorName } = args;

  const { paragraphs: tekstParagraphs, comments } = buildElevtekstDocxContent(
    tekst.tekst,
    tekst.kommentarer.map((k) => ({
      startOffset: k.startOffset,
      endOffset: k.endOffset,
      kommentar: k.kommentar,
      createdAt: k.createdAt,
    })),
    authorName
  );

  const children: Paragraph[] = [
    new Paragraph({ text: tekst.tittel, heading: HeadingLevel.HEADING_1 }),
    new Paragraph({
      children: [
        new TextRun(
          `${tekst.student.label} · ${new Date(tekst.dato).toLocaleDateString("nb-NO")}`
        ),
      ],
    }),
    new Paragraph({
      children: [new TextRun({ text: `Karakter: ${tekst.karakter ?? "-"}`, bold: true, size: 32 })],
      spacing: { before: 200, after: 200 },
    }),
    new Paragraph({ text: "Tekst", heading: HeadingLevel.HEADING_2 }),
    ...tekstParagraphs,
  ];

  if (tekst.tilbakemelding) {
    children.push(new Paragraph({ text: "Tilbakemelding", heading: HeadingLevel.HEADING_2 }));
    children.push(...textParagraph(tekst.tilbakemelding));
  }

  if (tekst.feedForward) {
    children.push(new Paragraph({ text: "Neste skritt", heading: HeadingLevel.HEADING_2 }));
    children.push(...textParagraph(tekst.feedForward));
  }

  const kriterieVurdering = Array.isArray(tekst.kriterieVurdering)
    ? (tekst.kriterieVurdering as unknown as { kriteriumId: string; kommentar: string }[])
    : null;

  if (kriterieVurdering && tekst.mal.kriterier.length > 0) {
    const perKriterium = tekst.mal.kriterier
      .map((kriterium) => {
        const vurdering = kriterieVurdering.find((v) => v.kriteriumId === kriterium.id);
        return vurdering?.kommentar ? { name: kriterium.name, kommentar: vurdering.kommentar } : null;
      })
      .filter((v): v is { name: string; kommentar: string } => v !== null);

    if (perKriterium.length > 0) {
      children.push(new Paragraph({ text: "Vurdering per kriterium", heading: HeadingLevel.HEADING_2 }));
      for (const { name, kommentar } of perKriterium) {
        children.push(new Paragraph({ children: [new TextRun({ text: name, bold: true })] }));
        children.push(...textParagraph(kommentar));
      }
    }
  }

  return new Document({
    creator: authorName,
    lastModifiedBy: authorName,
    comments: { children: comments },
    sections: [{ children }],
  });
}
