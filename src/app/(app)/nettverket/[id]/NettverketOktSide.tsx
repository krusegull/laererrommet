"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Trash2, UserX, Play, Flag, Save } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";

interface Spiller {
  id: string;
  navn: string;
  rolle: string | null;
  rolleNavn: string | null;
  aktiv: boolean;
}
interface Fremgang {
  oppgaveIdx: number;
  feil: number;
  funnSett: boolean;
  klar: boolean;
}
interface Status {
  id: string;
  kode: string;
  sakId: string;
  sakTittel: string;
  status: "lobby" | "spill" | "slutt";
  antallRoller: number;
  spillere: Spiller[];
  fase: "venter" | "oppgaver" | "lagsjekk" | "beslutning" | "resultat";
  fremgang: Record<string, Fremgang>;
  lagsjekkForsok: number;
  resultat: { tillit: number; okonomi: number; miljo: number; utfall: string; beslutningTittel: string } | null;
  baseLagret: boolean;
  base: { tillit: number; okonomi: number; miljo: number; saker: { sakId: string; beslutningTittel: string; dato: string }[] } | null;
}

const FASE_LABEL: Record<Status["fase"], string> = {
  venter: "Venter på start",
  oppgaver: "Løser fagoppgaver",
  lagsjekk: "Lagsjekk",
  beslutning: "Tar en felles beslutning",
  resultat: "Ferdig",
};

function Meter({ label, verdi, farge }: { label: string; verdi: number; farge: string }) {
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

export function NettverketOktSide({ id }: { id: string }) {
  const [v, setV] = useState<Status | null>(null);
  const [feil, setFeil] = useState<string | null>(null);
  const [handler, setHandler] = useState(false);

  const hent = useCallback(async () => {
    const r = await fetch(`/api/nettverket/${id}`, { cache: "no-store" }).catch(() => null);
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
    const r = await fetch(`/api/nettverket/${id}`, {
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

  const joinUrl = typeof window !== "undefined" ? `${window.location.origin}/koble-til?kode=${v.kode}` : "";
  const klareAntall = Object.values(v.fremgang).filter((f) => f.klar).length;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <Link href="/nettverket" className="flex items-center gap-1 text-sm opacity-70 hover:opacity-100">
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
          Elevene går til <b>{typeof window !== "undefined" ? window.location.origin : ""}/koble-til</b> og
          skriver inn koden
        </p>
        {v.status === "lobby" && joinUrl && <p className="mt-1 break-all text-xs opacity-50">{joinUrl}</p>}
      </div>

      <Card className="p-5">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-semibold">
            Spillere ({v.spillere.length} / {v.antallRoller})
          </h2>
          {v.status === "lobby" && (
            <Button size="sm" onClick={() => handling("start")} disabled={handler || v.spillere.length !== v.antallRoller}>
              <Play size={14} className="mr-1" /> Start økta
            </Button>
          )}
          {v.status === "spill" && <span className="text-sm font-medium text-primary">{FASE_LABEL[v.fase]}</span>}
        </div>
        {v.spillere.length === 0 ? (
          <p className="text-sm opacity-60">Ingen har blitt med ennå.</p>
        ) : (
          <div className="grid gap-2 sm:grid-cols-2">
            {v.spillere.map((s) => {
              const f = v.fremgang[s.id];
              return (
                <div key={s.id} className="flex items-center justify-between rounded-button border border-line px-3 py-2">
                  <div>
                    <p className="font-medium">
                      {s.navn} {!s.aktiv && v.status === "spill" && <span className="text-xs text-error">(borte)</span>}
                    </p>
                    {s.rolleNavn && <p className="text-xs opacity-60">{s.rolleNavn}</p>}
                    {f && v.fase === "oppgaver" && (
                      <p className="text-xs opacity-70">
                        {f.funnSett ? "✅ Fant sitt nøkkelfunn" : `Oppgave ${f.oppgaveIdx + 1}`}
                        {f.klar && " · klar"}
                      </p>
                    )}
                  </div>
                  {v.status === "lobby" && (
                    <button
                      type="button"
                      onClick={() => handling("kast", { spillerId: s.id })}
                      className="text-foreground/40 hover:text-error"
                      aria-label={"Fjern " + s.navn}
                    >
                      <UserX size={16} />
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </Card>

      {v.status === "spill" && v.fase === "oppgaver" && (
        <Card className="p-5 text-center text-sm opacity-80">
          {klareAntall} / {v.spillere.length} er klare. Beslutningsfasen åpnes når alle har funnet sitt nøkkelfunn
          og en felles lagsjekk er bestått.
        </Card>
      )}

      {v.status === "spill" && v.fase === "lagsjekk" && (
        <Card className="p-5 text-center text-sm opacity-80">
          Gruppa svarer på en felles lagsjekk for å bekrefte at funnene er delt muntlig.
          {v.lagsjekkForsok > 0 && ` Forsøk ${v.lagsjekkForsok} gjennomført.`}
        </Card>
      )}

      {v.resultat && (
        <Card className="space-y-4 p-5">
          <h2 className="flex items-center gap-2 font-semibold">
            <Flag size={16} /> Resultat: {v.resultat.beslutningTittel}
          </h2>
          <p className="text-sm">{v.resultat.utfall}</p>
          <div className="space-y-2 rounded-button bg-background-subtle p-3">
            <p className="text-xs font-medium uppercase tracking-wide opacity-60">Effekt denne saken</p>
            <p className="text-sm">
              Tillit {v.resultat.tillit >= 0 ? "+" : ""}
              {v.resultat.tillit} · Økonomi {v.resultat.okonomi >= 0 ? "+" : ""}
              {v.resultat.okonomi} · Miljø {v.resultat.miljo >= 0 ? "+" : ""}
              {v.resultat.miljo}
            </p>
          </div>
          {v.base ? (
            v.baseLagret ? (
              <p className="text-sm font-medium text-success">✅ Lagret til klassens base</p>
            ) : (
              <Button size="sm" variant="secondary" onClick={() => handling("skrivTilBase")} disabled={handler}>
                <Save size={14} className="mr-1" /> Lagre til klassens base
              </Button>
            )
          ) : (
            <p className="text-xs opacity-60">Denne økta er ikke knyttet til en klasse, så resultatet lagres ikke videre.</p>
          )}
        </Card>
      )}

      {v.base && (
        <Card className="space-y-3 p-5">
          <h2 className="font-semibold">Klassens base</h2>
          <Meter label="Tillit" verdi={v.base.tillit} farge="#7b6ef2" />
          <Meter label="Økonomi" verdi={v.base.okonomi} farge="#f6c35a" />
          <Meter label="Miljø" verdi={v.base.miljo} farge="#3aa35b" />
          {v.base.saker.length > 0 && (
            <div className="mt-2 text-xs opacity-60">
              {v.base.saker.length} sak(er) løst: {v.base.saker.map((s) => s.beslutningTittel).join(", ")}
            </div>
          )}
        </Card>
      )}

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
