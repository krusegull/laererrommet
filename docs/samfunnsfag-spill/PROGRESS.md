# Fremdrift – Forhandlingsbordet (spill 3 av 3)

## Forhandlingsbordet – FERDIG, kvalitetssikret, ikke pushet til main
- Full flerparts-forhandlingsmekanikk bygget og E2E-testet med ekte
  browserautomasjon (se TESTING.md): "foreslå → et annet medlem bekrefter" som
  universell handlings-primitiv i hver runde, automatisk rundeavslutning når alle
  delegasjoner låser, lærerens "lås runde"-sikkerhetsventil med verifisert
  uenighet-straff, individuell refleksjon, vedvarende klasse-base.
- Én sak implementert ("Klimatoppmøtet", 3 delegasjoner x 3 runder x 3 opsjoner).
- Lærdommer fra de to tidligere spillene anvendt PROAKTIVT fra start (ikke
  gjenoppdaget): `baseLagret`-idempotens bygget inn og regresjonstestet,
  `src/proxy.ts` oppdatert i SAMME commit som de nye rutene, og selve
  kjernemekanikken er en direkte generalisering av Retorikkduellens egen
  foreslåtte fiks for manglende serverhåndhevet samarbeid.
- Står på branch `samfunnsfag-forhandlingsbordet` (egen branch fra `main`,
  uavhengig av de to andre spill-branchene). IKKE merget til main.
- **Neste**: committe, pushe branchen, deretter kritisk produktgjennomgang (samme
  mal som de to andre spillene).

## Alle tre spill - samlet status
1. **Nettverket** (tverrfaglig) - ferdig, testet, kritisk gjennomgått. Branch
   `nettverket-samarbeidsspill`.
2. **Retorikkduellen** (Norsk) - ferdig, testet, kritisk gjennomgått. Branch
   `norsk-retorikkduellen`.
3. **Forhandlingsbordet** (Samfunnsfag) - ferdig, testet. Branch
   `samfunnsfag-forhandlingsbordet`. Kritisk gjennomgang gjenstår.

Alle tre er uavhengige branches, ingen er merget til main (sikkerhetsgrense: merge
til main auto-deployer til produksjon). Alle tre har ekte, verifiserte,
GJELDENDE LK20-kompetansemål (ikke oppdiktet), og alle tre bruker samme
grunnarkitektur (ren tilstandsmaskin, optimistisk låsing, polling, token-basert
elevtilgang uten innlogging, vedvarende klasse-base).
