# Lærerrommet+ — visjonen for et samlet lærerverktøy

Dette dokumentet beskriver tankegangen bak denne branchen (`plattform-2027`). Målet er å svare på
spørsmålet: *hvordan ser det beste, samlede lærerverktøyet i Norge ut, hvis vi bygde det på nytt i dag
— og hva skal til for at Oslo kommune sier ja?*

**Ingen endringer her går til `main` uten at Eirik ber om det.** Alt ligger på en egen branch.

## 1. Hva er faktisk nytt her

Dette er IKKE et nytt produkt fra bunnen av - det er Lærerrommet, videreutviklet, med alt som allerede
er bygget samlet på én plass, pluss to nye ting:

1. **Forsiden** (`/`) er skrevet om fra en enkel innloggingsside til en ordentlig produktside - det
   beslutningstakere (rektor, kommune) faktisk ser når de vurderer verktøyet.
2. **Dashbordet** (`/dashboard`) er bygget om til et ordentlig knutepunkt som viser og lenker til ALT:
   de tre nye spillene, Læringsportalen, og alle eksisterende verktøy, gruppert logisk.
3. **Ny side for skoleledelse** (`/skoleledelse`) - et konsept-dashbord som viser hva en rektor/kommune
   ville sett hvis flere lærere på skolen brukte verktøyet. Tydelig merket som illustrasjon med
   eksempeldata, ikke en påstand om ekte, levende statistikk.

## 2. Konkurrentlandskap (hvorfor dette er annerledes)

- **Kahoot** (norsk opprinnelse, NTNU) - verdens mest kjente quiz-verktøy for klasserommet. Glimrende på
  engasjement, men har ingen kobling til læreplanmål, ingen vurderingsstøtte, og ingen kontinuitet
  mellom økter (hver quiz er isolert).
- **Blooket, Quizizz** - amerikanske konkurrenter til Kahoot, samme begrensning.
- **ClassDojo** - sterkt på atferd/engasjement og foreldrekontakt, svakt på selve undervisningsfaget.
- **Visma InSchool / IST (brukt av Osloskolen i dag)** - administrativt tungt (fravær, karakterer,
  meldinger), ikke bygget for daglig undervisningsplanlegging eller elevengasjement.
- **Showbie/Seesaw** - elevportefølje, men ingen spill/konkurranse-dimensjon.

**Det ingen av disse har, og som Lærerrommet+ har:** spill og konkurranser som er forankret i ekte
kompetansemål (LK20, verifisert mot udir.no - ikke hallusinert), EN sammenhengende elevhistorikk på
tvers av spill/vurdering/poeng (ikke isolerte økter), og vurderingsverktøy med KI-støtte som aldri
erstatter lærerens faglige skjønn.

## 3. Personvern - hva som faktisk stemmer, og hva som gjenstår

Dette selges til en kommune. Da må vi være presise, ikke selgende, om personvern:

**Allerede bygget inn (sjekkbart i koden):**
- KI (ai-forslag, veilederen) mottar ALDRI fullt elevnavn - bare en pseudonym `label` (f.eks. "Elev 3").
- Elevene i de tre nye spillene og i Læringsportalen logger seg ALDRI inn, og appen ber aldri om
  personopplysninger fra dem direkte (kode/token, ikke navn+passord).
- Læringsportalen (den offentlige konkurransedelen) lagrer alt i elevens egen nettleser (localStorage) -
  ingenting sendes til en server.
- KI-forslag fylles kun inn i et utkast lokalt i nettleseren; læreren må aktivt trykke lagre før noe
  (score, tilbakemelding) faktisk lagres - KI tar aldri den endelige avgjørelsen selv.

**Det vi IKKE kan påstå, og som er opp til kommunen:**
- Dette er ikke automatisk "GDPR-godkjent" eller "Datatilsynet-godkjent" - slike godkjenninger finnes
  ikke som en ferdig sertifisering man kan kjøpe seg til. Det kommunen selv må gjøre er en formell
  personvernkonsekvensvurdering (DPIA) og en databehandleravtale med den som drifter tjenesten, slik
  KS SkoleSec sin veileder beskriver. Det er en institusjonell beslutning - ikke noe en kodebase alene
  kan vedta på vegne av kommunen.
