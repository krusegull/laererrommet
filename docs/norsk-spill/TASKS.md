# Oppgaveliste – Retorikkduellen (og veien videre)

## Retorikkduellen (spill 2)
- [x] 4 parallelle subagent-rapporter (pedagogikk/spilldesign/UX/teknisk), 7
      konsepter vurdert, "Retorikkduellen" valgt med begrunnelse
- [x] Ekte, verifiserte LK20-kompetansemål (NOR01-08, gjeldende fra 1.8.2026)
- [x] Prisma-modeller (`RetorikkOkt`, `RetorikkSpiller`, `RetorikkBase`) + migrasjon
- [x] Motor (ren tilstandsmaskin) + optimistisk låst DB-wrapper, med
      `baseLagret`-idempotens bygget inn fra start
- [x] Sak-innhold: "Mobilforbud i friminuttet" (12 kort, 6 holdbare + 6 med navngitt
      feilslutning)
- [x] API: lærer (opprett/start/kast/avslutt/lagre-til-base/slett), elev
      (bli-med/spiller: spillKort/laStaa/fallittKall/skrivRefleksjon)
- [x] UI: lærer (velg sak/klasse, live-monitor), elev (`/duell`, alle 4 faser)
- [x] `src/proxy.ts`-oppdatering for de nye offentlige elevrutene
- [x] E2E-testet: kjernemekanikk (2v2, alle 12 kort) + klasse-/base-tilknytning med
      idempotens-regresjonstest
- [x] Committe + pushe til `norsk-retorikkduellen`
- [x] Kritisk produktgjennomgang (se KRITISK-GJENNOMGANG.md) - identifiserte at
      samarbeid ikke er serverhåndhevet (lagets delte hånd kan i prinsippet
      brukes av én elev alene), prioritert som viktigste punkt å fikse i en
      fremtidig iterasjon
- [ ] (Fremtidig iterasjon) Fiks: tving et bekreftelsessteg fra en lagkamerat før
      et kort faktisk spilles/avgjøres, speilet etter Nettverkets lagsjekk-mønster

## Samfunnsfag-spill (spill 3) – ikke startet
- [ ] Research ekte, GJELDENDE LK20-kompetansemål for samfunnsfag (verifiser kode
      og dato direkte mot udir.no - ikke gjenbruk "kjente" koder)
- [ ] ≥5 konsepter, kritisk vurdert, ett valgt og begrunnet (4 parallelle
      subagent-perspektiver, samme prosess som spill 1 og 2)
- [ ] Bygge + E2E-teste på samme kvalitetsnivå som Nettverket og Retorikkduellen
