"use client";

import { useCallback, useEffect, useRef, useState } from "react";

type Lag = "a" | "b";
type HandKort = { id: string; tekst: string; appellform: "etos" | "patos" | "logos" };
type AvsloertKort = {
  kortId: string;
  tekst: string;
  appellform: "etos" | "patos" | "logos";
  gyldig: boolean;
  feilslutning: string | null;
  forklaring: string;
  lag: Lag;
  fallittKall: { spillerId: string; valgtNavn: string; riktig: boolean } | null;
};
type Resultat = { vinnerLag: Lag | "uavgjort"; poengA: number; poengB: number };
type Visning = {
  status: "lobby" | "spill" | "slutt";
  sakTittel: string;
  sakIkon: string;
  navn: string;
  naa: number;
  medlemmer?: string[];
  fase?: "venter" | "duell" | "refleksjon" | "resultat";
  lag?: Lag | null;
  poeng?: { a: number; b: number };
  pastand?: string;
  erMinSpilletur?: boolean;
  hand?: HandKort[];
  motstanderAntallKort?: number;
  ventendeKort?: HandKort | null;
  feilslutningsalternativer?: string[] | null;
  historie?: AvsloertKort[];
  minRefleksjon?: string | null;
  antallLevert?: number;
  antallSpillere?: number;
  resultat?: Resultat;
};

const NOKKEL = "retorikk_token";
const APPELL_IKON: Record<string, string> = { etos: "🏛️", patos: "❤️", logos: "🧠" };
const APPELL_NAVN: Record<string, string> = { etos: "Etos", patos: "Patos", logos: "Logos" };

function egenFane() {
  try {
    return new URLSearchParams(window.location.search).has("fane");
  } catch {
    return false;
  }
}
function lager(): Storage | null {
  try {
    return egenFane() ? sessionStorage : localStorage;
  } catch {
    return null;
  }
}
function lesToken() {
  try {
    return lager()?.getItem(NOKKEL) ?? null;
  } catch {
    return null;
  }
}

export default function DuellSide() {
  const [token, setToken] = useState<string | null>(null);
  const [klar, setKlar] = useState(false);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- tilsiktet: henting ved montering
    setToken(lesToken()); setKlar(true);
  }, []);
  if (!klar) return <div className="min-h-screen bg-[#190f14]" />;
  return (
    <div className="min-h-screen bg-gradient-to-b from-[#2b141d] to-[#140a0e] text-[#fff2f0]">
      {token ? (
        <Duell
          token={token}
          ut={() => {
            try {
              lager()?.removeItem(NOKKEL);
            } catch {}
            setToken(null);
          }}
        />
      ) : (
        <BliMed ferdig={(t) => setToken(t)} />
      )}
    </div>
  );
}

function BliMed({ ferdig }: { ferdig: (t: string) => void }) {
  const [kode, setKode] = useState("");
  const [navn, setNavn] = useState("");
  const [feilmelding, setFeilmelding] = useState<string | null>(null);
  const [laster, setLaster] = useState(false);

  useEffect(() => {
    const k = new URLSearchParams(window.location.search).get("kode");
    // eslint-disable-next-line react-hooks/set-state-in-effect -- tilsiktet: henting ved montering
    if (k) setKode(k.replace(/\D/g, "").slice(0, 6));
  }, []);

  async function send(e: React.FormEvent) {
    e.preventDefault();
    setLaster(true);
    setFeilmelding(null);
    const r = await fetch("/api/retorikk/bli-med", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ kode, navn }),
    });
    const d = await r.json().catch(() => ({}));
    setLaster(false);
    if (!r.ok) return setFeilmelding(d.error ?? "Noe gikk galt");
    try {
      lager()?.setItem(NOKKEL, d.token);
    } catch {}
    ferdig(d.token);
  }

  return (
    <form onSubmit={send} className="mx-auto flex min-h-screen max-w-md flex-col justify-center gap-5 px-6">
      <div className="text-center">
        <div className="text-7xl">⚔️</div>
        <h1 className="mt-2 text-5xl font-black text-rose-300">RETORIKKDUELLEN</h1>
        <p className="mt-1 opacity-75">Spill kort, avslør feilslutninger - og pass dere for et feil fallitt-kall</p>
      </div>
      <input
        inputMode="numeric"
        autoComplete="off"
        placeholder="Kode (6 siffer)"
        value={kode}
        onChange={(e) => setKode(e.target.value.replace(/\D/g, "").slice(0, 6))}
        className="rounded-2xl border-2 border-rose-200/30 bg-black/30 px-5 py-4 text-center text-3xl font-black tracking-[.3em] outline-none focus:border-rose-300"
      />
      <input
        autoComplete="given-name"
        placeholder="Fornavnet ditt"
        maxLength={20}
        value={navn}
        onChange={(e) => setNavn(e.target.value)}
        className="rounded-2xl border-2 border-rose-200/30 bg-black/30 px-5 py-4 text-center text-2xl font-bold outline-none focus:border-rose-300"
      />
      <button
        disabled={laster || kode.length !== 6 || navn.trim().length < 2}
        className="rounded-2xl bg-rose-500 px-5 py-4 text-xl font-black text-white transition-opacity disabled:opacity-40"
      >
        {laster ? "Kobler til …" : "Bli med! ⚔️"}
      </button>
      {feilmelding && <p className="text-center font-bold text-red-300">{feilmelding}</p>}
      <p className="text-center text-xs opacity-60">Bare fornavnet ditt vises. Det slettes automatisk etter økta.</p>
    </form>
  );
}

