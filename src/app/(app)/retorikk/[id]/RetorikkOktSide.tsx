"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Trash2, UserX, Play, Flag, Save, Swords } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";

interface Spiller {
  id: string;
  navn: string;
  lag: "a" | "b" | null;
  aktiv: boolean;
}
interface Status {
  id: string;
  kode: string;
  sakId: string;
  sakTittel: string;
  pastand: string;
  kompetansemaal: { kode: string; tekst: string }[];
  status: "lobby" | "spill" | "slutt";
  spillere: Spiller[];
  fase: "venter" | "duell" | "refleksjon" | "resultat";
  poeng: { a: number; b: number };
  antallKortIgjen: { a: number; b: number };
  antallRefleksjonerLevert: number;
  antallKall: number;
  antallRiktigeKall: number;
  resultat: { vinnerLag: "a" | "b" | "uavgjort"; poengA: number; poengB: number } | null;
  baseLagret: boolean;
  base: { mestring: number; dueller: { sakId: string; dato: string; poengA: number; poengB: number; vinnerLag: string }[] } | null;
}

const FASE_LABEL: Record<Status["fase"], string> = {
  venter: "Venter på start",
  duell: "Duellen pågår",
  refleksjon: "Skriver individuell refleksjon",
  resultat: "Ferdig",
};

function Meter({ label, verdi, farge }: { label: string; verdi: number; farge: string }) {
  return (
    <div className="flex items-center gap-2 text-sm">
      <span className="w-24 shrink-0 font-medium">{label}</span>
      <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-background-subtle">
        <div className="h-full rounded-full transition-all" style={{ width: `${verdi}%`, background: farge }} />
      </div>
      <span className="w-8 shrink-0 text-right font-semibold">{verdi}</span>
    </div>
  );
}

