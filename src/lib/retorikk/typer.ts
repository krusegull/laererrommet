export type Lag = "a" | "b";

export interface Kort {
  id: string;
  tekst: string;
  appellform: "etos" | "patos" | "logos";
  /** Er dette et logisk/retorisk holdbart argument, eller inneholder det en feilslutning? */
  gyldig: boolean;
  /** Navn på feilslutningen hvis gyldig=false - må finnes i sakens feilslutningsalternativer. */
  feilslutning?: string;
  /** Vises til begge lag etter at kortet er avgjort (kalt eller latt stå). */
  forklaring: string;
}

export interface Sak {
  id: string;
  tittel: string;
  ikon: string;
  /** Selve påstanden/motionen duellen handler om. */
  pastand: string;
  /** Hele kortstokken - blandes og deles likt mellom lag A og B ved start. */
  kort: Kort[];
  /** Alternativer i fallitt-kall-nedtrekket: inkluderer alle feilslutningene som faktisk
   * finnes i kortstokken, pluss noen plausible distraktorer som ikke brukes i denne saken. */
  feilslutningsalternativer: string[];
  /** Ekte, verbatim kompetansemål fra gjeldende LK20-læreplan. Kun synlig for læreren. */
  kompetansemaal: { kode: string; tekst: string }[];
}
