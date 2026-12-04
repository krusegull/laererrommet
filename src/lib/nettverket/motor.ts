/**
 * NETTVERKET - speilet motor-mønster fra src/lib/live/kruttonna.ts: ren,
 * testbar tilstandslogikk + en tynn database-wrapper med optimistisk låsing
 * (samme `versjon`-triks som LiveLag). Ingen bakgrunnsjobber - klienten poller.
 *
 * Kjernemekanikken: hver rolle ser KUN sin egen briefing/oppgaver/funn
 * (håndheves i spiller-API-ets visningsfunksjon, ikke her - denne fila kjenner
 * hele sannheten). Beslutningsfasen åpnes først når ALLE roller har markert
 * seg klare OG gruppa har bestått en felles "lagsjekk" - dette er det som
 * tvinger reell muntlig deling, se docs/nettverket/DECISIONS.md.
 */
import { prisma } from "@/lib/prisma";
import type { Prisma } from "@/generated/prisma/client";
import type { Sak } from "./typer";
import { SAKER } from "./saker";

export type Fase = "venter" | "oppgaver" | "lagsjekk" | "beslutning" | "resultat";

export interface SpillerFremgang {
  oppgaveIdx: number;
  feil: number;
  funnSett: boolean;
  klar: boolean;
}

export interface OktState {
  sakId: string;
  fase: Fase;
  fremgang: Record<string, SpillerFremgang>;
  lagsjekkSvar: Record<string, number>;
  lagsjekkForsok: number;
  lagsjekkLast: boolean | null;
  beslutningValgt: string | null;
  begrunnelse: string;
  levertAv: string | null;
  resultat: { tillit: number; okonomi: number; miljo: number; utfall: string; beslutningTittel: string } | null;
  baseLagret: boolean;
}

export const TOM_FREMGANG: SpillerFremgang = { oppgaveIdx: 0, feil: 0, funnSett: false, klar: false };

