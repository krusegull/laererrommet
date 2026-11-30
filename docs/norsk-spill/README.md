# Retorikkduellen

Et kortbasert duell-spill for norskfaget. To lag deler en skjult kortstokk med
påstander om en aktuell sak. Spill et kort fra hånda - eller gjør et "fallitt-kall"
hvis dere mener motstanderens kort inneholder en feilslutning (men et feil kall
koster poeng!). Etter duellen skriver hver elev en individuell refleksjonstekst.

Se `DECISIONS.md` for hvorfor dette konseptet ble valgt (av 7 vurderte, se
syntesen av 4 uavhengige subagent-rapporter), `TASKS.md`/`PROGRESS.md` for status,
`TESTING.md` for hva som faktisk er verifisert.

## Slik prøver du det lokalt
1. `npm run dev`
2. Logg inn som lærer → "Retorikkduellen (live)" i sidemenyen → "Start
   «Mobilforbud i friminuttet»".
3. Del 6-sifret kode med elevene. De går til `/duell` på egne enheter (ingen konto
   trengs) og skriver inn koden + fornavn.
4. Lærer trykker "Start duellen" når minst 2 (og et likt antall) elever har blitt
   med - de fordeles automatisk, tilfeldig, på Lag A og Lag B.
