import { prisma } from "@/lib/prisma";
import { sortByName } from "@/lib/sortByName";
import type { Grupper } from "@/lib/klassekart/types";
import type { PortalKlasse } from "@/app/(app)/laeringsportalen/PortalClient";

/**
 * Lærerens klasser med elever og siste gyldige gruppeinndeling, klargjort
 * for å sendes til konkurransemalen (#lr=). Brukes av Læringsportalen og av
 * «Velg klasse»-siden som konkurranseappen åpner. Elevene sorteres alfabetisk
 * her (i JS, ikke i databasen - se sortByName) - det er bare en oversikt,
 * ikke en gruppefordeling, så rekkefølgen her påvirker ikke hvordan lagene
 * blandes i konkurransen.
 */
export async function getPortalKlasser(userId: string): Promise<PortalKlasse[]> {
  const classes = await prisma.classProfile.findMany({
    where: { userId },
    select: {
      id: true,
      name: true,
      students: { select: { id: true, name: true } },
      seatingCharts: { orderBy: { updatedAt: "desc" }, select: { label: true, grupper: true } },
    },
  });

  return sortByName(classes, (c) => c.name).map((c) => {
    const students = sortByName(c.students, (s) => s.name);
    const ids = new Set(students.map((s) => s.id));
    // Nyeste kart som har grupper med elever som fortsatt er i klassen.
    const kart = c.seatingCharts
      .map((k) => ({
        label: k.label,
        grupper: ((k.grupper as Grupper) ?? []).map((g) => g.filter((id) => ids.has(id))).filter((g) => g.length),
      }))
      .find((k) => k.grupper.length > 0);
    return { id: c.id, name: c.name, students, grupper: kart?.grupper ?? [], kart: kart?.label ?? null };
  });
}