function Toppfelt({ v }: { v: Visning }) {
  return (
    <div className="flex items-center justify-between gap-3 border-b border-white/10 px-4 py-3">
      <div className="flex items-center gap-2">
        <span className="text-2xl">{v.sakIkon}</span>
        <div>
          <div className="text-sm font-black text-rose-300">{v.sakTittel}</div>
          <div className="text-xs opacity-70">{v.navn}</div>
        </div>
      </div>
      {v.lag && (
        <span className="rounded-full bg-white/10 px-3 py-1 text-xs font-black">Lag {v.lag.toUpperCase()}</span>
      )}
    </div>
  );
}

function KortKnapp({ k, valgt, onClick }: { k: HandKort; valgt: boolean; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className="w-full rounded-xl border-2 px-4 py-3 text-left transition-colors"
      style={{
        borderColor: valgt ? "#fb7185" : "rgba(255,255,255,.12)",
        background: valgt ? "rgba(251,113,133,.15)" : "rgba(255,255,255,.04)",
      }}
    >
      <span className="mr-2">{APPELL_IKON[k.appellform]}</span>
      <span className="text-xs font-bold uppercase tracking-wide opacity-60">{APPELL_NAVN[k.appellform]}</span>
      <p className="mt-1 font-medium leading-snug">{k.tekst}</p>
    </button>
  );
}

function HistorieRad({ h }: { h: AvsloertKort }) {
  return (
    <div className="rounded-xl border border-white/10 bg-white/5 p-3 text-sm">
      <p className="text-xs font-bold uppercase tracking-wide opacity-60">
        Lag {h.lag.toUpperCase()} · {APPELL_IKON[h.appellform]} {APPELL_NAVN[h.appellform]}
      </p>
      <p className="mt-1">{h.tekst}</p>
      <p className="mt-1 text-xs opacity-70">
        {h.gyldig ? "✅ Holdbart argument" : `⚠️ Feilslutning: ${h.feilslutning}`}
        {h.fallittKall && (h.fallittKall.riktig ? " · motstanderen kalte riktig!" : " · motstanderen kalte feil")}
      </p>
      <p className="mt-1 text-xs italic opacity-60">{h.forklaring}</p>
    </div>
  );
}

