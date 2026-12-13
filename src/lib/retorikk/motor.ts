/**
 * RETORIKKDUELLEN - speiler samme mønster som src/lib/nettverket/motor.ts (som
 * igjen speiler src/lib/live/kruttonna.ts): ren, testbar tilstandsmaskin + en
 * tynn database-wrapper med optimistisk låsing. Ingen bakgrunnsjobber - klienten
 * poller. Se docs/norsk-spill/DECISIONS.md for hvorfor denne mekanikken ble valgt.
 *
 * Kjernemekanikk: to lag deler en blandet kortstokk likt mellom seg (skjult for
 * motstanderen). Lagene spiller kort etter tur; motstanderen kan la kortet stå
 * eller gjøre et "fallitt-kall" (navngi feilslutningen). Et ubesvart svakt kort
 * teller likevel som poeng for laget som spilte det - bevisst, se DECISIONS.md.
 */
import { prisma } from "@/lib/prisma";
import type { Prisma } from "@/generated/prisma/client";
import type { Lag, Sak } from "./typer";
import { SAKER } from "./saker";

export type Fase = "venter" | "duell" | "refleksjon" | "resultat";

export interface FallittKall {
  spillerId: string;
  valgtNavn: string;
  riktig: boolean;
}

export interface SpiltKort {
  kortId: string;
  lag: Lag;
  spillerId: string;
  fallittKall?: FallittKall;
  /** Satt når kortet er ferdig avgjort (kalt eller latt stå), og dermed scoret. */
  avgjort: boolean;
}

export interface OktState {
  sakId: string;
  fase: Fase;
  /** Kort-IDer på hver hånd. Tømmes etter hvert som kort spilles. */
  hender: Record<Lag, string[]>;
  spilte: SpiltKort[];
  /** Hvilket lag som skal spille neste kort. */
  turLag: Lag;
  /** Kortet som venter på motstanderens fallitt-kall-eller-la-stå. */
  ventendeKortId: string | null;
  poeng: Record<Lag, number>;
  refleksjoner: Record<string, string>;
  resultat: { vinnerLag: Lag | "uavgjort"; poengA: number; poengB: number } | null;
  /** Hindrer at et dobbeltklikk på "Lagre til klassens base" dobbelt-teller
   * resultatet - se docs/nettverket/DECISIONS.md for feilen dette er lært av. */
  baseLagret: boolean;
}

export function tomOkt(sakId: string): OktState {
  return {
    sakId,
    fase: "venter",
    hender: { a: [], b: [] },
    spilte: [],
    turLag: "a",
    ventendeKortId: null,
    poeng: { a: 0, b: 0 },
    refleksjoner: {},
    resultat: null,
    baseLagret: false,
  };
}

export function hentSak(sakId: string): Sak | null {
  return SAKER[sakId] ?? null;
}

function stokk<T>(a: T[]): T[] {
  const b = a.slice();
  for (let i = b.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [b[i], b[j]] = [b[j], b[i]];
  }
  return b;
}

/** Fordeler spillerne tilfeldig, men likt, på lag A og B. Krever et likt antall spillere. */
export function foreslaLagTildeling(spillerIder: string[]): Record<string, Lag> {
  const stokket = stokk(spillerIder);
  const tildeling: Record<string, Lag> = {};
  const midt = Math.ceil(stokket.length / 2);
  stokket.forEach((id, i) => {
    tildeling[id] = i < midt ? "a" : "b";
  });
  return tildeling;
}

/** Blander kortstokken og deler den likt mellom lag A og B. Starter duellfasen. */
export function startDuell(state: OktState, sak: Sak): OktState {
  const stokket = stokk(sak.kort.map((k) => k.id));
  const midt = Math.floor(stokket.length / 2);
  return {
    ...state,
    fase: "duell",
    hender: { a: stokket.slice(0, midt), b: stokket.slice(midt) },
    turLag: "a",
  };
}

/** Spiller som har lag=turLag spiller et kort fra hånda si. Åpner for motstanderens respons. */
export function spillKort(state: OktState, lag: Lag, spillerId: string, kortId: string): OktState {
  if (state.fase !== "duell" || state.ventendeKortId !== null) return state;
  if (lag !== state.turLag) return state;
  if (!state.hender[lag].includes(kortId)) return state;
  const hender = { ...state.hender, [lag]: state.hender[lag].filter((id) => id !== kortId) };
  const spilte = [...state.spilte, { kortId, lag, spillerId, avgjort: false }];
  return { ...state, hender, spilte, ventendeKortId: kortId };
}

