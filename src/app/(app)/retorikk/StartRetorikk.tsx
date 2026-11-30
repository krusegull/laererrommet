"use client";

import { useEffect, useState } from "react";
import { Swords, Users, GraduationCap, MonitorPlay, Flag } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { MOBILFORBUD } from "@/lib/retorikk/saker/mobilforbud";

const SAKER = [
  {
    id: "mobilforbud",
    tittel: MOBILFORBUD.tittel,
    ikon: MOBILFORBUD.ikon,
    pastand: MOBILFORBUD.pastand,
    beskrivelse:
      "To lag deler en skjult kortstokk med påstander. Spill kort, avslør feilslutninger med et fallitt-kall, og avslutt med en individuell refleksjonstekst.",
    kompetansemaal: MOBILFORBUD.kompetansemaal,
  },
];

export function StartRetorikk() {
  const [sakId, setSakId] = useState(SAKER[0].id);
  const [klasser, setKlasser] = useState<{ id: string; name: string }[]>([]);
  const [classProfileId, setClassProfileId] = useState<string>("");
  const [laster, setLaster] = useState(false);
  const [feil, setFeil] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/retorikk")
      .then((r) => r.json())
      .then((d) => setKlasser(d.klasser ?? []))
      .catch(() => {});
  }, []);

  async function start() {
    setLaster(true);
    setFeil(null);
    const r = await fetch("/api/retorikk", {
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
    window.location.href = `/retorikk/${d.id}`;
  }

  const sak = SAKER.find((s) => s.id === sakId)!;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="flex items-center gap-2 text-2xl font-bold">
          <Swords className="h-7 w-7 text-primary" /> Retorikkduellen
        </h1>
        <p className="mt-1 text-sm opacity-80">
          To lag duellerer med en skjult kortstokk av påstander om en aktuell sak. Spill et kort, eller gjør et
          fallitt-kall hvis dere mener motstanderens kort inneholder en feilslutning - men pass på, et feil kall
          koster poeng. Elevene blir med på egne enheter med kode og fornavn, ingen konto trengs.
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
              <p className="mt-1 flex items-center gap-1 text-xs font-medium uppercase tracking-wide opacity-60">
                <Flag size={12} /> {s.pastand}
              </p>
              <p className="mt-2 text-sm opacity-80">{s.beskrivelse}</p>
              <p className="mt-2 flex items-center gap-1 text-xs font-semibold text-primary">
                <Users size={13} /> 2 like store lag (minst 1 mot 1)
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
                <span className="font-semibold">Norsk ({k.kode}):</span> «{k.tekst}»
              </li>
            ))}
          </ul>
          <p className="mt-2 text-[11px] opacity-50">
            Den individuelle refleksjonsteksten etter duellen gir hver elev et eget, vurderbart skriftlig produkt.
          </p>
        </div>
      </Card>

      <Card className="space-y-4 p-5">
        <label className="block text-sm">
          <span className="mb-1 flex items-center gap-1 font-medium">
            <Swords className="h-4 w-4" /> Knytt til en klasse (valgfritt)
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
            Knytt duellen til en klasse for å bygge videre på klassens vedvarende mestringsmåler duell for duell
            gjennom skoleåret.
          </span>
        </label>
        <Button onClick={start} disabled={laster} className="w-full sm:w-auto">
          <MonitorPlay className="mr-2 h-4 w-4" /> {laster ? "Lager økt …" : `Start «${sak.tittel}»`}
        </Button>
        {feil && <p className="text-sm text-error">{feil}</p>}
        <p className="text-xs opacity-70">Alle som blir med fordeles tilfeldig på to like store lag når læreren starter.</p>
      </Card>
    </div>
  );
}
