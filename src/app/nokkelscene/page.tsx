"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Lock, Check } from "lucide-react";
import { Button } from "@/components/ui/Button";
import {
  RUTE_MAL,
  STEMNINGER,
  VIRKEMIDLER,
  VIRKEMIDDEL_RUTE_INDEKS,
  TEGNEBUDSJETT,
  INSTRUKSBUDSJETT,
  type Rute,
} from "@/lib/tegneserie/motor";
import { SJANGERE } from "@/lib/tegneserie/stil";
import RutePanel from "@/components/tegneserie/RutePanel";
import Avspilling from "@/components/tegneserie/Avspilling";

const NOKKEL = "tegneserie_token";

type Prosjekt = {
  navn: string;
  boktittel: string | null;
  scene: string | null;
  sjanger: string | null;
  ruter: Rute[];
  innlevert: boolean;
  oppdragTittel: string;
  kompetansemaal: string | null;
};

function lesToken() {
  try {
    return localStorage.getItem(NOKKEL);
  } catch {
    return null;
  }
}

export default function NokkelscenePage() {
  const [token, setToken] = useState<string | null>(null);
  const [klar, setKlar] = useState(false);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- tilsiktet: henting ved montering
    setToken(lesToken());
    setKlar(true);
  }, []);
  if (!klar) return <div className="min-h-screen bg-background" />;
  return (
    <div className="min-h-screen bg-background text-foreground">
      {token ? <Editor token={token} /> : <BliMed ferdig={(t) => setToken(t)} />}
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
    const r = await fetch("/api/tegneserie/bli-med", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ kode, navn }),
    });
    const d = await r.json().catch(() => ({}));
    setLaster(false);
    if (!r.ok) return setFeilmelding(d.error ?? "Noe gikk galt");
    try {
      localStorage.setItem(NOKKEL, d.token);
    } catch {}
    ferdig(d.token);
  }

  return (
    <form onSubmit={send} className="mx-auto flex min-h-screen max-w-md flex-col justify-center gap-5 px-6">
      <div className="text-center">
        <h1 className="text-3xl font-bold">Tegneserie av nøkkelscenen</h1>
        <p className="mt-1 text-sm opacity-70">Skriv inn koden du fikk av læreren, og fornavnet ditt.</p>
      </div>
      <input
        inputMode="numeric"
        autoComplete="off"
        placeholder="Kode (6 siffer)"
        value={kode}
        onChange={(e) => setKode(e.target.value.replace(/\D/g, "").slice(0, 6))}
        className="rounded-xl border border-line bg-background px-5 py-4 text-center text-2xl font-bold tracking-[.3em]"
      />
      <input
        autoComplete="given-name"
        placeholder="Fornavnet ditt"
        maxLength={20}
        value={navn}
        onChange={(e) => setNavn(e.target.value)}
        className="rounded-xl border border-line bg-background px-5 py-4 text-center text-xl font-semibold"
      />
      <Button type="submit" disabled={laster || kode.length !== 6 || navn.trim().length < 2} className="w-full">
        {laster ? "Kobler til …" : "Bli med"}
      </Button>
      {feilmelding && <p className="text-center text-sm font-medium text-error">{feilmelding}</p>}
    </form>
  );
}

