# Forhandlingsbordet

Et flerparts-forhandlingsspill for samfunnsfag. Tre fiktive land (Solvik, Nordøya,
Industria - hver med legitime, ikke-stereotype interesser) forhandler frem en
klimaavtale over tre runder. I hver runde må minst to ULIKE medlemmer av en
delegasjon bli enige om akkurat samme standpunkt før det telles - ingen enkeltelev
kan noensinne forhandle alene på vegne av landet sitt.

Se `DECISIONS.md` for hvorfor dette konseptet ble valgt (av 7 vurderte, se syntesen
av 4 uavhengige subagent-rapporter - spesielt hvordan det retter Retorikkduellens
dokumenterte svakhet rundt manglende serverhåndhevet samarbeid), `TASKS.md`/
`PROGRESS.md` for status, `TESTING.md` for hva som faktisk er verifisert.

## Slik prøver du det lokalt
1. `npm run dev`
2. Logg inn som lærer → "Forhandlingsbordet (live)" i sidemenyen → "Start
   «Klimatoppmøtet»".
3. Del 6-sifret kode med minst 6 elever (2 pr. delegasjon). De går til
   `/delegasjon` på egne enheter (ingen konto trengs) og skriver inn koden +
   fornavn.
4. Lærer trykker "Start forhandlingen" når minst 6 elever har blitt med - de
   fordeles automatisk, tilfeldig og mest mulig likt, på de 3 delegasjonene.
5. Hvis en delegasjon står fast, kan læreren bruke «Lås runde» for å tvinge
   forhandlingen videre - den ulåste delegasjonen får da en uenighet-straff i
   stedet for å blokkere resten av klassen.
