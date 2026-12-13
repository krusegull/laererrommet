# Testing – Forhandlingsbordet

Samme ærlige format som de to andre spillene: ekte Playwright-browserautomasjon mot
en kjørende `npm run dev`, testdata (`qa-*@example.com`) ryddet opp etter hver
kjøring, ingen ekte elevdata.

## Kjørte scenarier (alle bestått)

**Kjernemekanikk, 6 elever / 3 delegasjoner (`qa_forhandling.js`)**
- Lærer oppretter en økt ("Klimatoppmøtet") uten klassetilknytning.
- 6 elever kobler seg til via `/delegasjon`. Lærer starter forhandlingen → elevene
  fordeles tilfeldig, men likt, på de 3 delegasjonene (verifisert: nøyaktig 2 pr.
  delegasjon).
- Alle 3 runder spilt gjennom: i hver delegasjon foreslår ett medlem et standpunkt,
  og et ANNET medlem bekrefter - verifisert at standpunktet først låses («🔒») etter
  nøyaktig to ulike bekreftelser, og at runden automatisk går videre når alle 3
  delegasjoner har låst.
- Sluttresultatet (klima 100 - klemt ved taket, økonomi 5, tillit 77) stemmer EKSAKT
  med manuell utregning av summen av ambisjonsnivå-deltaene fra `motor.ts`s
  `AMBISJON_DELTA`-tabell for de valgte opsjonene (alle 3 delegasjoner valgte "høy
  ambisjon" i alle 3 runder) - verifisert tall for tall, ikke bare "noe endret seg".
- Alle 6 elever skriver individuell refleksjon; resultatfasen vises først når ALLE
  har levert. Hver elev ser sin EGEN tekst igjen, ikke andres.

**Uenighet-straff + klasse-/base-tilknytning + idempotens (`qa_forhandling_base.js`)**
- I runde 1 blir kun 2 av 3 delegasjoner enige (foreslår OG bekrefter). Den tredje
  (Industria) foreslår, men bekrefter ALDRI - verifisert at lærerens dashbord ikke
  viser den som låst.
- Lærerens "Lås runde"-sikkerhetsventil brukt for å tvinge runden videre - verifisert
  at økta går til runde 2, og at den ulåste delegasjonen fikk uenighet-straffen i
  stedet for å blokkere resten av klassen permanent.
- Runde 2 og 3 spilt gjennom normalt (alle velger "middels"-opsjonen denne gangen).
- Sluttresultatet (klima 83, økonomi 34, tillit 58) stemmer EKSAKT med manuell
  utregning av uenighet-straffen (runde 1) + to runder med "middels"-delta (runde
  2-3) - verifisert tall for tall, ikke bare "noe endret seg".
- "Lagre til klassens base" oppdaterer `SamfunnBase` korrekt (gjennomsnitt av
  startverdi 50 og sesjonens sluttverdi - 67/42/54, verifisert eksakt).
- **Regresjonstest for dobbeltskriving** (samme mønster som de to andre spillene,
  bygget inn FRA START denne gangen): to raske `skrivTilBase`-kall mot samme økt
  endrer Basen likt som ett kall - "1 forhandling(er)", ikke 2.

## Ikke testet ennå / bevisst utenfor v1-scope
- Mer enn 3 delegasjoner / mer enn 6-18 elever.
- En elev som mister nettverk midt i en forhandlingsrunde og kobler til på nytt.
- Flere saker enn "Klimatoppmøtet".
- Skjermleser-testing (samme åpne punkt som de to andre spillene).
