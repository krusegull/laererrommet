import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { getPortalKlasser } from "@/lib/portal/getPortalKlasser";
import { finnKonkurranse } from "@/lib/portal/katalog";
import { VelgKlasseClient } from "./VelgKlasseClient";

/**
 * Fanen konkurranseappen åpner når læreren trykker «Hent klasse fra
 * Lærerrommet» i stedet for å skrive inn lag/elever selv der. Læreren velger
 * klasse her, og lagene/elevene sendes tilbake til den fanen som åpnet denne
 * (postMessage) - ikke via noen server, og aldri til github-siden.
 */
export default async function VelgKlassePage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const session = await getServerSession(authOptions);
  const params = await searchParams;
  const sett = typeof params.sett === "string" ? params.sett : "";
  const fagParam = typeof params.fag === "string" ? params.fag : "";

  const konkurranse = sett ? finnKonkurranse(sett) : undefined;
  const fagId = fagParam || konkurranse?.fagId || sett.split("-")[0] || "";
  const tema = konkurranse?.tema ?? "";

  const klasser = await getPortalKlasser(session!.user.id);

  return (
    <div className="mx-auto flex max-w-lg flex-col gap-4">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Velg klasse til konkurransen</h1>
        <p className="mt-1 text-foreground/60">
          {konkurranse ? "Henter lag og elever til " + konkurranse.navn + "." : "Henter lag og elever til konkurransen."} Dette
          sendes rett til fanen som åpnet denne siden - aldri til noen server.
        </p>
      </div>
      <VelgKlasseClient klasser={klasser} fagId={fagId} tema={tema} />
    </div>
  );
}
