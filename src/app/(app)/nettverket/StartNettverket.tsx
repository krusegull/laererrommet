"use client";

import { useEffect, useState } from "react";
import { Network, Users, Droplets, MonitorPlay, GraduationCap } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { VANNKRISEN } from "@/lib/nettverket/saker/vannkrisen";

const SAKER = [
  {
    id: "vannkrisen",
    tittel: "Vannkrisen",
    ikon: "💧",
    fag: "Matematikk · Naturfag · Samfunnsfag · Norsk",
    beskrivelse:
      "Byens vannforsyning er truet. 4 elever får hver sin rolle og hver sin unike informasjon - ingen kan løse saken alene.",
    antallRoller: 4,
    kompetansemaal: VANNKRISEN.roller.map((r) => ({ fag: r.fag, ...r.kompetansemaal })),
  },
];

export function StartNettverket() {
  const [sakId, setSakId] = useState(SAKER[0].id);
  const [klasser, setKlasser] = useState<{ id: string; name: string }[]>([]);
  const [classProfileId, setClassProfileId] = useState<string>("");
  const [laster, setLaster] = useState(false);
  const [feil, setFeil] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/nettverket")
      .then((r) => r.json())
      .then((d) => setKlasser(d.klasser ?? []))
      .catch(() => {});
  }, []);

  async function start() {
    setLaster(true);
    setFeil(null);
    const r = await fetch("/api/nettverket", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ sakId, classProfileId: classProfileId || null }),
    });
    const d = await r.json().catch(() => ({}));
    if (!r.ok) {
      setFeil(d.error ?? "Noe gikk galt");
      setLaster(false);
      return;
    }
    window.location.href = `/nettverket/${d.id}`;
  }

  const sak = SAKER.find((s) => s.id === sakId)!;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="flex items-center gap-2 text-2xl font-bold">
          <Network className="h-7 w-7 text-primary" /> Nettverket
        </h1>
        <p className="mt-1 text-sm opacity-80">
          Samarbeidsoppdrag der elevene sitter på hver sin del av informasjonen. Ingen enkeltelev kan løse saken
          alene - de må snakke sammen. Elevene blir med på egne enheter med kode og fornavn, ingen konto trengs.
        </p>
      </div>

      <Card className="space-y-3 p-5">
        <h2 className="font-semibold">Velg sak</h2>
        <div className="grid gap-3 sm:grid-cols-2">
          {SAKER.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setSakId(s.id)}
              className={`rounded-button border p-4 text-left transition-colors ${
                sakId === s.id ? "border-primary bg-primary/5" : "border-line hover:border-primary/50"
              }`}
            >
              <div className="flex items-center gap-2 text-lg font-semibold">
                <span>{s.ikon}</span> {s.tittel}
              </div>
              <p className="mt-1 text-xs font-medium uppercase tracking-wide opacity-60">{s.fag}</p>
              <p className="mt-2 text-sm opacity-80">{s.beskrivelse}</p>
              <p className="mt-2 flex items-center gap-1 text-xs font-semibold text-primary">
                <Users size={13} /> {s.antallRoller} elever
              </p>
            </button>
          ))}
        </div>
        <div className="rounded-button border border-line bg-background-subtle p-3">
          <p className="mb-2 flex items-center gap-1 text-xs font-semibold uppercase tracking-wide opacity-70">
            <GraduationCap className="h-3.5 w-3.5" /> Kompetansemål denne saken berører (LK20, gjeldende læreplan)
          </p>
          <ul className="space-y-1.5 text-xs">
            {sak.kompetansemaal.map((k, i) => (
              <li key={i} className="opacity-80">
                <span className="font-semibold">
                  {k.fag} ({k.kode}):
                </span>{" "}
                «{k.tekst}»
              </li>
            ))}
          </ul>
          <p className="mt-2 text-[11px] opacity-50">
            Hver elevrolle løser fagoppgaver knyttet til ett av disse målene - se rollenes briefing for detaljer.
          </p>
        </div>
      </Card>

      <Card className="space-y-4 p-5">
        <label className="block text-sm">
          <span className="mb-1 flex items-center gap-1 font-medium">
            <Droplets className="h-4 w-4" /> Knytt til en klasse (valgfritt)
          </span>
          <select
            value={classProfileId}
            onChange={(e) => setClassProfileId(e.target.value)}
            className="w-full rounded-md border border-line bg-background px-3 py-2"
          >
            <option value="">Ikke knyttet til en klasse</option>
            {klasser.map((k) => (
              <option key={k.id} value={k.id}>
                {k.name}
              </option>
            ))}
          </select>
          <span className="mt-1 block text-xs opacity-60">
            Knytt saken til en klasse for å bygge videre på klassens vedvarende «base» (tillit/økonomi/miljø)
            sak for sak gjennom skoleåret.
          </span>
        </label>
        <Button onClick={start} disabled={laster} className="w-full sm:w-auto">
          <MonitorPlay className="mr-2 h-4 w-4" /> {laster ? "Lager økt …" : `Start «${sak.tittel}»`}
        </Button>
        {feil && <p className="text-sm text-error">{feil}</p>}
        <p className="text-xs opacity-70">
          Denne saken trenger nøyaktig {sak.antallRoller} elever i gruppa. Flere grupper? Opprett en ny økt pr.
          gruppe.
        </p>
      </Card>
    </div>
  );
}
