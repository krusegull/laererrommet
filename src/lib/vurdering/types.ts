export interface SkalaEntry {
  label: string;
  minScore: number;
}

export interface Kriterium {
  id: string;
  name: string;
  description?: string;
  weight: number;
  ekstraBra?: string;
  /** Valgfri lærer-skrevet referanse til hvilket kompetansemål (LK20) kriteriet måler. */
  kompetansemaal?: string;
}

export type KommentarKilde = "laerer" | "ki";

/** Fargekategori for visning: rosa=språk, gult=faglig utviklingsområde, gront=mestring. */
export type KommentarFarge = "rosa" | "gult" | "gront";

/** En kommentar knyttet til et konkret utsnitt av en elevtekst (som i Word). */
export interface ElevTekstKommentar {
  id: string;
  startOffset: number;
  endOffset: number;
  kommentar: string;
  kilde: KommentarKilde;
  farge: KommentarFarge | null;
  createdAt: string;
}

/** Pr.-kriterium poenggivning fra et KI-forslag - et øyeblikksbilde av kriteriet. */
export interface KriterieVurdering {
  kriteriumId: string;
  kriteriumName: string;
  weight: number;
  /** 0-100: hvor godt kriteriet er oppfylt, uavhengig av vekting. */
  poengandel: number;
  kommentar: string;
  /** Om "ekstra bra"-indikatorene er oppfylt - null hvis kriteriet ikke har noen. */
  ekstraBraOppfylt: boolean | null;
}
