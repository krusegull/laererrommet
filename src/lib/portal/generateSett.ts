/**
 * Genererer et spørsmålssett til Læringsportalens konkurransemotor
 * (verktoy/konkurranse.html i krusegull/forste-verdenskrig) fra innhold
 * læreren laster opp. Selve filen lagres ALDRI på en server - den lastes
 * ned og importeres av læreren med "📥 Hent inn sett" i konkurransen,
 * nøyaktig slik et sett delt mellom to PC-er allerede fungerer der.
 *
 * Skjemaet her er et strengt undersett av det motoren selv godtar (se
 * normSet/normQ i konkurranse.html, som uansett reparerer/fyller inn det
 * som måtte mangle) - vi er strengere enn den for å unngå at læreren ser
 * tomme eller ødelagte spørsmål i gjennomgangen før nedlasting.
 */

export interface GenSpm {
  q: string;
  o: string[];
  a: number;
  w: string;
}

export interface GenKategori {
  n: string;
  e: string;
  c: string;
  q: GenSpm[];
}

export type LynTier = "1" | "2" | "3" | "4" | "5";

export interface GenSett {
  v: 1;
  tittel: string;
  under: string;
  slutt: string;
  kat: GenKategori[];
  lyn: Record<LynTier, GenSpm[]>;
}

const PALETTE = ["#8c2f39", "#4a3a6b", "#2e4a6b", "#a8622e", "#3a5a3e", "#6b4423", "#2e6a8a", "#6b5b3e"];
const EMOJI = ["📘", "🧩", "💡", "🔍", "🎨", "⭐", "👁️", "📖"];
const LYN_TIERS: LynTier[] = ["1", "2", "3", "4", "5"];
const MIN_KATEGORIER = 3;
const MAX_KATEGORIER = 8;

export function buildSettSystemPrompt(fag: string, antallKategorier: number): string {
  return (
    `Du hjelper en lærer i faget ${fag} å lage et spørsmålssett til en klassekonkurranse, basert KUN på ` +
    "innholdet læreren har lastet opp (en tekst, et dokument, eller bilder av boksider). Bruk ALDRI fakta du " +
    "ikke finner igjen i det opplastede innholdet - finner du ikke nok stoff til en kategori eller et nivå, " +
    "lag heller færre spørsmål enn å dikte opp noe. Skriv på bokmål, med mindre innholdet selv er på et annet " +
    "språk.\n\n" +
    `Lag ${antallKategorier} kategorier (tydelige delemner i innholdet). Hver kategori skal ha nøyaktig 5 ` +
    "spørsmål, ordnet fra lettest (først) til vanskeligst (sist) - dette tilsvarer poengnivåene 100-500 i en " +
    'Jeopardy-aktig konkurranse. I tillegg: et "lynrunde"-sett med 5 vanskelighetsnivåer (nøkkel "1" lettest ' +
    'til "5" vanskeligst), 4-6 raske spørsmål per nivå, om enkeltfakta/begreper fra innholdet.\n\n' +
    "Hvert spørsmål skal ha nøyaktig 4 svaralternativer der kun ett er riktig. De feil alternativene skal være " +
    "troverdige (vanlige misforståelser eller nærliggende begreper), ikke åpenbart feil eller tull. Skriv en " +
    'kort forklaring ("w") på hvorfor svaret er riktig - den vises til elevene rett etter de har svart, og bør ' +
    "lære dem noe, ikke bare bekrefte fasiten.\n\n" +
    "Svar KUN med gyldig JSON på nøyaktig denne formen, ingen forklaring og ingen markdown-blokk:\n" +
    '{"tittel":"kort, fengende tittel (maks 60 tegn)","under":"kort undertittel/beskrivelse av settet",' +
    '"slutt":"en kort gratulasjonstekst som nevner de viktigste begrepene å huske",' +
    '"kat":[{"n":"kategorinavn","e":"ett emoji","c":"#rrggbb","q":[{"q":"spørsmål","o":["a","b","c","d"],' +
    '"a":0,"w":"forklaring"}, "... 5 spørsmål totalt"]}, "... flere kategorier"],' +
    '"lyn":{"1":[{"q":"...","o":["...","...","...","..."],"a":0,"w":"..."}],"2":[],"3":[],"4":[],"5":[]}}'
  );
}

