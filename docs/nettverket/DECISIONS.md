# Beslutninger – Nettverket (tverrfaglig læringsspill)

## Utvidet mandat (mottatt under bygging av spill 1)
Brukeren har godkjent konseptet og gitt fullt autonomt utviklingsmandat for:
1. **Nettverket** – tverrfaglig læringsspill (dette dokumentet)
2. **Norsk-spill** – eget konsept, egen identitet, etter samme prosess
3. **Samfunnsfag-spill** – eget konsept, egen identitet, etter samme prosess

Prioritert rekkefølge er eksplisitt: fullfør og kvalitetssikre spill 1 FØR spill 2/3 startes.
Sikkerhetsrammer (uendret): ingen ekte elevdata, ikke publiser/distribuer eksternt (ikke merge til main
som auto-deployer til produksjon), ikke eksponer hemmeligheter, ingen økonomiske kostnader, ingen
irreversible endringer utenfor prosjektet.

## Teknisk tilnærming for Nettverket
- Gjenbruker KRUTTØNNA-mønsteret (`src/lib/live/kruttonna.ts`, `/api/live/*`, `/delta`) for sanntid:
  polling (ikke websockets), tilstand utledet lazy, token-basert elevtilgang uten innlogging.
- Lærerdel bygges inn i Lærerrommet (gjenbruker NextAuth-innlogging).
- Elevdel: ny offentlig side (token-basert, ingen innlogging), analogt med `/delta`.
- Starter med ÉN sak ("Vannkrisen", 4 roller: Økonom/matte, Forsker/naturfag,
  Planlegger/samfunnsfag+etikk, Kommunikator/norsk) hardkodet i en egen modul
  (analogt med `bank.ts`), IKKE et generisk forfatterverktøy ennå – validerer mekanikken
  først, generisk modulgrensesnitt kommer når sak nr. 2 skal bygges.
- Persistent "Base"-tilstand pr. klasse (tillit/økonomi/miljø-målere) – dette er den
  vedvarende verdenen som utvikler seg sak for sak.
- Mekanismer implementert for å håndheve reell interavhengighet:
  1. Rollefiltrert visning (server skjuler andre rollers info – samme prinsipp som
     Kruttønnas `visning()`-funksjon for ledninger/tekniker).
  2. Fagoppgave må løses riktig (med veiledende hint, ikke "feil") før rollens
     nøkkelfunn avsløres.
  3. "Lagsjekk" – ett felles spørsmål vises når alle roller er klare; krever at
     minst 3 av 4 kjenner til en annen rolles funn før beslutningsskjermen åpnes.
  4. Beslutningsskjermen krever alle 4 roller "klare" før den i det hele tatt vises.
  5. Konsekvens er alltid gradert (tillit/økonomi/miljø-deltaer), aldri riktig/feil.

## Bevisst UTELATT i denne første versjonen (dokumentert som fremtidig arbeid)
- Tvungen rollerotasjon på tvers av flere økter (krever historikk over mange økter –
  naturlig å bygge når sak nr. 2–3 finnes).
- Generisk sak-forfatterverktøy for lærere (bygges når mønsteret er validert med 2+ saker).
- Ekte sanntid/websockets – polling er tilstrekkelig og dokumentert risikoavveining fra
  teknisk-rapporten (se artifact-dokumentet "Læringsunivers for ungdomsskolen").

## Viktig funn under testing: Next.js 16 bruker `src/proxy.ts`, ikke `middleware.ts`
Denne Next.js-versjonen har omdøpt middleware til "proxy" (se AGENTS.md sin advarsel om
brytende endringer). Autentiseringssperren ligger i `src/proxy.ts` med en eksplisitt
matcher-liste over offentlige ruter. Alle nye offentlige elev-ruter (uten innlogging) MÅ
legges inn der, ellers blir de usynlig omdirigert til /login - oppdaget fordi
`/koble-til`, `/api/nettverket/bli-med` og `/api/nettverket/spiller` i utgangspunktet
manglet fra lista. Husk dette for Norsk- og Samfunnsfag-spillene også.

## Funn under E2E-testing: dobbeltskriving til Basen
Playwright-testen `qa_nettverket_base.js` avdekket at "Lagre til klassens base"-knappen
ikke var beskyttet mot dobbeltklikk/gjentatte forsøk server-side (til tross for en
kommentar i koden som hevdet det var "idempotent via status-sjekk på klientsiden" – det
var det ikke). To raske `skrivTilBase`-kall ville ha lagt konsekvensene til Basen to
ganger. Fikset ved å legge til et `baseLagret`-felt i `OktState` (motor.ts) som settes
atomisk via samme optimistisk-låste `oppdaterOkt`-mønster som resten av motoren bruker
(`merkBaseLagret()`), FØR selve skrivingen til `NettverkBase`-tabellen. Klientsiden
(`NettverketOktSide.tsx`) viser nå en bekreftelse ("✅ Lagret til klassens base") og
skjuler knappen i stedet for å la læreren klikke på nytt. Verifisert med et dedikert
dobbeltkall-testtilfelle: Basen endres identisk enten den skrives til én eller to ganger.
