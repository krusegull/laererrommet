# Fremdrift – Norsk-spillet (spill 2 av 3)

## Retorikkduellen – FERDIG, kvalitetssikret, ikke pushet til main
- Full duell-mekanikk bygget og E2E-testet med ekte browserautomasjon (se
  TESTING.md): skjult, likt delt kortstokk, tur-basert spill/fallitt-kall med reell
  risk/reward, individuell refleksjonstekst, vedvarende klasse-mestringsmåler.
- Én sak implementert ("Mobilforbud i friminuttet", 12 kort: 6 holdbare, 6 med hver
  sin navngitte feilslutning).
- Lærdommer fra Nettverket anvendt PROAKTIVT denne gangen i stedet for å bli
  gjenoppdaget: `src/proxy.ts`-matcheren oppdatert i samme commit som de nye
  offentlige rutene (ikke glemt til en egen testrunde), og `baseLagret`-idempotens
  bygget inn i motoren FRA START (verifisert med samme type dobbeltkall-regresjonstest
  som avdekket den opprinnelige bugen i Nettverket).
- Står på branch `norsk-retorikkduellen` (egen branch fra `main`, uavhengig av
  `nettverket-samarbeidsspill` - de to spillene deler ingen kode og kan
  granskes/merges uavhengig av hverandre). IKKE merget til main.
- **Neste**: committe, pushe branchen, deretter kritisk produktgjennomgang (samme
  mal som Nettverkets KRITISK-GJENNOMGANG.md), deretter gå videre til spill 3
  (Samfunnsfag).

## Bevisst UTELATT i v1 (dokumentert som fremtidig arbeid)
- Flere saker/motions enn "Mobilforbud i friminuttet".
- Lærerens innsyn i full kort-for-kort-historikk (kun aggregerte tall i v1).
- Egen 8./9./10.-trinnsprogresjon for Retorikkduellen spesifikt (forskningen i
  DECISIONS.md identifiserte at LK20/NOR01-08 kun har ÉN udifferensiert liste for
  8.-10. trinn - en trinnvis fordeling er et eget pedagogisk valg som ikke er gjort
  for v1, samme bevisste utsettelse som "flere saker").

## Neste spill: Samfunnsfag (spill 3) – ikke påbegynt
Samme prosess planlagt: ≥5 konsepter fra uavhengige subagent-perspektiver, forankret
i FAKTISK gjeldende LK20-samfunnsfag-kompetansemål (kode og dato må verifiseres på
nytt direkte mot udir.no - ikke gjenbruk "kjente" koder, se lærdommen i begge
spillenes DECISIONS.md om læreplanrevisjonen i 2026).