export function clampAntallKategorier(raw: unknown): number {
  const n = typeof raw === "number" && Number.isFinite(raw) ? Math.round(raw) : 6;
  return Math.max(MIN_KATEGORIER, Math.min(MAX_KATEGORIER, n));
}

function repairSpm(raw: unknown): GenSpm | null {
  if (!raw || typeof raw !== "object") return null;
  const r = raw as Record<string, unknown>;
  const q = typeof r.q === "string" ? r.q.trim().slice(0, 300) : "";
  const oAll = Array.isArray(r.o)
    ? r.o.filter((x): x is string => typeof x === "string" && x.trim().length > 0).map((x) => x.trim().slice(0, 150))
    : [];
  const o = oAll.slice(0, 4);
  const w = typeof r.w === "string" ? r.w.trim().slice(0, 400) : "";
  if (!q || o.length < 2 || !w) return null;
  const aRaw = typeof r.a === "number" && Number.isFinite(r.a) ? Math.round(r.a) : 0;
  const a = Math.max(0, Math.min(o.length - 1, aRaw));
  return { q, o, a, w };
}

function repairKategori(raw: unknown, i: number): GenKategori | null {
  if (!raw || typeof raw !== "object") return null;
  const r = raw as Record<string, unknown>;
  const n = typeof r.n === "string" && r.n.trim() ? r.n.trim().slice(0, 40) : `Kategori ${i + 1}`;
  const e = typeof r.e === "string" && r.e.trim() ? r.e.trim().slice(0, 4) : EMOJI[i % EMOJI.length];
  const c = typeof r.c === "string" && /^#[0-9a-f]{6}$/i.test(r.c) ? r.c : PALETTE[i % PALETTE.length];
  const qRaw = Array.isArray(r.q) ? r.q : [];
  const q = qRaw
    .map(repairSpm)
    .filter((x): x is GenSpm => x !== null)
    .slice(0, 5);
  if (q.length === 0) return null;
  return { n, e, c, q };
}

/**
 * Validerer/reparerer KI-ens rå JSON-output. Kaster aldri - ugyldige
 * spørsmål/kategorier filtreres bort i stedet for å fylles med oppdiktet
 * innhold. Returnerer null hvis resultatet er for tynt til å være nyttig.
 */
export function repairGeneratedSett(raw: unknown): GenSett | null {
  if (!raw || typeof raw !== "object") return null;
  const r = raw as Record<string, unknown>;

  const tittel = typeof r.tittel === "string" && r.tittel.trim() ? r.tittel.trim().slice(0, 60) : "Nytt spørsmålssett";
  const under = typeof r.under === "string" ? r.under.trim().slice(0, 140) : "";
  const slutt = typeof r.slutt === "string" && r.slutt.trim() ? r.slutt.trim().slice(0, 400) : "Godt jobbet!";

  const katRaw = Array.isArray(r.kat) ? r.kat : [];
  const kat = katRaw
    .map((c, i) => repairKategori(c, i))
    .filter((x): x is GenKategori => x !== null)
    .slice(0, MAX_KATEGORIER);
  if (kat.length === 0) return null;

  const lynRaw = (r.lyn && typeof r.lyn === "object" ? r.lyn : {}) as Record<string, unknown>;
  const lyn = {} as Record<LynTier, GenSpm[]>;
  for (const tier of LYN_TIERS) {
    const list = Array.isArray(lynRaw[tier]) ? lynRaw[tier] : [];
    lyn[tier] = list
      .map(repairSpm)
      .filter((x): x is GenSpm => x !== null)
      .slice(0, 10);
  }

  return { v: 1, tittel, under, slutt, kat, lyn };
}

/** Totalt antall spørsmål i settet, til bruk i gjennomgangs-UI-en. */
export function tellSporsmal(sett: GenSett): number {
  const katTall = sett.kat.reduce((sum, k) => sum + k.q.length, 0);
  const lynTall = LYN_TIERS.reduce((sum, t) => sum + sett.lyn[t].length, 0);
  return katTall + lynTall;
}

/** Filnavnet settet foreslås lagret som - samme slug-stil som settMake i konkurranse.html. */
export function foreslaFilnavn(tittel: string): string {
  const slug =
    tittel
      .toLowerCase()
      .replace(/æ/g, "ae")
      .replace(/ø/g, "o")
      .replace(/å/g, "a")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")
      .slice(0, 40) || "sett";
  return `${slug}.json`;
}
