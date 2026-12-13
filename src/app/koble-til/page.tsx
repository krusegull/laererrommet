"use client";

import { useCallback, useEffect, useRef, useState } from "react";

type Rolle = { id: string; navn: string; fag: string; ikon: string; farge: string; briefing: string };
type Oppgave = { idx: number; antall: number; q: string; o: string[] };
type Beslutning = { id: string; tittel: string; beskrivelse: string };
type Resultat = { tillit: number; okonomi: number; miljo: number; utfall: string; beslutningTittel: string };
type Visning = {
  status: "lobby" | "spill" | "slutt";
  sakTittel: string;
  sakIkon: string;
  navn: string;
  naa: number;
  medlemmer?: string[];
  fase?: "venter" | "oppgaver" | "lagsjekk" | "beslutning" | "resultat";
  rolle?: Rolle | null;
  andreKlare?: { navn: string; klar: boolean }[];
  klar?: boolean;
  funn?: string | null;
  oppgave?: Oppgave | null;
  lagsjekk?: { q: string; o: string[] } | null;
  svart?: boolean;
  sisteForsokFeilet?: boolean;
  antallSvart?: number;
  antallSpillere?: number;
  beslutninger?: Beslutning[];
  resultat?: Resultat;
  begrunnelse?: string;
};

const NOKKEL = "nettverket_token";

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

