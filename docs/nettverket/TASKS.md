# Oppgaveliste – Nettverket og de to kommende spillene

## Nettverket (spill 1)
- [x] Prisma-modeller (`NettverkOkt`, `NettverkSpiller`, `NettverkBase`) + migrasjon
- [x] Motor (ren tilstandsmaskin) + optimistisk låst DB-wrapper
- [x] Sak-innhold: "Vannkrisen" (4 roller, 8 fagoppgaver, lagsjekk, 3 beslutninger)
- [x] API: lærer (opprett/start/kast/avslutt/lagre-til-base/slett), elev (bli-med/spiller)
- [x] UI: lærer (velg sak/klasse, live-monitor), elev (`/koble-til`, alle 5 faser)
- [x] `src/proxy.ts`-fiks for offentlige elevruter
- [x] Idempotens-fiks for "Lagre til klassens base"
- [x] E2E-testet: kjernemekanikk (4 elever) + klasse-/base-tilknytning
- [ ] Committe + pushe til `nettverket-samarbeidsspill`
- [x] LK20-forankring: ekte, verifiserte kompetansemål (kun lærer ser dem)
- [ ] Kritisk produktgjennomgang (se sjekkliste i PROGRESS.md) og fiks de 10 største
      svakhetene, med retest

## Norsk-spill (spill 2) – ikke startet
- [ ] Research ekte LK20-kompetansemål for norsk (etter 10. trinn)
- [ ] ≥5 konsepter, kritisk vurdert, ett valgt og begrunnet
- [ ] Egen 8./9./10.-trinnsprogresjon (pedagogisk begrunnet, ikke offisiell per trinn)
- [ ] Bygge + E2E-teste på samme kvalitetsnivå som Nettverket

## Samfunnsfag-spill (spill 3) – ikke startet
- [ ] Research ekte LK20-kompetansemål for samfunnsfag (etter 10. trinn)
- [ ] ≥5 konsepter, kritisk vurdert, ett valgt og begrunnet
- [ ] Egen 8./9./10.-trinnsprogresjon
- [ ] Bygge + E2E-teste på samme kvalitetsnivå som Nettverket