- **Feide-innlogging er ikke bygget ennå.** De fleste kommuner krever Feide (nasjonal innloggings-
  føderasjon for skole) for verktøy som brukes av mange skoler, i stedet for e-post/passord. Dette står
  som punkt 1 på veikartet under - det er trolig det første en innkjøper i Oslo kommune vil spørre om.

## 4. Tilgjengelighet (lovkrav for offentlig sektor)

Norske kommuner er lovpålagt universell utforming av IKT (WCAG 2.1 AA, forskrift om universell
utforming av IKT). De nye sidene i denne branchen er bygget med dette som utgangspunkt (semantisk HTML,
fokus-indikatorer, kontrastforhold, alt-tekst), men en FULL WCAG-revisjon er ikke gjort i denne økten -
det bør gjøres før noe pitches formelt.

## 5. Pedagogisk forankring

Alt innhold i spillene og konkurransene er bygget mot verifiserte LK20-kompetansemål (hentet direkte fra
udir.no, ikke fra hukommelse - læreplanen ble revidert 1.8.2026 og flere "kjente" kodenummer ble
ugyldige underveis i dette prosjektet, noe som bekrefter hvorfor dette prinsippet er riktig). Dette er
en reell differensiator mot Kahoot/Blooket, som ikke har noen kobling til norsk læreplan i det hele tatt.

## 6. Hva som gjenstår før dette er klart til å vise fram for ekte

1. **Databasemigrasjon:** de tre spillenes nye tabeller må legges til i den virkelige databasen appen
   bruker i drift (se egen samtale med Eirik om dette - jeg har ikke tilgang til den ekte
   tilkoblingsstrengen fra denne økten).
2. **Feide-innlogging** - se punkt 3.
3. **Full WCAG-revisjon** med automatiserte verktøy (axe/Lighthouse) og manuell tastaturnavigasjon.
4. **Ekte DPIA og databehandleravtale** - kommunens egen prosess, ikke noe som bygges i kode.

## 7. Salgsstrategi: samlet produkt, smalt salg

To spørsmål ble stilt eksplisitt og besvart med research, ikke synsing (2026-12-13):

**Bør vi bygge/selge én samlet plattform, eller en ren, smal undervisningsapp?**
Data peker på å holde PRODUKTET samlet: norsk skole har en dokumentert, raskt voksende
fragmentering - 660 ulike digitale tjenester tilgjengelig via Feide (opp fra ~160 i 2020,
Udir/Utdanningsspeilet 2024), og forskning (bl.a. UiO-forsker Simona Bernotaite, Stortingets
funn om at 65 % av lærere ikke opplever å ha nok tid til å ta i bruk nye digitale verktøy)
peker på verktøysjungelen selv - ikke mangel på enkeltverktøy - som lærernes faktiske problem.

**Men da er problemet DPIA/anskaffelse, ikke produktarkitektur.** Jo bredere datascope
(vurdering, elevdata over tid), jo lengre godkjenningsprosess i en kommune. Løsningen er å
holde produktet samlet, men gjøre SALGET faset/modulært: start med det laveste-DPIA-risiko-
modulen (spill/Læringsportalen, ingen elevinnlogging, ingen varig lagret elevdata), og utvid
til vurdering/klasseledelse først når en databehandleravtale uansett må på plass. Dette er
grunnen til fase-stigen på `/skoleledelse` (Fase 1 → 2 → 3) og forslaget om bruksbasert
betaling à la KS' BRUK-/AVT-modell i Fase 1 (pilotert med bl.a. Oslo kommune).

Dette er IKKE en motsetning - "produktet er samlet" og "salgsmotoren er modulær" er to
forskjellige akser. Se `docs/idebank.md`, seksjonene "Hvem selger vi til?" og
"Forretningsmodell" (2026-09-01) for den bredere kunde-/kanalanalysen dette bygger videre på,
inkludert konklusjonen om at B2C/enkeltlærer-salg er den svakeste veien grunnet
personvernrisiko, og at "Europa/utlandet" er urealistisk på kort sikt siden hele
kunnskapsgrunnlaget (LK20, Oslo kommunes KI-retningslinjer, norsk GDPR-tolkning) er
Norge-spesifikt.

## 8. Navnevalg

Jeg har kalt denne versjonen **«Lærerrommet+»** i tekstene - samme kjente navn, signaliserer at det er
en videreutvikling, ikke et konkurrerende produkt. Endre gjerne om du vil ha noe annet.
