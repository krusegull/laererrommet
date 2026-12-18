export type Rute = {
  stemning: string;
  tekst: string;
  virkemiddel: string | null;
  /// Elevens frie instruks om hvordan ruta skal se ut (f.eks. "en drage flyr over et
  /// mørkt slott") - tolkes av nøkkelordmatching i src/lib/tegneserie/stil.tsx, ikke
  /// av en bildegenererende KI.
  bildeinstruks: string;
};

export type RuteMal = {
  tittel: string;
  hjelpetekst: string;
  pakrevd: boolean;
};

/** De 6 faste rutene - rute 3 (indeks 2) er alltid låst til kompetansemålet. */
export const RUTE_MAL: RuteMal[] = [
  { tittel: "Intro", hjelpetekst: "Hvor og når skjer scenen?", pakrevd: false },
  { tittel: "Handling", hjelpetekst: "Hva skjer?", pakrevd: false },
  { tittel: "Virkemiddel", hjelpetekst: "Sett av lærer", pakrevd: true },
  { tittel: "Reaksjon", hjelpetekst: "Hvordan føles det?", pakrevd: false },
  { tittel: "Tema", hjelpetekst: "Hva handler det om?", pakrevd: false },
  { tittel: "Vurdering", hjelpetekst: "Din mening", pakrevd: false },
];

export const VIRKEMIDDEL_RUTE_INDEKS = 2;

export const STEMNINGER: { id: string; navn: string; farge: string }[] = [
  { id: "lys", navn: "Lys", farge: "#F3E9D2" },
  { id: "noytral", navn: "Nøytral", farge: "#D8CFC0" },
  { id: "spent", navn: "Spent", farge: "#C96A4D" },
  { id: "dyster", navn: "Dyster", farge: "#39483F" },
  { id: "varm", navn: "Varm", farge: "#A6443A" },
];

export const VIRKEMIDLER = ["Metafor", "Symbol", "Kontrast", "Gjentakelse", "Dramatisk ironi", "Annet"];

export const TEGNEBUDSJETT = 280;
export const INSTRUKSBUDSJETT = 160;

export function tomtProsjekt(): Rute[] {
  return RUTE_MAL.map(() => ({ stemning: STEMNINGER[1].id, tekst: "", virkemiddel: null, bildeinstruks: "" }));
}

/** Fyller på manglende ruter / kutter for mange, hvis malen skulle endre seg. */
export function normaliserRuter(ruter: unknown): Rute[] {
  const liste = Array.isArray(ruter) ? ruter : [];
  const tom = tomtProsjekt();
  return tom.map((standard, i) => {
    const r = liste[i];
    if (!r || typeof r !== "object") return standard;
    const rute = r as Partial<Rute>;
    return {
      stemning: typeof rute.stemning === "string" ? rute.stemning : standard.stemning,
      tekst: typeof rute.tekst === "string" ? rute.tekst.slice(0, TEGNEBUDSJETT) : "",
      virkemiddel: typeof rute.virkemiddel === "string" ? rute.virkemiddel : null,
      bildeinstruks: typeof rute.bildeinstruks === "string" ? rute.bildeinstruks.slice(0, INSTRUKSBUDSJETT) : "",
    };
  });
}

export function lagKode() {
  return String(Math.floor(100000 + Math.random() * 900000));
}

export function lagToken() {
  const abc = "abcdefghijkmnpqrstuvwxyz23456789";
  let t = "";
  for (let i = 0; i < 28; i++) t += abc[Math.floor(Math.random() * abc.length)];
  return t;
}
