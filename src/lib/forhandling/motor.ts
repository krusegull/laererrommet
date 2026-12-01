/**
 * FORHANDLINGSBORDET - speiler samme mønster som src/lib/retorikk/motor.ts og
 * src/lib/nettverket/motor.ts: ren, testbar tilstandsmaskin + en tynn
 * database-wrapper med optimistisk låsing. Ingen bakgrunnsjobber - klienten poller.
 * Se docs/samfunnsfag-spill/DECISIONS.md for hvorfor denne mekanikken ble valgt.
 *
 * Kjernemekanikk: "foreslå -> et ANNET delegasjonsmedlem bekrefter" er den
 * universelle handlings-primitiven i HVER forhandlingsrunde - en generalisering av
 * Retorikkduellens egen foreslåtte fiks for manglende serverhåndhevet samarbeid
 * (se docs/norsk-spill/KRITISK-GJENNOMGANG.md). Ingen enkeltelev kan noensinne
 * låse et standpunkt for delegasjonen alene.
 */
import { prisma } from "@/lib/prisma";
import type { Prisma } from "@/generated/prisma/client";
import type { Ambisjonsniva, Sak } from "./typer";
import { SAKER } from "./saker";

export type Fase = "venter" | "forhandling" | "refleksjon" | "resultat";

export interface ForslagState {
  valgtOpsjonId: string;
  forslattAv: string;
  bekreftetAv: string[];
  last: boolean;
}

export interface Meter {
  klima: number;
  okonomi: number;
  tillit: number;
}

export interface RundeHistorikk {
  rundeIdx: number;
  valg: Record<string, { opsjonId: string; ambisjonsniva: Ambisjonsniva } | null>;
}

export interface OktState {
  sakId: string;
  fase: Fase;
  rundeIdx: number;
  forslag: Record<string, ForslagState | null>;
  rundeHistorikk: RundeHistorikk[];
  meter: Meter;
  refleksjoner: Record<string, string>;
  resultat: { meter: Meter; utfallstekst: string } | null;
  baseLagret: boolean;
}

const START_METER: Meter = { klima: 50, okonomi: 50, tillit: 50 };

const AMBISJON_DELTA: Record<Ambisjonsniva, Meter> = {
  hoy: { klima: 8, okonomi: -5, tillit: 3 },
  middels: { klima: 3, okonomi: -1, tillit: 1 },
  lav: { klima: -2, okonomi: 4, tillit: -3 },
};
/** Straff når en delegasjon ikke klarer å bli enige innen runden låses. */
const UENIGHET_DELTA: Meter = { klima: -1, okonomi: 0, tillit: -4 };

function klemm(n: number): number {
  return Math.max(0, Math.min(100, Math.round(n)));
}

