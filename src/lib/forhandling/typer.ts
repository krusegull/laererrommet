export type Ambisjonsniva = "hoy" | "middels" | "lav";

export interface Opsjon {
  id: string;
  tekst: string;
  /** ALDRI "riktig/galt" - kun ambisjonsnivå, hvert nivå har reelle fordeler og ulemper. */
  ambisjonsniva: Ambisjonsniva;
}

export interface Runde {
  id: string;
  sporsmal: string;
  opsjoner: Opsjon[];
}

export interface Delegasjon {
  id: string;
  navn: string;
  ikon: string;
  farge: string;
  /** Vises bare til medlemmer av denne delegasjonen - deres interesser og situasjon. */
  dossier: string;
}

export interface Sak {
  id: string;
  tittel: string;
  ikon: string;
  intro: string;
  delegasjoner: Delegasjon[];
  runder: Runde[];
  /** Ekte, verbatim kompetansemål fra gjeldende LK20-læreplan. Kun synlig for læreren. */
  kompetansemaal: { kode: string; tekst: string }[];
}
