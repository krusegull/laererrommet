"use client";

import { useCallback, useEffect, useRef, useState } from "react";

type DelegasjonInfo = { id: string; navn: string; ikon: string; farge: string; dossier: string };
type Meter = { klima: number; okonomi: number; tillit: number };
type HistorikkRad = {
  rundeIdx: number;
  sporsmal: string;
  valg: Record<string, { opsjonTekst: string; ambisjonsniva: string } | null>;
};
type Visning = {
  status: "lobby" | "spill" | "slutt";
  sakTittel: string;
  sakIkon: string;
  navn: string;
  naa: number;
  medlemmer?: string[];
  fase?: "venter" | "forhandling" | "refleksjon" | "resultat";
  delegasjon?: DelegasjonInfo | null;
  rundeIdx?: number;
  antallRunder?: number;
  sporsmal?: string;
  opsjoner?: { id: string; tekst: string }[];
  mittForslag?: { valgtOpsjonId: string; antallBekreftet: number; jegHarBekreftet: boolean; last: boolean } | null;
  andreStatus?: { navn: string; ikon: string; last: boolean }[];
  meter?: Meter;
  historikk?: HistorikkRad[];
  minRefleksjon?: string | null;
  antallLevert?: number;
  resultat?: { meter: Meter; utfallstekst: string };
};

const NOKKEL = "forhandling_token";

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