function Editor({ token }: { token: string }) {
  const [p, setP] = useState<Prosjekt | null>(null);
  const [aktiv, setAktiv] = useState(0);
  const [lagrer, setLagrer] = useState(false);
  const [visHele, setVisHele] = useState(false);
  const senesteRuter = useRef<Rute[]>([]);

  const hent = useCallback(async () => {
    const r = await fetch(`/api/tegneserie/prosjekt?token=${encodeURIComponent(token)}`, { cache: "no-store" });
    if (r.status === 404) {
      try {
        localStorage.removeItem(NOKKEL);
      } catch {}
      window.location.reload();
      return;
    }
    const d = (await r.json()) as Prosjekt;
    senesteRuter.current = d.ruter;
    setP(d);
    if (d.innlevert) setVisHele(true);
  }, [token]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- tilsiktet: henting ved montering
    hent();
  }, [hent]);

  function oppdaterAktivRute(felt: keyof Rute, verdi: string | null) {
    if (!p) return;
    const nyeRuter = p.ruter.map((r, i) => (i === aktiv ? { ...r, [felt]: verdi } : r));
    senesteRuter.current = nyeRuter;
    setP({ ...p, ruter: nyeRuter });
  }

  async function lagreRuter() {
    setLagrer(true);
    const r = await fetch("/api/tegneserie/prosjekt", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token, ruter: senesteRuter.current }),
    });
    const d = await r.json().catch(() => null);
    setLagrer(false);
    if (d && !d.error) setP(d);
  }

  async function oppdaterMeta(felt: "boktittel" | "scene" | "sjanger", verdi: string | null) {
    if (!p) return;
    setP({ ...p, [felt]: verdi });
    await fetch("/api/tegneserie/prosjekt", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token, [felt]: verdi }),
    });
  }

  async function nesteRute() {
    await lagreRuter();
    if (aktiv < RUTE_MAL.length - 1) setAktiv(aktiv + 1);
    else setVisHele(true);
  }

  async function leverInn() {
    await lagreRuter();
    setLagrer(true);
    const r = await fetch("/api/tegneserie/prosjekt", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token, innlevert: true }),
    });
    const d = await r.json().catch(() => null);
    setLagrer(false);
    if (d && !d.error) {
      setP(d);
      setVisHele(true);
    }
  }

  if (!p) return <p className="p-8 text-center text-sm opacity-60">Laster …</p>;

  if (visHele && !p.innlevert) {
    return <HeleTegneserien p={p} onFortsett={() => setVisHele(false)} onLeverInn={leverInn} lagrer={lagrer} />;
  }
  if (p.innlevert) {
    return <HeleTegneserien p={p} onFortsett={null} onLeverInn={null} lagrer={false} />;
  }

  const rute = p.ruter[aktiv];
  const mal = RUTE_MAL[aktiv];
  const farge = STEMNINGER.find((s) => s.id === rute.stemning)?.farge ?? STEMNINGER[1].farge;
  const sjanger = SJANGERE.find((s) => s.id === p.sjanger);

  return (
    <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-medium uppercase tracking-wide opacity-60">{p.oppdragTittel}</p>
          <h1 className="text-xl font-bold">Hei, {p.navn}!</h1>
        </div>
      </div>

      <div className="mb-5 grid gap-3 sm:grid-cols-2">
        <input
          value={p.boktittel ?? ""}
          onChange={(e) => oppdaterMeta("boktittel", e.target.value)}
          placeholder="Hvilken bok leser du?"
          className="rounded-md border border-line bg-background px-3 py-2 text-sm"
        />
        <input
          value={p.scene ?? ""}
          onChange={(e) => oppdaterMeta("scene", e.target.value)}
          placeholder="Hvilken scene har du valgt?"
          className="rounded-md border border-line bg-background px-3 py-2 text-sm"
        />
      </div>

      <div className="mb-6">
        <p className="mb-2 text-sm font-semibold">
          Hva slags bok er det? Velg stilen som passer boka di – det styrer farger og symboler i tegneserien
        </p>
        <div className="flex flex-wrap gap-2">
          {SJANGERE.map((s) => (
            <button
              key={s.id}
              type="button"
              aria-pressed={p.sjanger === s.id}
              onClick={() => oppdaterMeta("sjanger", p.sjanger === s.id ? null : s.id)}
              className={`rounded-full border-2 px-3 py-1.5 text-sm font-medium transition ${
                p.sjanger === s.id ? "border-foreground" : "border-transparent"
              }`}
              style={{ background: s.bg, color: s.id === "biografi" || s.id === "romantikk" || s.id === "hverdag" ? "#2B2420" : "#F5EFE2" }}
            >
              {s.navn}
            </button>
          ))}
        </div>
      </div>

      <div className="mb-6 flex gap-2 overflow-x-auto pb-1">
        {RUTE_MAL.map((m, i) => (
          <button
            key={i}
            type="button"
            onClick={() => setAktiv(i)}
            className={`flex-shrink-0 rounded-xl border px-3 py-2 text-left ${
              i === aktiv ? "border-primary bg-primary/5" : "border-line"
            }`}
          >
            <span className="block text-[10px] font-bold uppercase tracking-wide opacity-60">
              Rute {i + 1}
              {m.pakrevd && " · Påkrevd"}
            </span>
            <span className="block text-sm font-semibold">{m.tittel}</span>
          </button>
        ))}
      </div>

      <div className="flex flex-wrap gap-6">
        <div className="min-w-0 flex-[999_1_480px]">
          <div className="min-h-[280px] overflow-hidden rounded-2xl">
            <RutePanel rute={rute} ruteIndeks={aktiv} sjangerId={p.sjanger} stemningFarge={farge} visEtikett />
          </div>
          <p className="mt-2 text-xs opacity-60">
            Stil: {sjanger ? sjanger.navn : "Velg en bokstil under for å se farger og symboler"}
          </p>
        </div>

        <div className="flex-[1_1_300px] space-y-4">
          {mal.pakrevd && (
            <div className="flex items-start gap-2 rounded-xl border border-line bg-background-subtle p-3">
              <Lock className="mt-0.5 h-4 w-4 flex-shrink-0" aria-hidden="true" />
              <div>
                <p className="text-sm font-semibold">Påkrevd rute</p>
                <p className="text-sm opacity-70">
                  {p.kompetansemaal ?? "Læreren har ikke skrevet noe kompetansemål for dette oppdraget."}
                </p>
              </div>
            </div>
          )}

          <div>
            <p className="mb-2 text-sm font-semibold">Stemning</p>
            <div className="flex flex-wrap gap-2">
              {STEMNINGER.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  aria-label={s.navn}
                  aria-pressed={rute.stemning === s.id}
                  onClick={() => oppdaterAktivRute("stemning", s.id)}
                  className={`h-9 w-9 rounded-lg border-2 ${
                    rute.stemning === s.id ? "border-foreground" : "border-transparent"
                  }`}
                  style={{ background: s.farge }}
                />
              ))}
            </div>
          </div>

          <div>
            <label htmlFor="rutetekst" className="mb-2 block text-sm font-semibold">
              Hva skjer i denne ruta, {mal.hjelpetekst.toLowerCase()}
            </label>
            <textarea
              id="rutetekst"
              rows={4}
              maxLength={TEGNEBUDSJETT}
              value={rute.tekst}
              onChange={(e) => oppdaterAktivRute("tekst", e.target.value)}
              className="w-full rounded-md border border-line bg-background px-3 py-2 text-sm"
            />
            <p className="mt-1 text-xs opacity-60">
              {rute.tekst.length} av {TEGNEBUDSJETT} tegn
            </p>
          </div>

          <div>
            <label htmlFor="bildeinstruks" className="mb-2 block text-sm font-semibold">
              Hvordan skal ruta se ut? Beskriv med egne ord
            </label>
            <textarea
              id="bildeinstruks"
              rows={2}
              maxLength={INSTRUKSBUDSJETT}
              value={rute.bildeinstruks}
              onChange={(e) => oppdaterAktivRute("bildeinstruks", e.target.value)}
              placeholder="F.eks. «en drage flyr over et mørkt slott» eller «detektiven finner et spor i regnet»"
              className="w-full rounded-md border border-line bg-background px-3 py-2 text-sm"
            />
            <p className="mt-1 text-xs opacity-60">
              {rute.bildeinstruks.length} av {INSTRUKSBUDSJETT} tegn – blir til symboler i ruta automatisk
            </p>
          </div>

          <div>
            <p className="mb-2 text-sm font-semibold">
              Hvilket virkemiddel viser ruta?{" "}
              {aktiv !== VIRKEMIDDEL_RUTE_INDEKS && <span className="font-normal opacity-50">(valgfritt her)</span>}
            </p>
            <div className="flex flex-wrap gap-2">
              {VIRKEMIDLER.map((v) => (
                <button
                  key={v}
                  type="button"
                  aria-pressed={rute.virkemiddel === v}
                  onClick={() => oppdaterAktivRute("virkemiddel", rute.virkemiddel === v ? null : v)}
                  className={`rounded-full border px-3 py-1.5 text-sm font-medium ${
                    rute.virkemiddel === v ? "border-primary bg-primary text-white" : "border-line"
                  }`}
                >
                  {v}
                </button>
              ))}
            </div>
          </div>

          <div className="flex gap-2">
            <Button variant="secondary" onClick={lagreRuter} disabled={lagrer} className="flex-1">
              Lagre rute
            </Button>
            <Button onClick={nesteRute} disabled={lagrer} className="flex-1">
              {aktiv < RUTE_MAL.length - 1 ? "Neste rute →" : "Se hele tegneserien"}
            </Button>
          </div>
        </div>
      </div>

      <div className="mt-6">
        <div className="mb-1 flex justify-between text-xs opacity-60">
          <span>
            Rute {aktiv + 1} av {RUTE_MAL.length}
          </span>
          <span>Du kan gå tilbake og endre tidligere ruter når som helst</span>
        </div>
        <div className="h-1.5 rounded-full bg-background-subtle">
          <div
            className="h-full rounded-full bg-primary transition-all"
            style={{ width: `${((aktiv + 1) / RUTE_MAL.length) * 100}%` }}
          />
        </div>
      </div>
    </div>
  );
}

