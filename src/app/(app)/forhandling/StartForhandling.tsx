"use client";

import { useEffect, useState } from "react";
import { Globe2, Users, GraduationCap, MonitorPlay, Flag } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { KLIMATOPPMOTET } from "@/lib/forhandling/saker/klimatoppmotet";

const SAKER = [
  {
    id: "klimatoppmotet",
    tittel: KLIMATOPPMOTET.tittel,
    ikon: KLIMATOPPMOTET.ikon,
    intro: KLIMATOPPMOTET.intro,
    delegasjoner: KLIMATOPPMOTET.delegasjoner,
    kompetansemaal: KLIMATOPPMOTET.kompetansemaal,
  },
];

export function StartForhandling() {
  const [sakId, setSakId] = useState(SAKER[0].id);
  const [klasser, setKlasser] = useState<{ id: string; name: string }[]>([]);
  const [classProfileId, setClassProfileId] = useState<string>("");
  const [laster, setLaster] = useState(false);
  const [feil, setFeil] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/forhandling")
      .then((r) => r.json())
      .then((d) => setKlasser(d.klasser ?? []))
      .catch(() => {});
  }, []);

  async function start() {
    setLaster(true);
    setFeil(null);
    const r = await fetch("/api/forhandling", {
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
    window.location.href = `/forhandling/${d.id}`;
  }

  const sak = SAKER.find((s) => s.id === sakId)!;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="flex items-center gap-2 text-2xl font-bold">
          <Globe2 className="h-7 w-7 text-primary" /> Forhandlingsbordet
        </h1>
        <p className="mt-1 text-sm opacity-80">
          Tre fiktive land forhandler frem en avtale over flere runder. Hvert forslag må bekreftes av et ANNET
          medlem av delegasjonen før det teller - ingen enkeltelev kan forhandle alene. Elevene blir med på egne
          enheter med kode og fornavn, ingen konto trengs.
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
              <p className="mt-2 text-sm opacity-80">{s.intro}</p>
              <p className="mt-2 flex items-center gap-1 text-xs font-semibold text-primary">
                <Users size={13} /> 3 delegasjoner, minst 6 elever totalt
              </p>
            </button>
          ))}
        </div>
        <div className="rounded-button border border-line bg-background-subtle p-3">
          <p className="mb-2 flex items-center gap-1 text-xs font-semibold uppercase tracking-wide opacity-70">
            <Flag className="h-3.5 w-3.5" /> Delegasjoner
          </p>
          <ul className="flex flex-wrap gap-3 text-sm">
            {sak.delegasjoner.map((d) => (
              <li key={d.id} className="flex items-center gap-1">
                <span>{d.ikon}</span> {d.navn}
              </li>
            ))}
          </ul>
        </div>
        <div className="rounded-button border border-line bg-background-subtle p-3">
          <p className="mb-2 flex items-center gap-1 text-xs font-semibold uppercase tracking-wide opacity-70">
            <GraduationCap className="h-3.5 w-3.5" /> Kompetansemål denne saken berører (LK20, gjeldende læreplan)
          </p>
          <ul className="space-y-1.5 text-xs">
            {sak.kompetansemaal.map((k, i) => (
              <li key={i} className="opacity-80">
                <span className="font-semibold">Samfunnsfag ({k.kode}):</span> «{k.tekst}»
              </li>
            ))}
          </ul>
        </div>
      </Card>

      <Card className="space-y-4 p-5">
        <label className="block text-sm">
          <span className="mb-1 flex items-center gap-1 font-medium">
            <Globe2 className="h-4 w-4" /> Knytt til en klasse (valgfritt)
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
            Knytt forhandlingen til en klasse for å bygge videre på klassens vedvarende klima-/tillitsmålere
            gjennom skoleåret.
          </span>
        </label>
        <Button onClick={start} disabled={laster} className="w-full sm:w-auto">
          <MonitorPlay className="mr-2 h-4 w-4" /> {laster ? "Lager økt …" : `Start «${sak.tittel}»`}
        </Button>
        {feil && <p className="text-sm text-error">{feil}</p>}
        <p className="text-xs opacity-70">
          Alle som blir med fordeles automatisk, tilfeldig og mest mulig likt, på de 3 delegasjonene.
        </p>
      </Card>
    </div>
  );
}
