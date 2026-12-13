"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Trash2, UserX, Play, Flag, Save, Lock } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";

interface Spiller {
  id: string;
  navn: string;
  delegasjon: string | null;
  aktiv: boolean;
}
interface Meter {
  klima: number;
  okonomi: number;
  tillit: number;
}
interface Status {
  id: string;
  kode: string;
  sakId: string;
  sakTittel: string;
  delegasjoner: { id: string; navn: string; ikon: string }[];
  kompetansemaal: { kode: string; tekst: string }[];
  status: "lobby" | "spill" | "slutt";
  spillere: Spiller[];
  fase: "venter" | "forhandling" | "refleksjon" | "resultat";
  rundeIdx: number;
  antallRunder: number;
  forslagStatus: Record<string, { antallBekreftet: number; last: boolean }>;
  meter: Meter;
  antallRefleksjonerLevert: number;
  resultat: { meter: Meter; utfallstekst: string } | null;
  baseLagret: boolean;
  base: { klima: number; okonomi: number; tillit: number; forhandlinger: { sakId: string; dato: string; meter: Meter }[] } | null;
}

const FASE_LABEL: Record<Status["fase"], string> = {
  venter: "Venter på start",
  forhandling: "Forhandler",
  refleksjon: "Skriver individuell refleksjon",
  resultat: "Ferdig",
};

function MeterRad({ label, verdi, farge }: { label: string; verdi: number; farge: string }) {
  return (
    <div className="flex items-center gap-2 text-sm">
      <span className="w-20 shrink-0 font-medium">{label}</span>
      <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-background-subtle">
        <div className="h-full rounded-full transition-all" style={{ width: `${verdi}%`, background: farge }} />
      </div>
      <span className="w-8 shrink-0 text-right font-semibold">{verdi}</span>
    </div>
  );
}

