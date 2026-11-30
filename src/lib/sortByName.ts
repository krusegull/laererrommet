/**
 * Sorterer rene oversikter (klasselister, elevlister) alfabetisk med norsk
 * sortering (æ, ø, å sist) - databasens C.UTF-8-sortering gir feil
 * rekkefølge for disse bokstavene, så sorteringen må skje i JS.
 *
 * Brukes IKKE på gruppefordeling, pulter/seter eller rangeringer (poeng) -
 * der skal rekkefølgen som ble generert/valgt bestå.
 */
export function sortByName<T>(items: T[], getName: (item: T) => string): T[] {
  return [...items].sort((a, b) => getName(a).localeCompare(getName(b), "nb"));
}
