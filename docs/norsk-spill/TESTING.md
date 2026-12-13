# Testing – Retorikkduellen

Som for Nettverket: ekte Playwright-browserautomasjon mot en kjørende `npm run dev`,
testdata (`qa-*@example.com`) ryddet opp etter hver kjøring, ingen ekte elevdata.

## Kjørte scenarier (alle bestått)

**Kjernemekanikk, 2v2 (`qa_retorikk.js`)**
- Lærer registrerer seg, logger inn, oppretter en Retorikkduellen-økt
  ("Mobilforbud i friminuttet") uten klassetilknytning.
- 4 elever kobler seg til via `/duell` med kode + fornavn, uten konto.
- Lærer starter duellen → elevene fordeles tilfeldig, men likt, på Lag A/Lag B
  (verifisert: nøyaktig 2 på hvert lag).
- Kortstokken (12 kort) blandes og deles likt (6/6) mellom lagene - verifisert ved
  at begge lag til slutt har 0 kort igjen etter at alle 12 er spilt.
- Spill-fasen kjørt gjennom alle 12 kortene: spillende lag velger et kort fra sin
  (skjulte) hånd, motstanderlaget velger enten "La stå" eller et fallitt-kall med
  riktig navngitt feilslutning. Testen "spiller smart" (kjenner fasiten fra
  `mobilforbud.ts`) og verifiserer at riktige fallitt-kall faktisk scorer og at et
  dobbeltklikk/en treg klientoppdatering som fører til et REDUNDANT kall på et
  allerede avgjort kort er et trygt no-op (se "Funn" under).
- Alle 4 elever skriver individuell refleksjonstekst; fase går til "resultat" først
  når alle 4 har levert (verifisert: ingen går videre før siste elev har levert).
- Sluttresultat (poengstilling + vinnerlag) vises identisk på alle 4 elevskjermer OG
  på lærerens skjerm, og hver elev ser sin EGEN refleksjonstekst igjen (ikke andres).

**Klasse-/Base-tilknytning + idempotens (`qa_retorikk_base.js`)**
- En økt knyttet til en klasse spilles gjennom 1 mot 1 til resultat (uavgjort,
  6-6, siden testen bevisst lot alle kort stå uprøvd for å isolere base-testen fra
  kortspill-logikken).
- "Lagre til klassens base" oppdaterer `RetorikkBase` korrekt (mestring forblir 50
  når ingen fallitt-kall er gjort - riktig iht. `oppdaterBaseEtterDuell`s andel=0.5
  nøytral-regel).
- **Regresjonstest for dobbeltskriving** (samme mønster som Nettverket, men denne
  gangen bygget inn FRA START i stedet for oppdaget via bug - se DECISIONS.md): to
  raske `skrivTilBase`-kall mot samme økt endrer Basen likt som ett kall - "1
  duell(er) gjennomført", ikke 2.

## Reelt funn under testing (ikke en bug i appen - en nyttig bekreftelse)
Under 2v2-testen oppsto et par tilfeller der én elevs klient viste et allerede
avgjort kort som fortsatt "ventende" (på grunn av normal poll-forsinkelse på inntil
1,5s) og testen forsøkte et nytt fallitt-kall/la-stå-kall på et kort som allerede var
avgjort server-side. Motoren sin rene funksjon (`fallittKall`/`laStaa` sjekker
`state.ventendeKortId` og `lag !== siste.lag`) gjorde disse forsøkene til trygge
no-op-kall (samme beskyttelsesmønster som hindrer dobbeltskriving generelt - se
`oppdaterOkt`s `if (state === gammel) return state` i `motor.ts`). Ingen feil
poengsum eller dobbelttelling oppstod. Dette er en positiv bekreftelse av at det
generelle optimistisk-låste mønsteret er robust mot nettopp denne typen
klient-forsinkelse, ikke bare mot det spesifikke "lagre til base"-tilfellet.

## Ikke testet ennå / bevisst utenfor v1-scope
- Mer enn 2 lag / flere samtidige duellbord i én økt.
- En elev som mister nettverk midt i en duell og kobler til på nytt.
- Flere saker enn "Mobilforbud i friminuttet" (kun 1 sak i v1, samme begrunnelse
  som Nettverkets v1).
- Lærerens evne til å se full kort-for-kort-historikk (kun aggregerte tall vises på
  lærersiden i v1 - full historikk er synlig på hver elevskjerm).