export function ForhandlingOktSide({ id }: { id: string }) {
  const [v, setV] = useState<Status | null>(null);
  const [feil, setFeil] = useState<string | null>(null);
  const [handler, setHandler] = useState(false);

  const hent = useCallback(async () => {
    const r = await fetch(`/api/forhandling/${id}`, { cache: "no-store" }).catch(() => null);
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
    const r = await fetch(`/api/forhandling/${id}`, {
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

  const joinUrl = typeof window !== "undefined" ? `${window.location.origin}/delegasjon?kode=${v.kode}` : "";
  const gruppert = v.delegasjoner.map((d) => ({ ...d, medlemmer: v.spillere.filter((s) => s.delegasjon === d.id) }));
  const ikkeFordelt = v.spillere.filter((s) => !s.delegasjon);
  const kanStarte = v.spillere.length >= 6;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <Link href="/forhandling" className="flex items-center gap-1 text-sm opacity-70 hover:opacity-100">
          <ArrowLeft size={15} /> Tilbake
        </Link>
        <Button variant="secondary" size="sm" onClick={() => handling("slett")} disabled={handler}>
          <Trash2 size={14} className="mr-1" /> Slett økta
        </Button>
      </div>

      <div className="text-center">
        <p className="text-sm font-medium uppercase tracking-wide opacity-60">{v.sakTittel}</p>
        <h1 className="text-4xl font-black tracking-widest text-primary">{v.kode}</h1>
        <p className="mt-1 text-sm opacity-70">
          Elevene går til <b>{typeof window !== "undefined" ? window.location.origin : ""}/delegasjon</b> og
          skriver inn koden
        </p>
        {v.status === "lobby" && joinUrl && <p className="mt-1 break-all text-xs opacity-50">{joinUrl}</p>}
      </div>

      <Card className="p-5">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-semibold">Spillere ({v.spillere.length})</h2>
          {v.status === "lobby" && (
            <Button size="sm" onClick={() => handling("start")} disabled={handler || !kanStarte}>
              <Play size={14} className="mr-1" /> Start forhandlingen
            </Button>
          )}
          {v.status === "spill" && (
            <span className="text-sm font-medium text-primary">
              {FASE_LABEL[v.fase]}
              {v.fase === "forhandling" && ` · runde ${v.rundeIdx + 1}/${v.antallRunder}`}
            </span>
          )}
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
          <div className="grid gap-4 sm:grid-cols-3">
            {gruppert.map((d) => (
              <div key={d.id}>
                <p className="mb-1 flex items-center gap-1 text-xs font-semibold uppercase tracking-wide opacity-60">
                  <span>{d.ikon}</span> {d.navn}
                  {v.fase === "forhandling" && v.forslagStatus[d.id]?.last && " ✅"}
                  {v.fase === "forhandling" && !v.forslagStatus[d.id]?.last && v.forslagStatus[d.id]?.antallBekreftet > 0 && ` (${v.forslagStatus[d.id].antallBekreftet}/2 bekreftet)`}
                </p>
                {d.medlemmer.map((s) => (
                  <p key={s.id} className="text-sm">
                    {s.navn} {!s.aktiv && <span className="text-xs text-error">(borte)</span>}
                  </p>
                ))}
              </div>
            ))}
          </div>
        )}
        {v.status === "lobby" && !kanStarte && v.spillere.length > 0 && (
          <p className="mt-2 text-xs text-error">Trenger minst 6 elever (2 pr. delegasjon) for å starte.</p>
        )}
      </Card>

      {v.status === "spill" && v.fase === "forhandling" && (
        <Card className="space-y-3 p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm font-semibold">Runde {v.rundeIdx + 1} av {v.antallRunder}</p>
            <Button size="sm" variant="secondary" onClick={() => handling("lasRunde")} disabled={handler}>
              <Lock size={14} className="mr-1" /> Lås runde
            </Button>
          </div>
          <p className="text-xs opacity-60">
            Bruk «Lås runde» hvis en delegasjon står fast - ulåste delegasjoner får da en «uenighet»-straff i
            stedet for å blokkere resten av klassen.
          </p>
          <MeterRad label="Klima" verdi={v.meter.klima} farge="#3aa35b" />
          <MeterRad label="Økonomi" verdi={v.meter.okonomi} farge="#f6c35a" />
          <MeterRad label="Tillit" verdi={v.meter.tillit} farge="#7b6ef2" />
        </Card>
      )}

      {v.status === "spill" && v.fase === "refleksjon" && (
        <Card className="p-5 text-center text-sm opacity-80">
          {v.antallRefleksjonerLevert} / {v.spillere.length} har levert individuell refleksjon
        </Card>
      )}

      {v.resultat && (
        <Card className="space-y-4 p-5">
          <h2 className="flex items-center gap-2 font-semibold">
            <Flag size={16} /> Resultat
          </h2>
          <p className="text-center text-sm">{v.resultat.utfallstekst}</p>
          <MeterRad label="Klima" verdi={v.resultat.meter.klima} farge="#3aa35b" />
          <MeterRad label="Økonomi" verdi={v.resultat.meter.okonomi} farge="#f6c35a" />
          <MeterRad label="Tillit" verdi={v.resultat.meter.tillit} farge="#7b6ef2" />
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
          <MeterRad label="Klima" verdi={v.base.klima} farge="#3aa35b" />
          <MeterRad label="Økonomi" verdi={v.base.okonomi} farge="#f6c35a" />
          <MeterRad label="Tillit" verdi={v.base.tillit} farge="#7b6ef2" />
          {v.base.forhandlinger.length > 0 && (
            <p className="mt-2 text-xs opacity-60">{v.base.forhandlinger.length} forhandling(er) gjennomført</p>
          )}
        </Card>
      )}

      <Card className="space-y-2 p-4">
        <p className="flex items-center gap-1 text-xs font-semibold uppercase tracking-wide opacity-70">Kompetansemål (LK20)</p>
        <ul className="space-y-1 text-xs opacity-70">
          {v.kompetansemaal.map((k, i) => (
            <li key={i}>
              Samfunnsfag ({k.kode}): «{k.tekst}»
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