function Duell({ token, ut }: { token: string; ut: () => void }) {
  const [v, setV] = useState<Visning | null>(null);
  const [valgtKort, setValgtKort] = useState<string | null>(null);
  const [valgtFeilslutning, setValgtFeilslutning] = useState("");
  const [refleksjonTekst, setRefleksjonTekst] = useState("");
  const [sender, setSender] = useState(false);
  const forrigeFase = useRef<string>("");

  const hent = useCallback(async () => {
    const r = await fetch(`/api/retorikk/spiller?token=${encodeURIComponent(token)}`, { cache: "no-store" }).catch(() => null);
    if (!r) return;
    if (r.status === 404) return ut();
    setV((await r.json()) as Visning);
  }, [token, ut]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- tilsiktet: henting ved montering / tilbakestilling ved ny fase
    hent();
    const t = setInterval(hent, 1500);
    return () => clearInterval(t);
  }, [hent]);

  useEffect(() => {
    if (v?.fase && v.fase !== forrigeFase.current) {
      forrigeFase.current = v.fase;
      setValgtKort(null);
      setValgtFeilslutning("");
    }
  }, [v?.fase]);

  async function send(handling: string, body: Record<string, unknown> = {}) {
    setSender(true);
    await fetch("/api/retorikk/spiller", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token, handling, ...body }),
    });
    setSender(false);
    hent();
  }

  async function spillKort() {
    if (!valgtKort) return;
    await send("spillKort", { kortId: valgtKort });
    setValgtKort(null);
  }
  async function laStaa() {
    await send("laStaa");
  }
  async function fallittKall() {
    if (!valgtFeilslutning) return;
    await send("fallittKall", { valgtNavn: valgtFeilslutning });
    setValgtFeilslutning("");
  }
  async function skrivRefleksjon() {
    if (refleksjonTekst.trim().length < 5) return;
    await send("skrivRefleksjon", { tekst: refleksjonTekst });
  }

  if (!v) return <div className="flex min-h-screen items-center justify-center text-xl opacity-70">Kobler til …</div>;

  if (v.status === "lobby") {
    return (
      <div className="flex min-h-screen flex-col">
        <Toppfelt v={v} />
        <div className="flex flex-1 flex-col items-center justify-center gap-4 px-6 text-center">
          <div className="text-6xl">⏳</div>
          <h2 className="text-3xl font-black">Du er med, {v.navn}!</h2>
          {v.medlemmer && v.medlemmer.length > 0 && (
            <div className="flex flex-wrap justify-center gap-2">
              {v.medlemmer.map((m) => (
                <span key={m} className="rounded-full bg-white/10 px-3 py-1 font-bold">
                  {m}
                </span>
              ))}
            </div>
          )}
          <p className="opacity-80">Vent mens læreren starter duellen og fordeler lagene.</p>
        </div>
      </div>
    );
  }

  const fase = v.fase;

  if (fase === "venter" || !v.lag) {
    return (
      <div className="flex min-h-screen flex-col">
        <Toppfelt v={v} />
        <div className="flex flex-1 items-center justify-center text-xl opacity-70">Venter på lagfordeling …</div>
      </div>
    );
  }

  if (fase === "duell") {
    return (
      <div className="flex min-h-screen flex-col">
        <Toppfelt v={v} />
        <div className="mx-auto w-full max-w-xl flex-1 space-y-4 px-5 py-6">
          <div className="rounded-2xl border border-white/10 bg-white/5 p-4 text-center">
            <p className="text-xs font-bold uppercase tracking-wide opacity-60">Påstanden</p>
            <p className="mt-1 font-semibold">«{v.pastand}»</p>
            <p className="mt-2 text-lg font-black">
              Lag A {v.poeng?.a} - {v.poeng?.b} Lag B
            </p>
          </div>

          {v.ventendeKort ? (
            <div className="space-y-3 rounded-2xl border-2 border-amber-400/40 bg-amber-400/10 p-5">
              <p className="text-xs font-black uppercase tracking-wide text-amber-300">Motstanderen spilte</p>
              <p className="text-lg font-semibold leading-snug">
                {APPELL_IKON[v.ventendeKort.appellform]} {v.ventendeKort.tekst}
              </p>
              <p className="text-sm opacity-80">Inneholder dette en feilslutning? Dere kan la det stå, eller gjøre et fallitt-kall.</p>
              <button
                onClick={laStaa}
                disabled={sender}
                className="w-full rounded-2xl bg-white/10 px-5 py-3 text-lg font-black disabled:opacity-40"
              >
                La stå
              </button>
              <div className="space-y-2">
                <select
                  value={valgtFeilslutning}
                  onChange={(e) => setValgtFeilslutning(e.target.value)}
                  className="w-full rounded-xl border border-white/15 bg-black/30 px-3 py-3 text-sm"
                >
                  <option value="">Velg feilslutning for fallitt-kall …</option>
                  {v.feilslutningsalternativer?.map((f) => (
                    <option key={f} value={f}>
                      {f}
                    </option>
                  ))}
                </select>
                <button
                  onClick={fallittKall}
                  disabled={!valgtFeilslutning || sender}
                  className="w-full rounded-2xl bg-amber-500 px-5 py-3 text-lg font-black text-black disabled:opacity-40"
                >
                  Fallitt-kall! ⚠️
                </button>
              </div>
            </div>
          ) : v.erMinSpilletur ? (
            <div className="space-y-3 rounded-2xl border border-white/10 bg-white/5 p-5">
              <p className="text-xs font-bold uppercase tracking-wide text-rose-300">Deres tur - spill et kort</p>
              <div className="space-y-2">
                {v.hand?.map((k) => (
                  <KortKnapp key={k.id} k={k} valgt={valgtKort === k.id} onClick={() => setValgtKort(k.id)} />
                ))}
              </div>
              <button
                onClick={spillKort}
                disabled={!valgtKort || sender}
                className="w-full rounded-2xl bg-rose-500 px-5 py-3 text-lg font-black text-white disabled:opacity-40"
              >
                Spill kortet
              </button>
            </div>
          ) : (
            <div className="rounded-2xl border border-white/10 bg-white/5 p-5 text-center opacity-70">
              <p>Venter på motstanderlaget …</p>
              <p className="mt-1 text-xs">Deres hånd: {v.hand?.length ?? 0} kort · motstanderens hånd: {v.motstanderAntallKort} kort</p>
            </div>
          )}

          {v.historie && v.historie.length > 0 && (
            <div className="space-y-2">
              <p className="text-xs font-bold uppercase tracking-wide opacity-50">Spilte kort</p>
              {v.historie.slice(-3).reverse().map((h, i) => (
                <HistorieRad key={i} h={h} />
              ))}
            </div>
          )}
        </div>
      </div>
    );
  }

  if (fase === "refleksjon") {
    return (
      <div className="flex min-h-screen flex-col">
        <Toppfelt v={v} />
        <div className="mx-auto w-full max-w-xl flex-1 space-y-4 px-5 py-6">
          <p className="text-center text-lg font-black">
            Lag A {v.poeng?.a} - {v.poeng?.b} Lag B
          </p>
          {v.minRefleksjon ? (
            <div className="rounded-2xl border border-emerald-400/40 bg-emerald-400/10 p-5 text-center">
              <p className="font-bold text-emerald-300">Refleksjonen din er levert ✅</p>
              <p className="mt-2 text-sm opacity-80">
                Venter på resten av gruppa ({v.antallLevert}/{v.antallSpillere}) …
              </p>
            </div>
          ) : (
            <div className="space-y-3 rounded-2xl border border-white/10 bg-white/5 p-5">
              <p className="text-sm opacity-80">
                Hvilket argument i denne duellen var mest overbevisende, og hvorfor? Eller: beskriv en svakhet du
                fant hos motstanderlaget.
              </p>
              <textarea
                value={refleksjonTekst}
                onChange={(e) => setRefleksjonTekst(e.target.value)}
                rows={5}
                placeholder="Skriv refleksjonen din her …"
                className="w-full rounded-xl border border-white/15 bg-black/30 px-3 py-2 text-sm outline-none placeholder:opacity-50 focus:border-rose-300"
              />
              <button
                onClick={skrivRefleksjon}
                disabled={refleksjonTekst.trim().length < 5 || sender}
                className="w-full rounded-2xl bg-rose-500 px-5 py-3 text-lg font-black text-white disabled:opacity-40"
              >
                Lever refleksjon
              </button>
            </div>
          )}
        </div>
      </div>
    );
  }

  // resultat
  return (
    <div className="flex min-h-screen flex-col">
      <Toppfelt v={v} />
      <div className="mx-auto w-full max-w-xl flex-1 space-y-4 px-5 py-6 text-center">
        <div className="text-6xl">🏁</div>
        <h2 className="text-3xl font-black text-rose-300">
          {v.resultat?.vinnerLag === "uavgjort" ? "Uavgjort!" : `Lag ${v.resultat?.vinnerLag.toUpperCase()} vant!`}
        </h2>
        <p className="text-lg">
          Lag A {v.resultat?.poengA} - {v.resultat?.poengB} Lag B
        </p>
        {v.minRefleksjon && <p className="rounded-xl bg-white/5 p-3 text-sm italic opacity-80">«{v.minRefleksjon}»</p>}
        <p className="opacity-70">Se på lærerens skjerm for hele klassens resultat.</p>
        <button onClick={ut} className="mt-6 rounded-xl bg-white/10 px-5 py-2 text-sm">
          Logg ut av økta
        </button>
      </div>
    </div>
  );
}