export default function KobleTilSide() {
  const [token, setToken] = useState<string | null>(null);
  const [klar, setKlar] = useState(false);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- tilsiktet: henting ved montering
    setToken(lesToken()); setKlar(true);
  }, []);
  if (!klar) return <div className="min-h-screen bg-[#14101f]" />;
  return (
    <div className="min-h-screen bg-gradient-to-b from-[#1a1530] to-[#0d0a18] text-[#f4f2ff]">
      {token ? (
        <Spill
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
    const r = await fetch("/api/nettverket/bli-med", {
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
        <div className="text-7xl">🔗</div>
        <h1 className="mt-2 text-5xl font-black text-indigo-300">NETTVERKET</h1>
        <p className="mt-1 opacity-75">Samarbeidsoppdrag - dere må dele det dere vet</p>
      </div>
      <input
        inputMode="numeric"
        autoComplete="off"
        placeholder="Kode (6 siffer)"
        value={kode}
        onChange={(e) => setKode(e.target.value.replace(/\D/g, "").slice(0, 6))}
        className="rounded-2xl border-2 border-indigo-200/30 bg-black/30 px-5 py-4 text-center text-3xl font-black tracking-[.3em] outline-none focus:border-indigo-300"
      />
      <input
        autoComplete="given-name"
        placeholder="Fornavnet ditt"
        maxLength={20}
        value={navn}
        onChange={(e) => setNavn(e.target.value)}
        className="rounded-2xl border-2 border-indigo-200/30 bg-black/30 px-5 py-4 text-center text-2xl font-bold outline-none focus:border-indigo-300"
      />
      <button
        disabled={laster || kode.length !== 6 || navn.trim().length < 2}
        className="rounded-2xl bg-indigo-500 px-5 py-4 text-xl font-black text-white transition-opacity disabled:opacity-40"
      >
        {laster ? "Kobler til …" : "Bli med! 🔗"}
      </button>
      {feilmelding && <p className="text-center font-bold text-red-400">{feilmelding}</p>}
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
          <div className="text-sm font-black text-indigo-300">{v.sakTittel}</div>
          <div className="text-xs opacity-70">{v.navn}</div>
        </div>
      </div>
      {v.rolle && (
        <span className="rounded-full px-3 py-1 text-xs font-black" style={{ background: v.rolle.farge }}>
          {v.rolle.ikon} {v.rolle.navn}
        </span>
      )}
    </div>
  );
}

function Spill({ token, ut }: { token: string; ut: () => void }) {
  const [v, setV] = useState<Visning | null>(null);
  const [valgt, setValgt] = useState<number | null>(null);
  const [sender, setSender] = useState(false);
  const [melding, setMelding] = useState<string | null>(null);
  const [begrunnelse, setBegrunnelse] = useState("");
  const forrigeFase = useRef<string>("");

  const hent = useCallback(async () => {
    const r = await fetch(`/api/nettverket/spiller?token=${encodeURIComponent(token)}`, { cache: "no-store" }).catch(() => null);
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
      setValgt(null);
    }
  }, [v?.fase]);

  async function send(handling: string, body: Record<string, unknown> = {}) {
    setSender(true);
    const r = await fetch("/api/nettverket/spiller", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token, handling, ...body }),
    });
    const d = await r.json().catch(() => ({}));
    setSender(false);
    return d;
  }

  async function svarOppgave() {
    if (valgt === null) return;
    const d = await send("svarOppgave", { valg: valgt });
    setValgt(null);
    if (d.hint) {
      setMelding(d.hint);
      setTimeout(() => setMelding(null), 6000);
    }
    hent();
  }

  async function merkKlar() {
    await send("merkKlar");
    hent();
  }

  async function svarLagsjekk() {
    if (valgt === null) return;
    await send("svarLagsjekk", { valg: valgt });
    setValgt(null);
    hent();
  }

  async function leverBeslutning(beslutningId: string) {
    await send("leverBeslutning", { beslutningId, begrunnelse });
    hent();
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
          <p className="opacity-80">Vent mens læreren starter oppdraget.</p>
        </div>
      </div>
    );
  }

  const fase = v.fase;

  if (fase === "venter" || !v.rolle) {
    return (
      <div className="flex min-h-screen flex-col">
        <Toppfelt v={v} />
        <div className="flex flex-1 items-center justify-center text-xl opacity-70">Venter på rollefordeling …</div>
      </div>
    );
  }

  if (fase === "oppgaver") {
    return (
      <div className="flex min-h-screen flex-col">
        <Toppfelt v={v} />
        <div className="mx-auto w-full max-w-xl flex-1 space-y-4 px-5 py-6">
          <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
            <p className="text-sm opacity-80">{v.rolle.briefing}</p>
          </div>

          {v.funn ? (
            <div className="space-y-4 rounded-2xl border-2 border-emerald-400/40 bg-emerald-400/10 p-5">
              <p className="text-xs font-black uppercase tracking-wide text-emerald-300">Ditt nøkkelfunn</p>
              <p className="text-lg font-semibold leading-snug">{v.funn}</p>
              <p className="text-sm opacity-80">
                Fortell de andre dette MUNTLIG - de kan ikke se det selv. Dere trenger alles funn for å ta en god
                beslutning.
              </p>
              {!v.klar && (
                <button
                  onClick={merkKlar}
                  disabled={sender}
                  className="w-full rounded-2xl bg-emerald-500 px-5 py-3 text-lg font-black text-black"
                >
                  Jeg har delt funnet mitt - klar! ✅
                </button>
              )}
              {v.klar && <p className="text-center font-bold text-emerald-300">Venter på resten av gruppa …</p>}
            </div>
          ) : v.oppgave ? (
            <div className="space-y-3 rounded-2xl border border-white/10 bg-white/5 p-5">
              <p className="text-xs font-bold uppercase tracking-wide opacity-60">
                Oppgave {v.oppgave.idx + 1} av {v.oppgave.antall}
              </p>
              <p className="text-xl font-bold leading-snug">{v.oppgave.q}</p>
              <div className="space-y-2">
                {v.oppgave.o.map((opt, i) => (
                  <button
                    key={i}
                    onClick={() => setValgt(i)}
                    className="w-full rounded-xl border-2 px-4 py-3 text-left font-medium transition-colors"
                    style={{
                      borderColor: valgt === i ? "#a78bfa" : "rgba(255,255,255,.12)",
                      background: valgt === i ? "rgba(167,139,250,.15)" : "rgba(255,255,255,.04)",
                    }}
                  >
                    {opt}
                  </button>
                ))}
              </div>
              <button
                onClick={svarOppgave}
                disabled={valgt === null || sender}
                className="w-full rounded-2xl bg-indigo-500 px-5 py-3 text-lg font-black text-white disabled:opacity-40"
              >
                Svar
              </button>
              {melding && (
                <div className="rounded-xl bg-amber-400/15 p-3 text-sm font-medium text-amber-200">💡 {melding}</div>
              )}
            </div>
          ) : null}

          {v.andreKlare && v.andreKlare.length > 0 && (
            <div className="flex flex-wrap justify-center gap-2 pt-2">
              {v.andreKlare.map((a) => (
                <span
                  key={a.navn}
                  className={`rounded-full px-3 py-1 text-xs font-bold ${a.klar ? "bg-emerald-500/30 text-emerald-200" : "bg-white/10 opacity-60"}`}
                >
                  {a.klar ? "✅" : "⏳"} {a.navn}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  }

  if (fase === "lagsjekk") {
    return (
      <div className="flex min-h-screen flex-col">
        <Toppfelt v={v} />
        <div className="mx-auto w-full max-w-xl flex-1 space-y-4 px-5 py-6">
          <div className="rounded-2xl border border-indigo-400/30 bg-indigo-400/10 p-4 text-center">
            <p className="text-sm font-bold text-indigo-200">LAGSJEKK</p>
            <p className="mt-1 text-sm opacity-80">Snakk sammen og svar på dette for å vise at dere har delt funnene.</p>
          </div>
          {v.sisteForsokFeilet && (
            <div className="rounded-xl bg-amber-400/15 p-3 text-center text-sm font-medium text-amber-200">
              Ikke helt - snakk sammen én gang til og prøv igjen.
            </div>
          )}
          {v.lagsjekk ? (
            <div className="space-y-3 rounded-2xl border border-white/10 bg-white/5 p-5">
              <p className="text-xl font-bold leading-snug">{v.lagsjekk.q}</p>
              <div className="space-y-2">
                {v.lagsjekk.o.map((opt, i) => (
                  <button
                    key={i}
                    onClick={() => setValgt(i)}
                    className="w-full rounded-xl border-2 px-4 py-3 text-left font-medium transition-colors"
                    style={{
                      borderColor: valgt === i ? "#a78bfa" : "rgba(255,255,255,.12)",
                      background: valgt === i ? "rgba(167,139,250,.15)" : "rgba(255,255,255,.04)",
                    }}
                  >
                    {opt}
                  </button>
                ))}
              </div>
              <button
                onClick={svarLagsjekk}
                disabled={valgt === null || sender}
                className="w-full rounded-2xl bg-indigo-500 px-5 py-3 text-lg font-black text-white disabled:opacity-40"
              >
                Svar
              </button>
            </div>
          ) : (
            <p className="text-center opacity-70">
              Du har svart ({v.antallSvart}/{v.antallSpillere}). Venter på resten av gruppa …
            </p>
          )}
        </div>
      </div>
    );
  }

  if (fase === "beslutning") {
    return (
      <div className="flex min-h-screen flex-col">
        <Toppfelt v={v} />
        <div className="mx-auto w-full max-w-xl flex-1 space-y-4 px-5 py-6">
          <p className="text-center text-sm opacity-80">
            Dere kjenner nå alle fire funnene. Bli enige om ÉN løsning og send inn sammen.
          </p>
          <div className="space-y-3">
            {v.beslutninger?.map((b) => (
              <button
                key={b.id}
                onClick={() => leverBeslutning(b.id)}
                disabled={sender}
                className="w-full rounded-2xl border-2 border-white/15 bg-white/5 p-4 text-left transition-colors hover:border-indigo-400"
              >
                <p className="text-lg font-black">{b.tittel}</p>
                <p className="mt-1 text-sm opacity-80">{b.beskrivelse}</p>
              </button>
            ))}
          </div>
          <textarea
            value={begrunnelse}
            onChange={(e) => setBegrunnelse(e.target.value)}
            placeholder="Kort begrunnelse (valgfritt) - hvorfor valgte dere dette?"
            rows={3}
            className="w-full rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-sm placeholder:opacity-50 focus:border-indigo-300 focus:outline-none"
          />
          <p className="text-center text-xs opacity-50">Trykk på forslaget dere er enige om for å sende det inn.</p>
        </div>
      </div>
    );
  }

  // resultat
  const r = v.resultat;
  return (
    <div className="flex min-h-screen flex-col">
      <Toppfelt v={v} />
      <div className="mx-auto w-full max-w-xl flex-1 space-y-4 px-5 py-6 text-center">
        <div className="text-6xl">🏁</div>
        <h2 className="text-3xl font-black text-indigo-300">{r?.beslutningTittel}</h2>
        <p className="text-lg">{r?.utfall}</p>
        {v.begrunnelse && <p className="text-sm italic opacity-70">«{v.begrunnelse}»</p>}
        <div className="rounded-2xl border border-white/10 bg-white/5 p-4 text-sm">
          Tillit {r && r.tillit >= 0 ? "+" : ""}
          {r?.tillit} · Økonomi {r && r.okonomi >= 0 ? "+" : ""}
          {r?.okonomi} · Miljø {r && r.miljo >= 0 ? "+" : ""}
          {r?.miljo}
        </div>
        <p className="opacity-70">Se på lærerens skjerm for hele klassens resultat.</p>
        <button onClick={ut} className="mt-6 rounded-xl bg-white/10 px-5 py-2 text-sm">
          Logg ut av økta
        </button>
      </div>
    </div>
  );
}
