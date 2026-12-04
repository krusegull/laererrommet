export interface SakOppgave {
  q: string;
  o: string[];
  /** Indeks i `o` som er riktig svar. */
  a: number;
  /** Vises i stedet for "feil" - veileder mot riktig svar uten å gi det bort. */
  hint: string;
}

export interface SakRolle {
  id: string;
  navn: string;
  fag: string;
  ikon: string;
  farge: string;
  /** Vises bare til denne rollen. */
  briefing: string;
  oppgaver: SakOppgave[];
  /** Avsløres når alle oppgavene er løst riktig. Vises bare til denne rollen. */
  funn: string;
  /**
   * Ekte, verbatim kompetansemål fra gjeldende LK20-læreplan (etter 10. trinn) -
   * ALDRI oppdiktet eller omskrevet. Vises kun til læreren (StartNettverket.tsx),
   * ikke til eleven. Se docs/nettverket/DECISIONS.md for kilder og hvilken
   * læreplanversjon som gjelder.
   */
  kompetansemaal: { kode: string; tekst: string };
}

export interface SakBeslutning {
  id: string;
  tittel: string;
  beskrivelse: string;
  konsekvens: { tillit: number; okonomi: number; miljo: number };
  utfall: string;
}

export interface Sak {
  id: string;
  tittel: string;
  ikon: string;
  intro: string;
  roller: SakRolle[];
  /** Felles spørsmål vist til alle når gruppa sier de er klare - sjekker at kunnskapen faktisk er delt muntlig. */
  lagsjekk: { q: string; riktigRolleId: string };
  beslutninger: SakBeslutning[];
}
