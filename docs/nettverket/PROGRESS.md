# Fremdrift – de tre læringsspillene

Oppdateres fortløpende slik at arbeidet kan gjenopptas etter en kontekst-oppsummering.
Se også `DECISIONS.md` (arkitektur/funn) og `TESTING.md` (testresultater).

## Spill 1: Nettverket (tverrfaglig) – FERDIG, kvalitetssikret, ikke pushet ennå
- Full samarbeidsmekanikk bygget og E2E-testet med ekte browserautomasjon (se
  TESTING.md): rollefiltrert informasjon, fagoppgaver med hint, "lagsjekk" som
  håndhever muntlig deling, felles beslutning, gradert konsekvens, vedvarende
  klasse-"base" (tillit/økonomi/miljø) på tvers av økter.
- Én sak implementert ("Vannkrisen", 4 roller: matte/naturfag/samfunnsfag/norsk).
- Fant og fikset to reelle bugs under testing (proxy.ts-matcher, dobbeltskriving til
  Basen) – begge dokumentert i DECISIONS.md.
- Står på branch `nettverket-samarbeidsspill` (opprettet fra oppdatert `main` –
  forrige branch var allerede merget via PR #91). IKKE merget til main (sikkerhetsgrense:
  merge til main auto-deployer til produksjon).
- **Neste**: committe, pushe branchen, deretter gå videre til den kritiske
  produktgjennomgangen (spillglede/pedagogisk kvalitet/samarbeid/innovasjon/
  faglig innhold/LK20-forankring/visuell kvalitet/brukervennlighet/teknisk
  stabilitet/tilgjengelighet/praktisk anvendelighet) og identifisere/fikse de
  største svakhetene før spill 2 startes.

## Spill 2: Norsk-spill – IKKE PÅBEGYNT
Skal dekke lesing/tolkning, skjønnlitteratur/sakprosa, retorikk/argumentasjon,
kildekritikk, kreativ/faglig skriving, muntlig, språk/dialekt/identitet. Krever ≥5
distinkte konsepter vurdert før valg, forankret i faktiske LK20-kompetansemål (ikke
oppdiktede), med egen pedagogisk begrunnet 8./9./10.-trinnsprogresjon. Skal IKKE være
en reskin av Nettverket.

## Spill 3: Samfunnsfag-spill – IKKE PÅBEGYNT
Skal dekke historie/geografi/samfunnskunnskap/demokrati/økonomi/bærekraft/kilde- og
propagandakritikk via simulering/beslutninger/konsekvenser, ikke ren fakta-gjengivelse.
Samme krav til ≥5 konsepter og ekte LK20-forankring som Norsk-spillet.

## Prioritering (eksplisitt fra brukerens mandat)
1. Ferdig, polert spillopplevelse > 2. meningsfull læring > 3. ekte samarbeid >
4. LK20-forankring > 5. visuell kvalitet > 6. omfang/variasjon. Ikke ofre spill 1s
kvalitet for å kunne hevde at tre spill er bygget.