export function RetorikkOktSide({ id }: { id: string }) {
  const [v, setV] = useState<Status | null>(null);
  const [feil, setFeil] = useState<string | null>(null);
  const [handler, setHandler] = useState(false);

  const hent = useCallback(async () => {
    const r = await fetch(`/api/retorikk/${id}`, { cache: "no-store" }).catch(() => null);
    if (!r || !r.ok) return;
    setV(await r.json());
  }, [id]);

  useEffect(() => {
    hent();
    const t = setInterval(hent, 2000);
    return () => clearInterval(t);
  }, [hent]);

  async function handling(handling: string, body: Record<string, unknown> = {}) {
    setHandler(true);
    setFeil(null);
    const r = await fetch(`/api/retorikk/${id}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ handling, ...body }),
    });
    const d = await r.json().catch(() => ({}));
    setHandler(false);
    if (!r.ok) setFeil(d.error ?? "Noe gikk galt");
    hent();
  }

  if (!v) {
    return <div className="flex min-h-[40vh] items-center justify-center opacity-60">Laster …</div>;
  }

  const joinUrl = typeof window !== "undefined" ? `${window.location.origin}/duell?kode=${v.kode}` : "";
  const lagA = v.spillere.filter((s) => s.lag === "a");
  const lagB = v.spillere.filter((s) => s.lag === "b");
  const ikkeFordelt = v.spillere.filter((s) => !s.lag);
  const kanStarte = v.spillere.length >= 2 && v.spillere.length % 2 === 0;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <Link href="/retorikk" className="flex items-center gap-1 text-sm opacity-70 hover:opacity-100">
          <ArrowLeft size={15} /> Tilbake
        </Link>
        <Button variant="secondary" size="sm" onClick={() => handling("slett")} disabled={handler}>
          <Trash2 size={14} className="mr-1" /> Slett økta
        </Button>
      </div>

      <div className="text-center">
        <p className="text-sm font-medium uppercase tracking-wide opacity-60">{v.sakTittel}</p>
        <h1 className="text-4xl font-black tracking-widest text-primary">{v.kode}</h1>
        <p className="mt-1 text-sm italic opacity-70">«{v.pastand}»</p>
        <p className="mt-1 text-sm opacity-70">
          Elevene går til <b>{typeof window !== "undefined" ? window.location.origin : ""}/duell</b> og skriver
          inn koden
        </p>
        {v.status === "lobby" && joinUrl && <p className="mt-1 break-all text-xs opacity-50">{joinUrl}</p>}
      </div>

      <Card className="p-5">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-semibold">Spillere ({v.spillere.length})</h2>
          {v.status === "lobby" && (
            <Button size="sm" onClick={() => handling("start")} disabled={handler || !kanStarte}>
              <Play size={14} className="mr-1" /> Start duellen
            </Button>
          )}
          {v.status === "spill" && <span className="text-sm font-medium text-primary">{FASE_LABEL[v.fase]}</span>}
        </div>
        {v.spillere.length === 0 ? (
          <p className="text-sm opacity-60">Ingen har blitt med ennå.</p>
        ) : v.status === "lobby" ? (
          <div className="grid gap-2 sm:grid-cols-2">
            {ikkeFordelt.map((s) => (
              <div key={s.id} className="flex items-center justify-between rounded-button border border-line px-3 py-2">
                <p className="font-medium">{s.navn}</p>
                <button
                  type="button"
                  onClick={() => handling("kast", { spillerId: s.id })}
                  className="text-foreground/40 hover:text-error"
                  aria-label={"Fjern " + s.navn}
                >
                  <UserX size={16} />
                </button>
              </div>
            ))}
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <p className="mb-1 text-xs font-semibold uppercase tracking-wide opacity-60">
                Lag A {v.status === "spill" && `· ${v.antallKortIgjen.a} kort igjen`}
              </p>
              {lagA.map((s) => (
                <p key={s.id} className="text-sm">
                  {s.navn} {!s.aktiv && <span className="text-xs text-error">(borte)</span>}
                </p>
              ))}
            </div>
            <div>
              <p className="mb-1 text-xs font-semibold uppercase tracking-wide opacity-60">
                Lag B {v.status === "spill" && `· ${v.antallKortIgjen.b} kort igjen`}
              </p>
              {lagB.map((s) => (
                <p key={s.id} className="text-sm">
                  {s.navn} {!s.aktiv && <span className="text-xs text-error">(borte)</span>}
                </p>
              ))}
            </div>
          </div>
        )}
        {v.status === "lobby" && !kanStarte && v.spillere.length > 0 && (
          <p className="mt-2 text-xs text-error">Trenger et likt antall spillere (minst 2) for å starte.</p>
        )}
      </Card>

      {v.status === "spill" && (v.fase === "duell" || v.fase === "refleksjon") && (
        <Card className="space-y-2 p-5 text-center">
          <p className="flex items-center justify-center gap-2 text-2xl font-black">
            <Swords size={20} className="text-primary" /> Lag A {v.poeng.a} - {v.poeng.b} Lag B
          </p>
          {v.fase === "refleksjon" && (
            <p className="text-sm opacity-70">{v.antallRefleksjonerLevert} / {v.spillere.length} har levert refleksjon</p>
          )}
          {v.antallKall > 0 && (
            <p className="text-xs opacity-60">
              {v.antallRiktigeKall} / {v.antallKall} fallitt-kall har vært treffsikre så langt
            </p>
          )}
        </Card>
      )}

      {v.resultat && (
        <Card className="space-y-4 p-5">
          <h2 className="flex items-center gap-2 font-semibold">
            <Flag size={16} /> Resultat
          </h2>
          <p className="text-center text-2xl font-black">
            Lag A {v.resultat.poengA} - {v.resultat.poengB} Lag B
          </p>
          <p className="text-center text-sm opacity-80">
            {v.resultat.vinnerLag === "uavgjort" ? "Uavgjort!" : `Lag ${v.resultat.vinnerLag.toUpperCase()} vant duellen.`}
          </p>
          {v.base ? (
            v.baseLagret ? (
              <p className="text-center text-sm font-medium text-success">✅ Lagret til klassens base</p>
            ) : (
              <div className="text-center">
                <Button size="sm" variant="secondary" onClick={() => handling("skrivTilBase")} disabled={handler}>
                  <Save size={14} className="mr-1" /> Lagre til klassens base
                </Button>
              </div>
            )
          ) : (
            <p className="text-center text-xs opacity-60">Denne økta er ikke knyttet til en klasse, så resultatet lagres ikke videre.</p>
          )}
        </Card>
      )}

      {v.base && (
        <Card className="space-y-3 p-5">
          <h2 className="font-semibold">Klassens base</h2>
          <Meter label="Mestring" verdi={v.base.mestring} farge="#7b6ef2" />
          {v.base.dueller.length > 0 && (
            <p className="mt-2 text-xs opacity-60">{v.base.dueller.length} duell(er) gjennomført</p>
          )}
        </Card>
      )}

      <Card className="space-y-2 p-4">
        <p className="flex items-center gap-1 text-xs font-semibold uppercase tracking-wide opacity-70">Kompetansemål (LK20)</p>
        <ul className="space-y-1 text-xs opacity-70">
          {v.kompetansemaal.map((k, i) => (
            <li key={i}>
              Norsk ({k.kode}): «{k.tekst}»
            </li>
          ))}
        </ul>
      </Card>

      {feil && <p className="text-center text-sm text-error">{feil}</p>}

      {v.status !== "slutt" ? (
        <div className="text-center">
          <Button variant="ghost" size="sm" onClick={() => handling("avslutt")} disabled={handler}>
            Avslutt økta
          </Button>
        </div>
      ) : (
        <p className="text-center text-sm opacity-60">Økta er avsluttet.</p>
      )}
    </div>
  );
}