export function tomOkt(sakId: string): OktState {
  return {
    sakId,
    fase: "venter",
    rundeIdx: 0,
    forslag: {},
    rundeHistorikk: [],
    meter: { ...START_METER },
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

/** Fordeler spillerne tilfeldig, men mest mulig likt, på sakens delegasjoner. */
export function foreslaDelegasjonTildeling(sak: Sak, spillerIder: string[]): Record<string, string> {
  const stokket = stokk(spillerIder);
  const tildeling: Record<string, string> = {};
  stokket.forEach((spillerId, i) => {
    const delegasjon = sak.delegasjoner[i % sak.delegasjoner.length];
    tildeling[spillerId] = delegasjon.id;
  });
  return tildeling;
}

function tomtForslag(sak: Sak): Record<string, ForslagState | null> {
  const f: Record<string, ForslagState | null> = {};
  for (const d of sak.delegasjoner) f[d.id] = null;
  return f;
}

/** Starter forhandlingsfasen: nullstiller målere og forslag, går til runde 0. */
export function startForhandling(state: OktState, sak: Sak): OktState {
  return {
    ...state,
    fase: "forhandling",
    rundeIdx: 0,
    forslag: tomtForslag(sak),
    meter: { ...START_METER },
  };
}

/** En elev foreslår et standpunkt for sin delegasjon i gjeldende runde. */
export function foreslaOpsjon(state: OktState, sak: Sak, delegasjonId: string, spillerId: string, opsjonId: string): OktState {
  if (state.fase !== "forhandling") return state;
  const eksisterende = state.forslag[delegasjonId];
  if (eksisterende?.last) return state; // allerede låst denne runden
  const runde = sak.runder[state.rundeIdx];
  if (!runde || !runde.opsjoner.some((o) => o.id === opsjonId)) return state;
  const forslag: ForslagState = { valgtOpsjonId: opsjonId, forslattAv: spillerId, bekreftetAv: [spillerId], last: false };
  return { ...state, forslag: { ...state.forslag, [delegasjonId]: forslag } };
}

/**
 * Et ANNET medlem av delegasjonen bekrefter det foreslåtte standpunktet. Når to
 * ulike spillere har bekreftet, låses forslaget. Runden avsluttes automatisk når
 * alle delegasjoner har låst.
 */
export function bekreftForslag(state: OktState, sak: Sak, delegasjonId: string, spillerId: string): OktState {
  if (state.fase !== "forhandling") return state;
  const f = state.forslag[delegasjonId];
  if (!f || f.last) return state;
  if (f.bekreftetAv.includes(spillerId)) return state; // idempotent - samme spiller teller ikke to ganger
  const bekreftetAv = [...f.bekreftetAv, spillerId];
  const nyttForslag: ForslagState = { ...f, bekreftetAv, last: bekreftetAv.length >= 2 };
  const nyState = { ...state, forslag: { ...state.forslag, [delegasjonId]: nyttForslag } };
  return forsokAvslutteRunde(nyState, sak, false);
}

function finnOpsjon(sak: Sak, rundeIdx: number, opsjonId: string) {
  return sak.runder[rundeIdx]?.opsjoner.find((o) => o.id === opsjonId) ?? null;
}

/**
 * Avslutter runden hvis alle delegasjoner har låst (tving=false), eller uansett
 * (tving=true - lærerens sikkerhetsventil). Ulåste delegasjoner får en
 * "uenighet"-straff i stedet for et valgt standpunkt.
 */
export function forsokAvslutteRunde(state: OktState, sak: Sak, tving: boolean): OktState {
  if (state.fase !== "forhandling") return state;
  const alleLast = sak.delegasjoner.every((d) => state.forslag[d.id]?.last);
  if (!alleLast && !tving) return state;

  const valg: RundeHistorikk["valg"] = {};
  let delta: Meter = { klima: 0, okonomi: 0, tillit: 0 };
  for (const d of sak.delegasjoner) {
    const f = state.forslag[d.id];
    if (f?.last) {
      const opsjon = finnOpsjon(sak, state.rundeIdx, f.valgtOpsjonId);
      if (opsjon) {
        valg[d.id] = { opsjonId: opsjon.id, ambisjonsniva: opsjon.ambisjonsniva };
        const ad = AMBISJON_DELTA[opsjon.ambisjonsniva];
        delta = { klima: delta.klima + ad.klima, okonomi: delta.okonomi + ad.okonomi, tillit: delta.tillit + ad.tillit };
        continue;
      }
    }
    valg[d.id] = null;
    delta = { klima: delta.klima + UENIGHET_DELTA.klima, okonomi: delta.okonomi + UENIGHET_DELTA.okonomi, tillit: delta.tillit + UENIGHET_DELTA.tillit };
  }

  const nyMeter: Meter = {
    klima: klemm(state.meter.klima + delta.klima),
    okonomi: klemm(state.meter.okonomi + delta.okonomi),
    tillit: klemm(state.meter.tillit + delta.tillit),
  };
  const rundeHistorikk = [...state.rundeHistorikk, { rundeIdx: state.rundeIdx, valg }];
  const nesteRundeIdx = state.rundeIdx + 1;

  if (nesteRundeIdx < sak.runder.length) {
    return { ...state, meter: nyMeter, rundeHistorikk, rundeIdx: nesteRundeIdx, forslag: tomtForslag(sak) };
  }
  const utfallstekst =
    nyMeter.tillit >= 65
      ? "Delegasjonene fant sammen om en ambisiøs, tillitsbyggende avtale."
      : nyMeter.tillit >= 40
        ? "En skjør avtale ble inngått, men tilliten mellom landene er fortsatt lav."
        : "Forhandlingene endte i stor uenighet - lite ble oppnådd denne gangen.";
  return { ...state, meter: nyMeter, rundeHistorikk, fase: "refleksjon", resultat: { meter: nyMeter, utfallstekst } };
}

/** Lagrer en elevs individuelle refleksjonstekst. Går til resultat når alle har levert. */
export function skrivRefleksjon(state: OktState, spillerId: string, tekst: string, alleSpillerIder: string[]): OktState {
  if (state.fase !== "refleksjon") return state;
  const refleksjoner = { ...state.refleksjoner, [spillerId]: tekst.trim().slice(0, 1000) };
  const alleLevert = alleSpillerIder.every((id) => Object.prototype.hasOwnProperty.call(refleksjoner, id));
  if (!alleLevert) return { ...state, refleksjoner };
  return { ...state, refleksjoner, fase: "resultat" };
}

/** Markerer resultatet som lagret til klassens base - hindrer dobbeltskriving ved dobbeltklikk. */
export function merkBaseLagret(state: OktState): { state: OktState; allerede: boolean } {
  if (state.baseLagret) return { state, allerede: true };
  return { state: { ...state, baseLagret: true }, allerede: false };
}

export function lesState(json: Prisma.JsonValue, sakId: string): OktState {
  const s = (json ?? {}) as Partial<OktState>;
  return { ...tomOkt(sakId), ...s };
}

/** Leser og oppdaterer en økt med optimistisk låsing (samme mønster som de to andre spillene). */
export async function oppdaterOkt<T>(
  oktId: string,
  endre: (s: OktState, sak: Sak) => { state: OktState; resultat?: T }
): Promise<{ state: OktState; resultat?: T } | null> {
  for (let forsok = 0; forsok < 6; forsok++) {
    const okt = await prisma.samfunnOkt.findUnique({ where: { id: oktId } });
    if (!okt) return null;
    const sak = hentSak(okt.sakId);
    if (!sak) return null;
    const gammel = lesState(okt.state, okt.sakId);
    const { state, resultat } = endre(gammel, sak);
    if (state === gammel) return { state, resultat };
    const r = await prisma.samfunnOkt.updateMany({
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
