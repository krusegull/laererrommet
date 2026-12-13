import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { GenererClient } from "./GenererClient";

export default function GenererSettPage() {
  return (
    <div className="flex flex-col gap-6">
      <div>
        <Link
          href="/laeringsportalen"
          className="inline-flex items-center gap-1 text-sm font-medium text-foreground/60 hover:text-primary"
        >
          <ArrowLeft size={14} /> Tilbake til Læringsportalen
        </Link>
        <h1 className="mt-2 text-2xl font-bold text-foreground">Generer nytt spørsmålssett</h1>
        <p className="mt-1 text-foreground/60">
          Last opp egen tekst, et dokument, eller bilder av boksider - KI-en foreslår et spørsmålssett du kan rette
          opp og laste ned, klart til å spilles i en konkurranse.
        </p>
      </div>
      <GenererClient />
    </div>
  );
}