function HeleTegneserien({
  p,
  onFortsett,
  onLeverInn,
  lagrer,
}: {
  p: Prosjekt;
  onFortsett: (() => void) | null;
  onLeverInn: (() => void) | null;
  lagrer: boolean;
}) {
  return (
    <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6">
      <h1 className="text-xl font-bold">
        {p.boktittel ? `Tegneserien din av «${p.boktittel}»` : "Tegneserien din"}
      </h1>
      {p.scene && <p className="mt-1 text-sm opacity-70">Scene: {p.scene}</p>}

      {p.innlevert && (
        <p className="mt-3 flex items-center gap-1.5 text-sm font-medium text-primary">
          <Check className="h-4 w-4" /> Levert inn til læreren
        </p>
      )}

      <Avspilling ruter={p.ruter} sjangerId={p.sjanger} />

      <div className="mt-5 grid gap-3 sm:grid-cols-2 md:grid-cols-3">
        {p.ruter.map((r, i) => {
          const farge = STEMNINGER.find((s) => s.id === r.stemning)?.farge ?? STEMNINGER[1].farge;
          return (
            <div key={i} className="overflow-hidden rounded-2xl">
              <RutePanel rute={r} ruteIndeks={i} sjangerId={p.sjanger} stemningFarge={farge} visEtikett kompakt />
            </div>
          );
        })}
      </div>

      {(onFortsett || onLeverInn) && (
        <div className="mt-5 flex flex-wrap gap-2">
          {onFortsett && (
            <Button variant="secondary" onClick={onFortsett}>
              Fortsett å redigere
            </Button>
          )}
          {onLeverInn && (
            <Button onClick={onLeverInn} disabled={lagrer}>
              {lagrer ? "Leverer …" : "Lever inn til læreren"}
            </Button>
          )}
        </div>
      )}
    </div>
  );
}
