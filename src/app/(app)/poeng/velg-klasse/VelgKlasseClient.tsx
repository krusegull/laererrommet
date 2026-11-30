"use client";

import { useState } from "react";
import { Send, Users } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { buildLrPayload, PORTAL_URL } from "@/lib/portal/katalog";
import type { PortalKlasse } from "@/app/(app)/laeringsportalen/PortalClient";

const KONKURRANSE_ORIGIN = new URL(PORTAL_URL).origin;

export function VelgKlasseClient({
  klasser,
  fagId,
  tema,
}: {
  klasser: PortalKlasse[];
  fagId: string;
  tema: string;
}) {
  const [klasseId, setKlasseId] = useState(klasser[0]?.id ?? "");
  const [sendt, setSendt] = useState(false);
  const klasse = klasser.find((k) => k.id === klasseId);
  const harOpener = typeof window !== "undefined" && Boolean(window.opener);

  function send() {
    if (!klasse) return;
    const lr = buildLrPayload(klasse, fagId, tema);
    window.opener?.postMessage({ source: "laererrommet", type: "lr", payload: lr }, KONKURRANSE_ORIGIN);
    setSendt(true);
  }

  if (klasser.length === 0) {
    return (
      <Card>
        <p className="text-sm text-foreground/70">
          Du har ingen klasser ennå. Opprett en klasse under Klassekart, og prøv igjen.
        </p>
      </Card>
    );
  }

  if (sendt) {
    return (
      <Card>
        <p className="font-medium text-foreground">✅ Lagene er sendt til konkurransen.</p>
        <p className="mt-1 text-sm text-foreground/60">Gå tilbake til den andre fanen - lagene skal stå klare der.</p>
        <Button type="button" variant="secondary" size="sm" className="mt-3" onClick={() => window.close()}>
          Lukk fanen
        </Button>
      </Card>
    );
  }

  return (
    <Card>
      <div className="flex flex-col gap-3">
        {!harOpener && (
          <p className="rounded-button bg-amber-500/10 px-3 py-2 text-sm text-foreground/80">
            Denne siden ser ikke ut til å være åpnet fra konkurranseappen. Trykk «Hent klasse fra Lærerrommet» der
            først, så kommer du riktig hit.
          </p>
        )}
        <label className="flex flex-col gap-1.5 text-sm">
          <span className="font-medium text-foreground">Klasse</span>
          <select
            value={klasseId}
            onChange={(e) => setKlasseId(e.target.value)}
            className="rounded-button border border-line bg-background px-3 py-2 text-sm text-foreground"
          >
            {klasser.map((k) => (
              <option key={k.id} value={k.id}>
                {k.name} ({k.students.length})
              </option>
            ))}
          </select>
        </label>
        {klasse && (
          <p className="text-xs text-foreground/60">
            {klasse.grupper.length
              ? `Bruker ${klasse.grupper.length} grupper fra «${klasse.kart}». Du kan blande nye lag i konkurransen.`
              : "Ingen grupper i klassekartet - lagene blandes tilfeldig i konkurransen."}
          </p>
        )}
        <Button type="button" onClick={send} disabled={!klasse} className="self-start">
          <Send size={14} /> Bruk denne klassen
        </Button>
        <p className="flex items-center gap-1.5 text-xs text-foreground/50">
          <Users size={12} /> Elevnavnene sendes direkte mellom de to fanene i nettleseren din - aldri til github-siden.
        </p>
      </div>
    </Card>
  );
}