export function tomOkt(sakId: string): OktState {
  return {
    sakId,
    fase: "venter",
    fremgang: {},
    lagsjekkSvar: {},
    lagsjekkForsok: 0,
    lagsjekkLast: null,
    beslutningValgt: null,
    begrunnelse: "",
    levertAv: null,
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

/** Fordeler rollene i saken tilfeldig på spillerne (én rolle pr. spiller). Krever nøyaktig like mange spillere som roller. */
export function foreslaRolleTildeling(sak: Sak, spillerIder: string[]): Record<string, string> {
  const roller = stokk(sak.roller.map((r) => r.id));
  const tildeling: Record<string, string> = {};
  spillerIder.forEach((spillerId, i) => {
    if (roller[i]) tildeling[spillerId] = roller[i];
  });
  return tildeling;
}

/** Starter oppgavefasen når rollene er tildelt. */
export function startOppgaver(state: OktState, spillerIder: string[]): OktState {
  const fremgang: Record<string, SpillerFremgang> = {};
  for (const id of spillerIder) fremgang[id] = { ...TOM_FREMGANG };
  return { ...state, fase: "oppgaver", fremgang };
}

/** En elev svarer på sin gjeldende fagoppgave. */
export function svarOppgave(
  state: OktState,
  sak: Sak,
  rolleId: string,
  spillerId: string,
  valgIdx: number
): { state: OktState; riktig: boolean; hint?: string } {
  const rolle = sak.roller.find((r) => r.id === rolleId);
  const f = state.fremgang[spillerId];
  if (!rolle || !f || f.funnSett) return { state, riktig: false };
  const oppgave = rolle.oppgaver[f.oppgaveIdx];
  if (!oppgave) return { state, riktig: false };

  if (valgIdx === oppgave.a) {
    const nesteIdx = f.oppgaveIdx + 1;
    const ferdig = nesteIdx >= rolle.oppgaver.length;
    const nyF: SpillerFremgang = { ...f, oppgaveIdx: nesteIdx, funnSett: ferdig, feil: 0 };
    return { state: { ...state, fremgang: { ...state.fremgang, [spillerId]: nyF } }, riktig: true };
  }
  const nyF: SpillerFremgang = { ...f, feil: f.feil + 1 };
  return { state: { ...state, fremgang: { ...state.fremgang, [spillerId]: nyF } }, riktig: false, hint: oppgave.hint };
}

/** Eleven markerer seg klar etter å ha sett sitt funn. Går videre til lagsjekk når alle er klare. */
export function merkKlar(state: OktState, spillerId: string): OktState {
  const f = state.fremgang[spillerId];
  if (!f || !f.funnSett) return state;
  const fremgang = { ...state.fremgang, [spillerId]: { ...f, klar: true } };
  const alleKlare = Object.values(fremgang).every((x) => x.klar);
  return { ...state, fremgang, fase: alleKlare ? "lagsjekk" : state.fase };
}

/**
 * Lagsjekk: ett felles spørsmål til alle, for å bekrefte at funnene faktisk
 * er delt muntlig. Når alle har svart: minst 3 av 4 riktige åpner
 * beslutningsfasen. Ellers nullstilles svarene og gruppa må snakke sammen
 * igjen før nytt forsøk (aldri straff - bare en ny sjanse).
 */
export function svarLagsjekk(
  state: OktState,
  sak: Sak,
  spillerId: string,
  valgIdx: number,
  antallSpillere: number
): OktState {
  if (state.fase !== "lagsjekk") return state;
  const lagsjekkSvar = { ...state.lagsjekkSvar, [spillerId]: valgIdx };
  if (Object.keys(lagsjekkSvar).length < antallSpillere) {
    return { ...state, lagsjekkSvar };
  }
  const rolleNavn = sak.roller.map((r) => r.navn);
  const riktigIdx = rolleNavn.findIndex((_, i) => sak.roller[i].id === sak.lagsjekk.riktigRolleId);
  const antallRiktige = Object.values(lagsjekkSvar).filter((v) => v === riktigIdx).length;
  const bestaatt = antallRiktige >= Math.max(3, Math.ceil(antallSpillere * 0.6));
  if (bestaatt) {
    return { ...state, lagsjekkSvar, lagsjekkForsok: state.lagsjekkForsok + 1, lagsjekkLast: true, fase: "beslutning" };
  }
  return { ...state, lagsjekkSvar: {}, lagsjekkForsok: state.lagsjekkForsok + 1, lagsjekkLast: false };
}

/** Leverer gruppas felles beslutning. Første innsending låser den for gruppa. */
export function levereBeslutning(
  state: OktState,
  sak: Sak,
  spillerId: string,
  beslutningId: string,
  begrunnelse: string
): OktState {
  if (state.fase !== "beslutning" || state.levertAv) return state;
  const b = sak.beslutninger.find((x) => x.id === beslutningId);
  if (!b) return state;
  return {
    ...state,
    fase: "resultat",
    beslutningValgt: beslutningId,
    begrunnelse: begrunnelse.trim().slice(0, 500),
    levertAv: spillerId,
    resultat: { ...b.konsekvens, utfall: b.utfall, beslutningTittel: b.tittel },
  };
}

/**
 * Markerer saken som lagret til klassens base. Hindrer at et dobbeltklikk
 * (eller et nytt forsøk etter en treg nettverksrespons) på "Lagre til
 * klassens base" skriver konsekvensene inn i Basen to ganger.
 */
export function merkBaseLagret(state: OktState): { state: OktState; allerede: boolean } {
  if (state.baseLagret) return { state, allerede: true };
  return { state: { ...state, baseLagret: true }, allerede: false };
}

export function lesState(json: Prisma.JsonValue, sakId: string): OktState {
  const s = (json ?? {}) as Partial<OktState>;
  return { ...tomOkt(sakId), ...s };
}

/** Leser og oppdaterer en økt med optimistisk låsing (samme mønster som oppdaterLag i kruttonna.ts). */
export async function oppdaterOkt<T>(
  oktId: string,
  endre: (s: OktState, sak: Sak) => { state: OktState; resultat?: T }
): Promise<{ state: OktState; resultat?: T } | null> {
  for (let forsok = 0; forsok < 6; forsok++) {
    const okt = await prisma.nettverkOkt.findUnique({ where: { id: oktId } });
    if (!okt) return null;
    const sak = hentSak(okt.sakId);
    if (!sak) return null;
    const gammel = lesState(okt.state, okt.sakId);
    const { state, resultat } = endre(gammel, sak);
    if (state === gammel) return { state, resultat };
    const r = await prisma.nettverkOkt.updateMany({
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
