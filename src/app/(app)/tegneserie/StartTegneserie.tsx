"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { BookImage, GraduationCap, Rocket, Copy, Check, Users } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";

type Oppdrag = {
  id: string;
  kode: string;
  tittel: string;
  kompetansemaal: string | null;
  classProfileId: string | null;
  antallProsjekter: number;
  createdAt: string;
};

export function StartTegneserie() {
  const [tittel, setTittel] = useState("");
  const [kompetansemaal, setKompetansemaal] = useState("");
  const [klasser, setKlasser] = useState<{ id: string; name: string }[]>([]);
  const [classProfileId, setClassProfileId] = useState("");
  const [oppdrag, setOppdrag] = useState<Oppdrag[]>([]);
  const [laster, setLaster] = useState(false);
  const [feil, setFeil] = useState<string | null>(null);

  function hent() {
    fetch("/api/tegneserie")
      .then((r) => r.json())
      .then((d) => {
        setKlasser(d.klasser ?? []);
        setOppdrag(d.oppdrag ?? []);
      })
      .catch(() => {});
  }
  useEffect(hent, []);

  async function opprett() {
    setLaster(true);
    setFeil(null);
    const r = await fetch("/api/tegneserie", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ tittel, kompetansemaal: kompetansemaal || null, classProfileId: classProfileId || null }),
    });
    const d = await r.json().catch(() => ({}));
    setLaster(false);
    if (!r.ok) return setFeil(d.error ?? "Noe gikk galt");
    window.location.href = `/tegneserie/${d.id}`;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="flex items-center gap-2 text-2xl font-bold">
          <BookImage className="h-7 w-7 text-primary" /> Tegneserie av nøkkelscenen
        </h1>
        <p className="mt-1 text-sm opacity-80">
          Eleven velger én nøkkelscene fra boka si og lager en tegneserie av den i 6 faste ruter: intro, handling,
          virkemiddel, reaksjon, tema og vurdering. Rute 3 er alltid låst til kompetansemålet du skriver under.
          Elevene blir med på egne enheter med en kode, ingen konto trengs.
        </p>
      </div>

      <Card className="space-y-4 p-5">
        <label className="block text-sm">
          <span className="mb-1 block font-medium">Tittel på oppdraget</span>
          <input
            value={tittel}
            onChange={(e) => setTittel(e.target.value)}
            placeholder='F.eks. "Tegneserie av nøkkelscenen – norsk 10A"'
            maxLength={120}
            className="w-full rounded-md border border-line bg-background px-3 py-2"
          />
        </label>

        <label className="block text-sm">
          <span className="mb-1 flex items-center gap-1 font-medium">
            <GraduationCap className="h-4 w-4" /> Kompetansemål (vises til eleven ved rute 3 - Virkemiddel)
          </span>
          <textarea
            value={kompetansemaal}
            onChange={(e) => setKompetansemaal(e.target.value)}
            rows={3}
            maxLength={500}
            placeholder='F.eks. "finne og forklare virkemidler i skjønnlitterære tekster"'
            className="w-full rounded-md border border-line bg-background px-3 py-2"
          />
          <span className="mt-1 block text-xs opacity-60">
            Valgfritt, men anbefalt - eleven ser akkurat denne teksten som en «påkrevd rute»-merkelapp.
          </span>
        </label>

        <label className="block text-sm">
          <span className="mb-1 flex items-center gap-1 font-medium">
            <Users className="h-4 w-4" /> Knytt til en klasse (valgfritt)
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
        </label>

        <Button onClick={opprett} disabled={laster || tittel.trim().length < 2} className="w-full sm:w-auto">
          <Rocket className="mr-2 h-4 w-4" /> {laster ? "Oppretter …" : "Opprett oppdrag"}
        </Button>
        {feil && <p className="text-sm text-error">{feil}</p>}
      </Card>

      {oppdrag.length > 0 && (
        <Card className="space-y-3 p-5">
          <h2 className="font-semibold">Tidligere oppdrag</h2>
          <div className="space-y-2">
            {oppdrag.map((o) => (
              <OppdragRad key={o.id} o={o} />
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}

function OppdragRad({ o }: { o: Oppdrag }) {
  const [kopiert, setKopiert] = useState(false);

  function lenke() {
    if (typeof window === "undefined") return "";
    return `${window.location.origin}/nokkelscene?kode=${o.kode}`;
  }

  async function kopier(e: React.MouseEvent) {
    e.preventDefault();
    try {
      await navigator.clipboard.writeText(lenke());
      setKopiert(true);
      setTimeout(() => setKopiert(false), 1500);
    } catch {}
  }

  return (
    <Link
      href={`/tegneserie/${o.id}`}
      className="flex flex-wrap items-center justify-between gap-2 rounded-button border border-line p-3 hover:border-primary/50"
    >
      <div>
        <p className="font-medium">{o.tittel}</p>
        <p className="text-xs opacity-60">
          Kode {o.kode} · {o.antallProsjekter} {o.antallProsjekter === 1 ? "elev har" : "elever har"} blitt med
        </p>
      </div>
      <button
        type="button"
        onClick={kopier}
        className="flex items-center gap-1 rounded-md border border-line px-2 py-1 text-xs font-medium hover:border-primary/50"
      >
        {kopiert ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
        {kopiert ? "Kopiert!" : "Kopier elevlenke"}
      </button>
    </Link>
  );
}
