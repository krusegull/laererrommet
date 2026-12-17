"use client";

import { useEffect, useState } from "react";
import { BookImage, Copy, Check, GraduationCap } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { RUTE_MAL, STEMNINGER, type Rute } from "@/lib/tegneserie/motor";

type Prosjekt = {
  id: string;
  navn: string;
  boktittel: string | null;
  scene: string | null;
  ruter: Rute[];
  innlevert: boolean;
  updatedAt: string;
};
type OppdragData = {
  id: string;
  kode: string;
  tittel: string;
  kompetansemaal: string | null;
  prosjekter: Prosjekt[];
};

function stemningFarge(id: string) {
  return STEMNINGER.find((s) => s.id === id)?.farge ?? STEMNINGER[1].farge;
}

export function TegneserieOppdragSide({ id }: { id: string }) {
  const [data, setData] = useState<OppdragData | null>(null);
  const [feil, setFeil] = useState<string | null>(null);
  const [kopiert, setKopiert] = useState(false);

  useEffect(() => {
    fetch(`/api/tegneserie/${id}`)
      .then((r) => r.json())
      .then((d) => (d.error ? setFeil(d.error) : setData(d)))
      .catch(() => setFeil("Noe gikk galt"));
  }, [id]);

  async function kopierLenke() {
    if (!data) return;
    try {
      await navigator.clipboard.writeText(`${window.location.origin}/nokkelscene?kode=${data.kode}`);
      setKopiert(true);
      setTimeout(() => setKopiert(false), 1500);
    } catch {}
  }

  if (feil) return <p className="text-sm text-error">{feil}</p>;
  if (!data) return <p className="text-sm opacity-60">Laster …</p>;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="flex items-center gap-2 text-2xl font-bold">
          <BookImage className="h-7 w-7 text-primary" /> {data.tittel}
        </h1>
        <div className="mt-2 flex flex-wrap items-center gap-3 text-sm">
          <span className="rounded-full border border-line px-3 py-1 font-mono font-semibold">Kode {data.kode}</span>
          <button
            type="button"
            onClick={kopierLenke}
            className="flex items-center gap-1 rounded-md border border-line px-2 py-1 text-xs font-medium hover:border-primary/50"
          >
            {kopiert ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
            {kopiert ? "Kopiert!" : "Kopier elevlenke"}
          </button>
        </div>
        {data.kompetansemaal && (
          <p className="mt-2 flex items-start gap-1.5 text-sm opacity-80">
            <GraduationCap className="mt-0.5 h-4 w-4 flex-shrink-0" /> {data.kompetansemaal}
          </p>
        )}
      </div>

      {data.prosjekter.length === 0 ? (
        <p className="text-sm opacity-60">Ingen elever har blitt med ennå.</p>
      ) : (
        <div className="space-y-5">
          {data.prosjekter.map((p) => (
            <ProsjektKort key={p.id} p={p} />
          ))}
        </div>
      )}
    </div>
  );
}

function ProsjektKort({ p }: { p: Prosjekt }) {
  const harInnhold = p.ruter.some((r) => r.tekst.trim().length > 0);
  return (
    <Card className="space-y-3 p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="font-semibold">{p.navn}</p>
          {(p.boktittel || p.scene) && (
            <p className="text-xs opacity-60">
              {p.boktittel}
              {p.boktittel && p.scene && " · "}
              {p.scene}
            </p>
          )}
        </div>
        <span
          className={`rounded-full px-3 py-1 text-xs font-semibold ${
            p.innlevert ? "bg-primary/10 text-primary" : "bg-background-subtle opacity-70"
          }`}
        >
          {p.innlevert ? "Levert inn" : "Under arbeid"}
        </span>
      </div>

      {harInnhold ? (
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-6">
          {p.ruter.map((r, i) => (
            <div
              key={i}
              className="relative aspect-square overflow-hidden rounded-lg p-2"
              style={{ background: stemningFarge(r.stemning) }}
            >
              <span className="text-[10px] font-bold uppercase tracking-wide text-white/80 drop-shadow">
                {RUTE_MAL[i].tittel}
              </span>
              {r.virkemiddel && (
                <span className="absolute left-2 top-6 rounded-full bg-white/90 px-1.5 py-0.5 text-[9px] font-bold text-background">
                  {r.virkemiddel}
                </span>
              )}
              <p className="absolute inset-x-2 bottom-2 line-clamp-3 text-[10px] leading-tight text-white drop-shadow">
                {r.tekst}
              </p>
            </div>
          ))}
        </div>
      ) : (
        <p className="text-xs opacity-60">Eleven har ikke skrevet noe ennå.</p>
      )}
    </Card>
  );
}
