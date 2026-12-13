"use client";

import { useRef, useState } from "react";
import { Download, Loader2, Sparkles, Trash2, Upload, Zap } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { FAG } from "@/lib/poeng/fag";
import {
  foreslaFilnavn,
  tellSporsmal,
  type GenKategori,
  type GenSett,
  type GenSpm,
  type LynTier,
} from "@/lib/portal/generateSett";
import { PORTAL_GENERATE_MAX_IMAGES } from "@/lib/validations";

const LYN_TIERS: LynTier[] = ["1", "2", "3", "4", "5"];

export function GenererClient() {
  const [fag, setFag] = useState<string>(FAG[0]);
  const [antallKategorier, setAntallKategorier] = useState(6);
  const [tekst, setTekst] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [bilder, setBilder] = useState<File[]>([]);
  const [rettigheter, setRettigheter] = useState(false);
  const [laster, setLaster] = useState(false);
  const [feil, setFeil] = useState<string | null>(null);
  const [sett, setSett] = useState<GenSett | null>(null);
  const [visLyn, setVisLyn] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const bilderInputRef = useRef<HTMLInputElement>(null);

  const harInnhold = tekst.trim().length > 0 || file !== null || bilder.length > 0;

  async function generer() {
    if (!harInnhold) {
      setFeil("Last opp en fil, bilder, eller lim inn tekst først.");
      return;
    }
    if (!rettigheter) {
      setFeil("Du må bekrefte at du har rett til å bruke dette innholdet.");
      return;
    }
    setLaster(true);
    setFeil(null);
    setSett(null);
    try {
      const body = new FormData();
      body.set("fag", fag);
      body.set("antallKategorier", String(antallKategorier));
      body.set("rightsConfirmed", "true");
      if (tekst.trim()) body.set("text", tekst.trim());
      if (file) body.set("file", file);
      for (const b of bilder) body.append("images", b);

      const res = await fetch("/api/portal/generer", { method: "POST", body });
      const data = await res.json();
      if (!res.ok) {
        setFeil(data.error ?? "Noe gikk galt. Prøv igjen.");
        return;
      }
      setSett(data.sett);
    } catch {
      setFeil("Klarte ikke å nå serveren. Prøv igjen.");
    } finally {
      setLaster(false);
    }
  }

  function oppdaterKategori(i: number, patch: Partial<GenKategori>) {
    if (!sett) return;
    const kat = sett.kat.map((k, idx) => (idx === i ? { ...k, ...patch } : k));
    setSett({ ...sett, kat });
  }

  function fjernKategori(i: number) {
    if (!sett) return;
    setSett({ ...sett, kat: sett.kat.filter((_, idx) => idx !== i) });
  }

  function oppdaterSpm(katIndex: number, spmIndex: number, patch: Partial<GenSpm>) {
    if (!sett) return;
    const kat = sett.kat.map((k, idx) => {
      if (idx !== katIndex) return k;
      const q = k.q.map((s, si) => (si === spmIndex ? { ...s, ...patch } : s));
      return { ...k, q };
    });
    setSett({ ...sett, kat });
  }

  function fjernSpm(katIndex: number, spmIndex: number) {
    if (!sett) return;
    const kat = sett.kat.map((k, idx) => (idx === katIndex ? { ...k, q: k.q.filter((_, si) => si !== spmIndex) } : k));
    setSett({ ...sett, kat });
  }

  function oppdaterLynSpm(tier: LynTier, spmIndex: number, patch: Partial<GenSpm>) {
    if (!sett) return;
    const list = sett.lyn[tier].map((s, si) => (si === spmIndex ? { ...s, ...patch } : s));
    setSett({ ...sett, lyn: { ...sett.lyn, [tier]: list } });
  }

  function fjernLynSpm(tier: LynTier, spmIndex: number) {
    if (!sett) return;
    setSett({ ...sett, lyn: { ...sett.lyn, [tier]: sett.lyn[tier].filter((_, si) => si !== spmIndex) } });
  }

  function lastNed() {
    if (!sett) return;
    const blob = new Blob([JSON.stringify(sett, null, 1)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = foreslaFilnavn(sett.tittel);
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="flex flex-col gap-4">
      {!sett && (
        <Card>
          <div className="flex flex-col gap-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="flex flex-col gap-1.5 text-sm">
                <span className="font-medium text-foreground">Fag</span>
                <select
                  value={fag}
                  onChange={(e) => setFag(e.target.value)}
                  className="rounded-button border border-line bg-background px-3 py-2 text-sm text-foreground"
                >
                  {FAG.map((f) => (
                    <option key={f} value={f}>
                      {f}
                    </option>
                  ))}
                </select>
              </label>
              <label className="flex flex-col gap-1.5 text-sm">
                <span className="font-medium text-foreground">Antall kategorier</span>
                <input
                  type="number"
                  min={3}
                  max={8}
                  value={antallKategorier}
                  onChange={(e) => setAntallKategorier(Number(e.target.value))}
                  className="rounded-button border border-line bg-background px-3 py-2 text-sm text-foreground"
                />
              </label>
            </div>

            <label className="flex flex-col gap-1.5 text-sm">
              <span className="font-medium text-foreground">Lim inn tekst (valgfritt)</span>
              <textarea
                value={tekst}
                onChange={(e) => setTekst(e.target.value)}
                rows={6}
                placeholder="Lim inn artikkelen, teksten fra boka, eller annet fagstoff spørsmålene skal bygge på."
                className="rounded-button border border-line bg-background px-3 py-2 text-sm text-foreground"
              />
            </label>

            <div className="flex flex-wrap gap-3">
              <label className="flex cursor-pointer items-center gap-1.5 rounded-button border border-line px-3 py-2 text-sm font-medium text-foreground hover:border-primary hover:bg-background-subtle">
                <Upload size={14} />
                {file ? file.name : "Last opp .pdf/.docx/.txt"}
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".pdf,.docx,.txt,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,text/plain"
                  className="hidden"
                  onChange={(e) => setFile(e.target.files?.[0] ?? null)}
                />
              </label>
              {file && (
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => {
                    setFile(null);
                    if (fileInputRef.current) fileInputRef.current.value = "";
                  }}
                >
                  Fjern fil
                </Button>
              )}

              <label className="flex cursor-pointer items-center gap-1.5 rounded-button border border-line px-3 py-2 text-sm font-medium text-foreground hover:border-primary hover:bg-background-subtle">
                <Upload size={14} />
                {bilder.length > 0
                  ? `${bilder.length} bilde(r) valgt`
                  : `Ta/last opp enkeltbilder av boksider (maks ${PORTAL_GENERATE_MAX_IMAGES})`}
                <input
                  ref={bilderInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  multiple
                  className="hidden"
                  onChange={(e) => setBilder(Array.from(e.target.files ?? []).slice(0, PORTAL_GENERATE_MAX_IMAGES))}
                />
              </label>
              {bilder.length > 0 && (
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => {
                    setBilder([]);
                    if (bilderInputRef.current) bilderInputRef.current.value = "";
                  }}
                >
                  Fjern bilder
                </Button>
              )}
            </div>
            <p className="text-xs text-foreground/50">
              Et helt kapittel? Skann/fotografer sidene til ÉN samlet PDF (f.eks. med Notater, Adobe Scan e.l.) og
              last den opp som fil over - det fungerer selv uten tekstlag i PDF-en. Enkeltbilder passer best til et
              kortere utdrag.
            </p>

            <label className="flex items-start gap-2 text-sm text-foreground/80">
              <input
                type="checkbox"
                checked={rettigheter}
                onChange={(e) => setRettigheter(e.target.checked)}
                className="mt-0.5"
              />
              Jeg bekrefter at jeg har rett til å bruke dette innholdet (eget materiale, eller lærebok/kilde jeg har
              lov til å lage undervisningsspørsmål ut fra til egen klasse).
            </label>

            {feil && <p className="text-sm text-error">{feil}</p>}

            <Button onClick={generer} disabled={laster} className="self-start">
              {laster ? (
                <>
                  <Loader2 size={14} className="animate-spin" /> Genererer...
                </>
              ) : (
                <>
                  <Sparkles size={14} /> Generer spørsmålssett
                </>
              )}
            </Button>
            <p className="text-xs text-foreground/50">
              Ingenting lagres på en server - innholdet brukes kun til å generere spørsmålene, og du laster selv ned
              resultatet som en fil når du er fornøyd.
            </p>
          </div>
        </Card>
      )}

      {sett && (
        <>
          <Card>
            <div className="flex flex-col gap-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-semibold text-foreground">Se gjennom før du laster ned</h2>
                <Badge variant="neutral">{tellSporsmal(sett)} spørsmål totalt</Badge>
              </div>
              <label className="flex flex-col gap-1 text-sm">
                <span className="font-medium text-foreground">Tittel</span>
                <input
                  value={sett.tittel}
                  onChange={(e) => setSett({ ...sett, tittel: e.target.value })}
                  className="rounded-button border border-line bg-background px-3 py-2 text-sm text-foreground"
                />
              </label>
              <label className="flex flex-col gap-1 text-sm">
                <span className="font-medium text-foreground">Undertittel</span>
                <input
                  value={sett.under}
                  onChange={(e) => setSett({ ...sett, under: e.target.value })}
                  className="rounded-button border border-line bg-background px-3 py-2 text-sm text-foreground"
                />
              </label>
              <p className="text-xs text-foreground/50">
                Gå gjennom spørsmålene under - fjern eller rett opp alt som ikke stemmer. KI-en kan ta feil; du vet
                best hva klassen faktisk har hatt om.
              </p>
            </div>
          </Card>

          {sett.kat.map((kat, ki) => (
            <Card key={ki}>
              <div className="flex flex-col gap-3">
                <div className="flex items-center gap-2">
                  <span className="text-lg">{kat.e}</span>
                  <input
                    value={kat.n}
                    onChange={(e) => oppdaterKategori(ki, { n: e.target.value })}
                    className="flex-1 rounded-button border border-line bg-background px-2 py-1 text-sm font-semibold text-foreground"
                  />
                  <button
                    type="button"
                    onClick={() => fjernKategori(ki)}
                    className="rounded-button p-1.5 text-foreground/40 hover:bg-error/10 hover:text-error"
                    title="Fjern hele kategorien"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
                <div className="flex flex-col gap-3">
                  {kat.q.map((spm, si) => (
                    <SpmEditor
                      key={si}
                      niva={si + 1}
                      spm={spm}
                      onChange={(patch) => oppdaterSpm(ki, si, patch)}
                      onFjern={() => fjernSpm(ki, si)}
                    />
                  ))}
                </div>
              </div>
            </Card>
          ))}

          <Card>
            <button
              type="button"
              onClick={() => setVisLyn(!visLyn)}
              className="flex w-full items-center justify-between text-left"
            >
              <span className="flex items-center gap-2 font-semibold text-foreground">
                <Zap size={15} className="text-primary" /> Lynrunde ({LYN_TIERS.reduce((s, t) => s + sett.lyn[t].length, 0)}{" "}
                spørsmål)
              </span>
              <span className="text-xs text-foreground/50">{visLyn ? "Skjul" : "Vis"}</span>
            </button>
            {visLyn && (
              <div className="mt-4 flex flex-col gap-5">
                {LYN_TIERS.map((tier) => (
                  <div key={tier} className="flex flex-col gap-3">
                    <h3 className="text-sm font-semibold text-foreground/70">Nivå {tier}</h3>
                    {sett.lyn[tier].map((spm, si) => (
                      <SpmEditor
                        key={si}
                        spm={spm}
                        onChange={(patch) => oppdaterLynSpm(tier, si, patch)}
                        onFjern={() => fjernLynSpm(tier, si)}
                      />
                    ))}
                    {sett.lyn[tier].length === 0 && (
                      <p className="text-xs text-foreground/40">Ingen spørsmål på dette nivået.</p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </Card>

          <div className="flex flex-wrap items-center gap-3">
            <Button onClick={lastNed}>
              <Download size={14} /> Last ned spørsmålssett (.json)
            </Button>
            <Button variant="ghost" onClick={() => setSett(null)}>
              Lag et nytt sett
            </Button>
          </div>
          <p className="text-xs text-foreground/50">
            Åpne en konkurranse i Læringsportalen (fra samme fag er enklest), trykk «📥 Hent inn sett», og velg filen
            du nettopp lastet ned. Spørsmålene legges da inn i den konkurransen i din nettleser.
          </p>
        </>
      )}
    </div>
  );
}

function SpmEditor({
  niva,
  spm,
  onChange,
  onFjern,
}: {
  niva?: number;
  spm: GenSpm;
  onChange: (patch: Partial<GenSpm>) => void;
  onFjern: () => void;
}) {
  return (
    <div className="rounded-button border border-line p-3">
      <div className="flex items-start gap-2">
        <div className="flex-1 flex flex-col gap-2">
          <div className="flex items-center gap-2">
            {niva !== undefined && <Badge variant="neutral">{niva * 100}p</Badge>}
            <input
              value={spm.q}
              onChange={(e) => onChange({ q: e.target.value })}
              className="flex-1 rounded-button border border-line bg-background px-2 py-1 text-sm text-foreground"
              placeholder="Spørsmålstekst"
            />
          </div>
          <div className="grid gap-1.5 sm:grid-cols-2">
            {spm.o.map((opt, oi) => (
              <label key={oi} className="flex items-center gap-1.5 text-sm">
                <input
                  type="radio"
                  checked={spm.a === oi}
                  onChange={() => onChange({ a: oi })}
                  title="Riktig svar"
                />
                <input
                  value={opt}
                  onChange={(e) => {
                    const o = spm.o.map((v, idx) => (idx === oi ? e.target.value : v));
                    onChange({ o });
                  }}
                  className={
                    "flex-1 rounded-button border px-2 py-1 text-sm text-foreground " +
                    (spm.a === oi ? "border-success bg-success/5" : "border-line bg-background")
                  }
                />
              </label>
            ))}
          </div>
          <input
            value={spm.w}
            onChange={(e) => onChange({ w: e.target.value })}
            placeholder="Forklaring som vises etter svar"
            className="rounded-button border border-line bg-background px-2 py-1 text-xs text-foreground/70"
          />
        </div>
        <button
          type="button"
          onClick={onFjern}
          className="rounded-button p-1.5 text-foreground/40 hover:bg-error/10 hover:text-error"
          title="Fjern spørsmålet"
        >
          <Trash2 size={14} />
        </button>
      </div>
    </div>
  );
}