function scorerOgAvslutt(state: OktState, sak: Sak, fallittKall?: FallittKall): OktState {
  const kortId = state.ventendeKortId;
  if (!kortId) return state;
  const kort = sak.kort.find((k) => k.id === kortId);
  if (!kort) return state;
  const siste = state.spilte[state.spilte.length - 1];
  const spillendeLag = siste.lag;
  const motstanderLag: Lag = spillendeLag === "a" ? "b" : "a";

  let poeng = { ...state.poeng };
  if (fallittKall?.riktig) {
    // Riktig fallitt-kall: motstanderen (den som kalte) scorer, kortet teller ikke.
    poeng = { ...poeng, [motstanderLag]: poeng[motstanderLag] + 2 };
  } else {
    // Feil kall, eller latt stå: kortet står - det spillende laget scorer uansett
    // gyldighet (et ubesvart svakt argument "vinner" i en debatt - se DECISIONS.md).
    poeng = { ...poeng, [spillendeLag]: poeng[spillendeLag] + 1 };
    if (fallittKall && !fallittKall.riktig) {
      poeng = { ...poeng, [motstanderLag]: poeng[motstanderLag] - 1 };
    }
  }

  const spilte = state.spilte.map((s, i) =>
    i === state.spilte.length - 1 ? { ...s, fallittKall, avgjort: true } : s
  );
  const alleFerdig = state.hender.a.length === 0 && state.hender.b.length === 0;
  return {
    ...state,
    spilte,
    poeng,
    ventendeKortId: null,
    turLag: motstanderLag,
    fase: alleFerdig ? "refleksjon" : state.fase,
  };
}

/** Motstanderlaget velger å la kortet stå uprøvd. */
export function laStaa(state: OktState, sak: Sak, lag: Lag): OktState {
  if (state.fase !== "duell" || !state.ventendeKortId) return state;
  const siste = state.spilte[state.spilte.length - 1];
  if (lag === siste.lag) return state; // kan ikke "la stå" sitt eget kort
  return scorerOgAvslutt(state, sak);
}

/** Motstanderlaget navngir feilslutningen de mener kortet inneholder. */
export function fallittKall(state: OktState, sak: Sak, lag: Lag, spillerId: string, valgtNavn: string): OktState {
  if (state.fase !== "duell" || !state.ventendeKortId) return state;
  const siste = state.spilte[state.spilte.length - 1];
  if (lag === siste.lag) return state;
  const kort = sak.kort.find((k) => k.id === state.ventendeKortId);
  if (!kort) return state;
  const riktig = !kort.gyldig && kort.feilslutning === valgtNavn;
  return scorerOgAvslutt(state, sak, { spillerId, valgtNavn, riktig });
}

/** Lagrer en elevs individuelle refleksjonstekst. Går til resultat når alle har levert. */
export function skrivRefleksjon(
  state: OktState,
  spillerId: string,
  tekst: string,
  alleSpillerIder: string[]
): OktState {
  if (state.fase !== "refleksjon") return state;
  const refleksjoner = { ...state.refleksjoner, [spillerId]: tekst.trim().slice(0, 1000) };
  const alleLevert = alleSpillerIder.every((id) => Object.prototype.hasOwnProperty.call(refleksjoner, id));
  if (!alleLevert) return { ...state, refleksjoner };
  const vinnerLag: Lag | "uavgjort" = state.poeng.a > state.poeng.b ? "a" : state.poeng.b > state.poeng.a ? "b" : "uavgjort";
  return {
    ...state,
    refleksjoner,
    fase: "resultat",
    resultat: { vinnerLag, poengA: state.poeng.a, poengB: state.poeng.b },
  };
}

/** Markerer resultatet som lagret til klassens base - se baseLagret over. */
export function merkBaseLagret(state: OktState): { state: OktState; allerede: boolean } {
  if (state.baseLagret) return { state, allerede: true };
  return { state: { ...state, baseLagret: true }, allerede: false };
}

export function lesState(json: Prisma.JsonValue, sakId: string): OktState {
  const s = (json ?? {}) as Partial<OktState>;
  return { ...tomOkt(sakId), ...s };
}

/** Leser og oppdaterer en økt med optimistisk låsing (samme mønster som Nettverkets oppdaterOkt). */
export async function oppdaterOkt<T>(
  oktId: string,
  endre: (s: OktState, sak: Sak) => { state: OktState; resultat?: T }
): Promise<{ state: OktState; resultat?: T } | null> {
  for (let forsok = 0; forsok < 6; forsok++) {
    const okt = await prisma.retorikkOkt.findUnique({ where: { id: oktId } });
    if (!okt) return null;
    const sak = hentSak(okt.sakId);
    if (!sak) return null;
    const gammel = lesState(okt.state, okt.sakId);
    const { state, resultat } = endre(gammel, sak);
    if (state === gammel) return { state, resultat };
    const r = await prisma.retorikkOkt.updateMany({
      where: { id: okt.id, versjon: okt.versjon },
      data: { state: state as unknown as Prisma.InputJsonValue, versjon: { increment: 1 } },
    });
    if (r.count === 1) return { state, resultat };
  }
  throw new Error("Klarte ikke å oppdatere økta (for mange samtidige forsøk)");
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
