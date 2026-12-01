# Oppgaveliste – Forhandlingsbordet

## Forhandlingsbordet (spill 3)
- [x] 4 parallelle subagent-rapporter (pedagogikk/spilldesign/UX/teknisk), 7
      konsepter vurdert, "Forhandlingsbordet" valgt med begrunnelse
- [x] Ekte, verifiserte LK20-kompetansemål (SAF01-05, gjeldende fra 1.8.2026, 19
      kompetansemål etter 10. trinn verifisert)
- [x] Prisma-modeller (`SamfunnOkt`, `SamfunnSpiller`, `SamfunnBase`) + migrasjon
- [x] Motor: "foreslå → annet medlem bekrefter" som universell primitiv,
      `baseLagret`-idempotens bygget inn fra start
- [x] Sak-innhold: "Klimatoppmøtet" (3 delegasjoner, 3 runder, 9 opsjoner totalt)
- [x] API: lærer (opprett/start/kast/lasRunde/avslutt/lagre-til-base/slett), elev
      (bli-med/spiller: foreslaOpsjon/bekreftForslag/skrivRefleksjon)
- [x] UI: lærer (velg sak/klasse, live-monitor m/lås-runde), elev (`/delegasjon`,
      alle 4 faser)
- [x] `src/proxy.ts`-oppdatering for de nye offentlige elevrutene (i samme commit)
- [x] E2E-testet: kjernemekanikk (6 elever, alle 3 runder) + uenighet-straff via
      lås-runde + klasse-/base-tilknytning med idempotens-regresjonstest
- [x] Committe + pushe til `samfunnsfag-forhandlingsbordet`
- [x] Kritisk produktgjennomgang (se KRITISK-GJENNOMGANG.md) - identifiserte at
      bekreftelsesterskelen (fast på 2) ikke skalerer med delegasjonsstørrelse, og
      at spillglede mangler et ekte risk/reward-element i selve valget
- [ ] (Fremtidig iterasjon) Fiks: skaler bekreftelsesterskelen med delegasjons-
      størrelse (flertall, ikke fast tall 2)

## Status for hele trilogien
Alle tre spill (Nettverket, Retorikkduellen, Forhandlingsbordet) er nå bygget og
E2E-testet. Gjenstående arbeid på tvers av alle tre: kritisk produktgjennomgang av
Forhandlingsbordet, og eventuelt videre iterasjon på de identifiserte svakhetene i
de to andre spillenes gjennomganger (se docs/nettverket/KRITISK-GJENNOMGANG.md og
docs/norsk-spill/KRITISK-GJENNOMGANG.md) hvis det blir bedt om videre arbeid.
