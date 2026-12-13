# Kritisk gjennomgang – Retorikkduellen (v1, "Mobilforbud i friminuttet")

Samme ærlige, bevis-baserte format som Nettverkets KRITISK-GJENNOMGANG.md.

| Dimensjon | Score | Begrunnelse |
|---|---|---|
| Teknisk stabilitet | 8 | Helt deterministisk scoring (ingen live KI), `baseLagret`-idempotens bygget inn og regresjonstestet. Under E2E-testing oppsto reelle tilfeller av poll-forsinket klient-tilstand som forsøkte å handle på et allerede avgjort kort - motorens rene funksjoner gjorde dette til trygge no-op, bekreftet i praksis (se TESTING.md), ikke bare antatt. |
| LK20-forankring | 7 | Ekte, verbatim kompetansemål fra GJELDENDE læreplan (NOR01-08) - samme kvalitetsnivå som Nettverket. Trukket samme poeng som Nettverket for at målene er generelle, ikke skreddersydde til akkurat denne saken. |
| Pedagogisk kvalitet | 7 | Fallitt-kall krever at eleven navngir den SPESIFIKKE feilslutningen (ikke bare "dette er feil") - mer presist krav til begrepsbruk enn Nettverkets flervalgsoppgaver. Individuell refleksjonstekst gir et ekte skriftlig produkt. Trukket for at selve kortinnholdet er statisk/forhåndsavgjort - elevene vurderer, men produserer ikke selv retorikk før refleksjonsteksten. |
| Samarbeid | 6 | Svakere enn Nettverket på denne dimensjonen, og det bør sies ærlig: et lags hånd er delt, men IKKE noe serverhåndhevet tvinger laget til å diskutere før en handling utføres - én elev kan i praksis spille kort og fallitt-kalle alene uten å rådføre seg med laget, siden API-et godtar handlingen fra hvem som helst med riktig `lag`. Nettverkets "lagsjekk" hadde en eksplisitt terskel (minst 3/4 riktige) som TVANG muntlig deling; Retorikkduellen har ingen tilsvarende sperre. Dette er den klart største pedagogiske svakheten sammenlignet med spill 1, og bør vurderes fikset før spill 3 designes (f.eks. et "foreslå kort"-steg der en annen på laget må bekrefte før det faktisk spilles). |
| Spillglede | 7 | Forbedring fra Nettverkets 5, som tiltenkt: skjult informasjon + ekte risk/reward (et feil fallitt-kall koster poeng) gir en tydeligere "spill-følelse" enn en flervalgs-oppgavekjede. Fortsatt tekstbasert uten lyd/animasjon - ikke en maksscore, men en reell, målbar forbedring på akkurat den dimensjonen forrige gjennomgang pekte ut som svakest. |
| Visuell kvalitet | 6 | Samme nivå som Nettverket - konsistent mørkt tema, emoji som appellform-ikoner, god kontrast. Ingen ny visuell signatur utover fargepalett. |
| Innovasjon | 6 | Kortbasert bløff/risk-mekanikk for retorikkundervisning er mindre utbredt enn Nettverkets jigsaw-mønster i skolesammenheng - vurdert av spilldesign-agenten som den mest spill-aktige av de 3 spilldesign-konseptene. |
| Brukervennlighet | 6 | Enkel bli-med-flyt. Reell svakhet funnet ved gjennomgang (ikke fikset ennå, se under): når to lagkamerater ser samme "Spill kortet"-knapp samtidig, er det ingen UI-indikasjon på HVEM som faktisk utfører handlingen før den andre sin skjerm oppdaterer ved neste poll (inntil 1,5s forsinkelse) - kan oppleves forvirrende ("hvorfor forsvant kortet fra hånda mi uten at jeg gjorde noe?"). |
| Faglig innhold | 5 | Kun 1 sak (12 kort), samme bevisste, lavt prioriterte begrensning som Nettverket v1. |
| Tilgjengelighet | 6 | Samme vurdering som Nettverket: native HTML-elementer gir tastaturstøtte gratis. Lærdommen fra Nettverkets fokusindikator-bug ble anvendt proaktivt denne gangen - verifisert at `<textarea>` og alle tekstfelt har en synlig fokusstil (`focus:border-rose-300`), ingen tilsvarende brist funnet ved gjennomgang denne gangen. Ikke testet: skjermleser. |
| Praktisk anvendelighet | 6 | Ingen konto for elever, fungerer på egne enheter, lærerovervåkning i sanntid. Samme omfangsbegrensning som Nettverket (kun 1 sak). |

## De tre største svakhetene, i prioritert rekkefølge

1. **Samarbeid er ikke serverhåndhevet** - laget KAN samarbeide, men er ikke TVUNGET
   til det slik Nettverkets lagsjekk tvang muntlig deling. Gitt at "ekte samarbeid"
   er dimensjon 3 av 6 i brukerens eksplisitte prioritering (høyere enn LK20 og
   visuelt, lavere enn polert opplevelse og læring), bør dette rettes FØR spill 3
   designes, slik at samme svakhet ikke arver seg videre. Konkret forslag til
   fiks: innfør et lite "forslag"-steg der kortet som velges av én elev vises som
   "foreslått" til resten av laget, og krever at én ANNEN elev på laget bekrefter
   før det faktisk spilles av-serveren (speiler prinsippet fra Nettverkets
   lagsjekk, tilpasset et tobemannet-minimum-lag).
2. **UX-utydelighet ved delt hånd** - ingen tydelig "noen andre handler akkurat
   nå"-indikator. Lavere prioritet enn punkt 1, men enkel å fikse (en kort
   `sender`-lignende global lås-indikator i UI-et) når punkt 1 uansett endrer denne
   delen av koden.
3. **Faglig innhold/omfang er tynt** (kun 1 sak) - samme, bevisst lavest
   prioriterte svakhet som Nettverket, av samme grunn (brukerens egen rangering
   setter omfang sist).

## Hva som IKKE fikses nå, og hvorfor
Punkt 1 og 2 over er reelle, identifiserte svakheter, men i tråd med mandatets
eksplisitte instruks om å IKKE ofre kvaliteten på forrige spill for å "telle flere
spill" - og motsatt, heller ikke bruke ubegrenset tid på å perfeksjonere spill 2 på
bekostning av å komme i gang med spill 3 - dokumenteres punkt 1 og 2 her som en
konkret, prioritert TODO for en fremtidig iterasjon, i stedet for å blokkere
fremdriften til spill 3 nå. De er ikke kritiske nok til å gjøre spillet ubrukelig
(samarbeid oppstår i praksis naturlig i et lite 2-4-personers lag selv uten en
teknisk sperre), men bør ikke glemmes.

## Neste steg
Gå videre til spill 3 (Samfunnsfag) med samme prosess. Når Retorikkduellen
revideres i en senere iterasjon, prioriter punkt 1 (serverhåndhevet samarbeid)
først - det er den eneste av de tre svakhetene som gjelder en dimensjon brukeren
har rangert over LK20/visuelt/omfang.