export default function DelegasjonSide() {
  const [token, setToken] = useState<string | null>(null);
  const [klar, setKlar] = useState(false);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- tilsiktet: henting ved montering
    setToken(lesToken()); setKlar(true);
  }, []);
  if (!klar) return <div className="min-h-screen bg-[#0a1a1c]" />;
  return (
    <div className="min-h-screen bg-gradient-to-b from-[#0f2528] to-[#081315] text-[#eafff6]">
      {token ? (
        <Forhandling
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
    const r = await fetch("/api/forhandling/bli-med", {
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
        <div className="text-7xl">🌍</div>
        <h1 className="mt-2 text-5xl font-black text-emerald-300">FORHANDLINGSBORDET</h1>
        <p className="mt-1 opacity-75">Bli enige med delegasjonen din - ingen kan forhandle alene</p>
      </div>
      <input
        inputMode="numeric"
        autoComplete="off"
        placeholder="Kode (6 siffer)"
        value={kode}
        onChange={(e) => setKode(e.target.value.replace(/\D/g, "").slice(0, 6))}
        className="rounded-2xl border-2 border-emerald-200/30 bg-black/30 px-5 py-4 text-center text-3xl font-black tracking-[.3em] outline-none focus:border-emerald-300"
      />
      <input
        autoComplete="given-name"
        placeholder="Fornavnet ditt"
        maxLength={20}
        value={navn}
        onChange={(e) => setNavn(e.target.value)}
        className="rounded-2xl border-2 border-emerald-200/30 bg-black/30 px-5 py-4 text-center text-2xl font-bold outline-none focus:border-emerald-300"
      />
      <button
        disabled={laster || kode.length !== 6 || navn.trim().length < 2}
        className="rounded-2xl bg-emerald-500 px-5 py-4 text-xl font-black text-black transition-opacity disabled:opacity-40"
      >
        {laster ? "Kobler til …" : "Bli med! 🌍"}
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
          <div className="text-sm font-black text-emerald-300">{v.sakTittel}</div>
          <div className="text-xs opacity-70">{v.navn}</div>
        </div>
      </div>
      {v.delegasjon && (
        <span className="rounded-full px-3 py-1 text-xs font-black" style={{ background: v.delegasjon.farge }}>
          {v.delegasjon.ikon} {v.delegasjon.navn}
        </span>
      )}
    </div>
  );
}

function HistorikkRadVisning({ h }: { h: HistorikkRad }) {
  return (
    <div className="rounded-xl border border-white/10 bg-white/5 p-3 text-sm">
      <p className="text-xs font-bold uppercase tracking-wide opacity-60">{h.sporsmal}</p>
      {Object.entries(h.valg).map(([delegasjonId, v]) => (
        <p key={delegasjonId} className="mt-1 text-xs opacity-80">
          {v ? `${v.opsjonTekst}` : "Ingen enighet - uenighet registrert"}
        </p>
      ))}
    </div>
  );
}

function Forhandling({ token, ut }: { token: string; ut: () => void }) {
  const [v, setV] = useState<Visning | null>(null);
  const [refleksjonTekst, setRefleksjonTekst] = useState("");
  const [sender, setSender] = useState(false);
  const forrigeRunde = useRef<number>(-1);

  const hent = useCallback(async () => {
    const r = await fetch(`/api/forhandling/spiller?token=${encodeURIComponent(token)}`, { cache: "no-store" }).catch(() => null);
    if (!r) return;
    if (r.status === 404) return ut();
    setV((await r.json()) as Visning);
  }, [token, ut]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- tilsiktet: henting ved montering / tilbakestilling ved ny runde
    hent();
    const t = setInterval(hent, 1500);
    return () => clearInterval(t);
  }, [hent]);

  useEffect(() => {
    if (v?.rundeIdx !== undefined && v.rundeIdx !== forrigeRunde.current) {
      forrigeRunde.current = v.rundeIdx;
    }
  }, [v?.rundeIdx]);

  async function send(handling: string, body: Record<string, unknown> = {}) {
    setSender(true);
    await fetch("/api/forhandling/spiller", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token, handling, ...body }),
    });
    setSender(false);
    hent();
  }

  async function foreslaOpsjon(opsjonId: string) {
    await send("foreslaOpsjon", { opsjonId });
  }
  async function bekreftForslag() {
    await send("bekreftForslag");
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
          <p className="opacity-80">Vent mens læreren starter forhandlingen og fordeler delegasjonene.</p>
        </div>
      </div>
    );
  }

  const fase = v.fase;

  if (fase === "venter" || !v.delegasjon) {
    return (
      <div className="flex min-h-screen flex-col">
        <Toppfelt v={v} />
        <div className="flex flex-1 items-center justify-center text-xl opacity-70">Venter på delegasjonsfordeling …</div>
      </div>
    );
  }

  if (fase === "forhandling") {
    const f = v.mittForslag;
    return (
      <div className="flex min-h-screen flex-col">
        <Toppfelt v={v} />
        <div className="mx-auto w-full max-w-xl flex-1 space-y-4 px-5 py-6">
          <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
            <p className="text-sm opacity-80">{v.delegasjon.dossier}</p>
          </div>

          <div className="rounded-2xl border border-emerald-400/30 bg-emerald-400/10 p-4 text-center">
            <p className="text-xs font-bold uppercase tracking-wide text-emerald-300">
              Runde {(v.rundeIdx ?? 0) + 1} av {v.antallRunder}
            </p>
            <p className="mt-1 text-lg font-semibold">{v.sporsmal}</p>
          </div>

          {!f && (
            <div className="space-y-2">
              {v.opsjoner?.map((o) => (
                <button
                  key={o.id}
                  onClick={() => foreslaOpsjon(o.id)}
                  disabled={sender}
                  className="w-full rounded-xl border-2 border-white/15 bg-white/5 px-4 py-3 text-left font-medium transition-colors hover:border-emerald-300 disabled:opacity-40"
                >
                  {o.tekst}
                </button>
              ))}
              <p className="text-center text-xs opacity-60">
                Snakk sammen i delegasjonen og foreslå det standpunktet dere vil fremme.
              </p>
            </div>
          )}

          {f && !f.last && (
            <div className="space-y-3 rounded-2xl border-2 border-amber-400/40 bg-amber-400/10 p-5 text-center">
              <p className="text-xs font-black uppercase tracking-wide text-amber-300">Foreslått standpunkt</p>
              <p className="text-lg font-semibold">{v.opsjoner?.find((o) => o.id === f.valgtOpsjonId)?.tekst}</p>
              {f.jegHarBekreftet ? (
                <p className="text-sm opacity-80">
                  Du har bekreftet dette. Venter på at ET ANNET medlem av delegasjonen også bekrefter ({f.antallBekreftet}/2) …
                </p>
              ) : (
                <>
                  <p className="text-sm opacity-80">Er dere enige? Et ANNET medlem enn den som foreslo må bekrefte.</p>
                  <button
                    onClick={bekreftForslag}
                    disabled={sender}
                    className="w-full rounded-2xl bg-amber-500 px-5 py-3 text-lg font-black text-black disabled:opacity-40"
                  >
                    Bekreft dette standpunktet ✅
                  </button>
                </>
              )}
            </div>
          )}

          {f && f.last && (
            <div className="rounded-2xl border-2 border-emerald-400/40 bg-emerald-400/10 p-5 text-center">
              <p className="font-bold text-emerald-300">Standpunktet er låst! 🔒</p>
              <p className="mt-2 text-sm opacity-80">Venter på de andre delegasjonene …</p>
            </div>
          )}

          {v.andreStatus && v.andreStatus.length > 0 && (
            <div className="flex flex-wrap justify-center gap-2 pt-2">
              {v.andreStatus.map((a) => (
                <span
                  key={a.navn}
                  className={`rounded-full px-3 py-1 text-xs font-bold ${a.last ? "bg-emerald-500/30 text-emerald-200" : "bg-white/10 opacity-60"}`}
                >
                  {a.last ? "✅" : "⏳"} {a.ikon} {a.navn}
                </span>
              ))}
            </div>
          )}

          {v.meter && (
            <div className="rounded-xl border border-white/10 bg-white/5 p-3 text-center text-xs opacity-70">
              Klima {v.meter.klima} · Økonomi {v.meter.okonomi} · Tillit {v.meter.tillit}
            </div>
          )}

          {v.historikk && v.historikk.length > 0 && (
            <div className="space-y-2">
              <p className="text-xs font-bold uppercase tracking-wide opacity-50">Tidligere runder</p>
              {v.historikk.map((h, i) => (
                <HistorikkRadVisning key={i} h={h} />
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
          {v.minRefleksjon ? (
            <div className="rounded-2xl border border-emerald-400/40 bg-emerald-400/10 p-5 text-center">
              <p className="font-bold text-emerald-300">Refleksjonen din er levert ✅</p>
              <p className="mt-2 text-sm opacity-80">Venter på resten av gruppa ({v.antallLevert}/{v.medlemmer?.length ?? "?"}) …</p>
            </div>
          ) : (
            <div className="space-y-3 rounded-2xl border border-white/10 bg-white/5 p-5">
              <p className="text-sm opacity-80">
                Hvilket standpunkt var vanskeligst å bli enige om i din delegasjon, og hvorfor? Eller: hvordan ville
                forhandlingen sett annerledes ut om du representerte en annen delegasjon?
              </p>
              <textarea
                value={refleksjonTekst}
                onChange={(e) => setRefleksjonTekst(e.target.value)}
                rows={5}
                placeholder="Skriv refleksjonen din her …"
                className="w-full rounded-xl border border-white/15 bg-black/30 px-3 py-2 text-sm placeholder:opacity-50 focus:border-emerald-300 focus:outline-none"
              />
              <button
                onClick={skrivRefleksjon}
                disabled={refleksjonTekst.trim().length < 5 || sender}
                className="w-full rounded-2xl bg-emerald-500 px-5 py-3 text-lg font-black text-black disabled:opacity-40"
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
        <h2 className="text-3xl font-black text-emerald-300">Forhandlingen er over</h2>
        <p className="text-lg">{v.resultat?.utfallstekst}</p>
        {v.resultat && (
          <div className="rounded-2xl border border-white/10 bg-white/5 p-4 text-sm">
            Klima {v.resultat.meter.klima} · Økonomi {v.resultat.meter.okonomi} · Tillit {v.resultat.meter.tillit}
          </div>
        )}
        {v.minRefleksjon && <p className="rounded-xl bg-white/5 p-3 text-sm italic opacity-80">«{v.minRefleksjon}»</p>}
        <p className="opacity-70">Se på lærerens skjerm for hele klassens resultat.</p>
        <button onClick={ut} className="mt-6 rounded-xl bg-white/10 px-5 py-2 text-sm">
          Logg ut av økta
        </button>
      </div>
    </div>
  );
}
