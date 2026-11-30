@AGENTS.md

## Konvensjon: alfabetisk rekkefølge i oversikter

Når klasselister eller elevlister vises som en ren oversikt (roster-lister,
«velg elev»/«velg klasse»-nedtrekk, enkeltelev-knapper o.l.), skal de alltid
sorteres alfabetisk med norsk sortering (æ, ø, å sist) - bruk
`sortByName()` fra `src/lib/sortByName.ts` (ikke Prisma/DB-nivå `orderBy`
på navn - databasens `C.UTF-8`-sortering plasserer æøå feil).

Dette gjelder IKKE: gruppefordeling (resultatet av «Lag grupper», manuelt
bygde grupper), pulter/seter i klassekartet, eller rangeringer sortert etter
poeng (f.eks. poengtavla i Poeng-fanen). Der skal rekkefølgen som ble
generert/valgt bestå uendret.
