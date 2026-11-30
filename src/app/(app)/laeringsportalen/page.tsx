import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { getPortalKlasser } from "@/lib/portal/getPortalKlasser";
import { PortalClient } from "./PortalClient";

/**
 * Alt fra Læringsportalen (elevenes side) samlet for læreren: verktøy per
 * fag og tema, og de ferdige konkurransene, som kan startes med en klasse.
 */
export default async function LaeringsportalenPage() {
  const session = await getServerSession(authOptions);
  const klasser = await getPortalKlasser(session!.user.id);

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Læringsportalen</h1>
        <p className="mt-1 text-foreground/60">
          Alt elevene har i portalen, samlet per fag og tema. Konkurransene kan startes direkte med en klasse, og poengene
          sendes tilbake hit etter spillet.
        </p>
      </div>
      <PortalClient klasser={klasser} />
    </div>
  );
}
