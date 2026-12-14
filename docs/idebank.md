# Idébank — ikke bygget ennå

Ideer produkteier (krusegulliksen@gmail.com) har nevnt underveis, men som
eksplisitt **ikke** skal bygges før det er tatt en egen avgjørelse om det.
Oppdateres etter hvert som flere ideer kommer opp eller blir avklart.

## Vurdering (nevnt 2026-08-25 — "HUSK dette")

Vurdering må inn som en egen kategori i appen. Kjerneprinsipp produkteier
understreket eksplisitt: **eleven skal vite på forhånd når den skal bli
vurdert** — ikke overraskes av vurdering i etterkant.

Rammen produkteier ga: **vurdering av læring, for læring, som læring**
(dette er en kjent pedagogisk tredeling — sammenfaller med Udirs eget
rammeverk "Vurdering for læring", som trolig bør sjekkes opp mot når
funksjonen skal spesifiseres nærmere):
- **Vurdering AV læring** — oppsummerende (f.eks. karakter, standpunkt)
- **Vurdering FOR læring** — underveis, med mål om å forbedre videre læring
- **Vurdering SOM læring** — eleven er selv aktiv i egen vurdering (egenvurdering, refleksjon)

Uavklart: nøyaktig hvordan dette skal manifestere seg i appen (egen
seksjon under Tilbakemeldingslogg? En helt egen "Vurdering"-fane? Kobling
til KI-veilederens eksisterende kunnskap om Osloskolens retningslinjer?).

**Oppdatering 2026-09-01**: produkteier er med i et vurderingsnettverk og
understreker at skillet mellom **underveisvurdering** og **sluttvurdering**
er sentralt og må forstås riktig når dette bygges — dette er ikke bare en
fargekategori i kalenderen (se "Fag i kalenderen med fargenyanser" som
allerede er bygget for `undervisning`-kategorien; `vurdering` har fortsatt
ingen egen struktur utover fargen). Produkteier signaliserer at dette er
et område de har reell fagkompetanse på og ønsker involvering i når det
spesifiseres — bør trolig avklares i egen samtale før bygging, ikke bare
implementeres ut fra denne notatteksten alene.

### Forskningsgjennomgang av vekting, tilbakemelding og personvern (2026-11-29)

Produkteier delte et ChatGPT-svar om forskning på vekting av
vurderingskriterier for norsktentamen, og ba om en bredere gjennomgang:
er ChatGPTs forslag noe å bygge inn, bør vi tenke mer på læreplanen når
vi vurderer, forstår elevene tilbakemeldingene våre, og finnes det en
lovlig vei for navn/elevtekster + KI innenfor Oslo kommunes
retningslinjer? Eksplisitt krav fra produkteier: **læreren skal fortsatt
ta de viktigste beslutningene — KI skal ikke få hele ansvaret.**

Gjorde et research-søk (WebSearch, flere kilder) og krysslest funnene mot
koden slik den sto etter Fase A (fargekodet Word-eksport, fokusInstruks,
forskningsforankret system-prompt — se tidligere historikk i denne
filen/commit-loggen). Konklusjonen er at **det meste av det som ble spurt
om allerede er bygget riktig** — research bekreftet eksisterende
arkitektur oftere enn den avdekket mangler. Ett konkret tillegg ble
identifisert og bygget (se siste punkt).

**1. Vekting/analytisk vurdering.** Skrivesenterets NTNU-rapport for
Udir (2025, "Utvikling av ny eksamen i norsk for 10. trinn, vg2yf og
vg3") og Udirs eget rammeverk for eksamensoppgaver støtter **analytisk**
vurdering (hvert kriterium vurdert separat) over holistisk, og sier
eksplisitt at eleven/sensor skal kjenne til hva som vektlegges tyngst.
Dette er allerede appens design: frie, lærerdefinerte, vektede
kriterier, vurdert ett om gangen av KI-en (`ai-forslag/route.ts`), med
lærer-justerbar vekting. **Ingen ny vektingslogikk er bygget.**
ChatGPTs konkrete prosenttabell (oppgaveforståelse 25 %, innhold 25 %,
språk 20 %, struktur 15 %, formalia 10 %, kildebruk 5 %) er **ikke** en
offisiell Udir-vekting — ChatGPT sier dette selv, og Skrivesenterets
egen rapport nevner at en utprøving fant at oppgitte vektingsprosenter
ikke endret lærernes holistiske vurderinger, og at Udir på
rapporttidspunktet ikke hadde innført en analytisk poengmodell. Den bør
derfor ikke bygges inn som en fast mal/standard. Korrigerer også en
detalj fra ChatGPTs svar: Normprosjektet (NTNU/Skrivesenteret/UiO/UiA)
har **seks** vurderingsområder (Kommunikasjon, Innhold, Tekstoppbygging,
Språkbruk, Rettskriving og tegnsetting, Bruk av skriftmediet), ikke sju
som oppgitt.

**Det ene konkrete tillegget som ble bygget**: et valgfritt
kompetansemål-felt (LK20) per kriterium (`kompetansemaal` på
`VurderingsKriterium`), fritekst skrevet av læreren selv — ikke hentet
automatisk fra en Udir-API. Adresserer direkte Udirs prinsipp om at
vektlegging skal være kjent/etterprøvbar: feltet gis til KI-en som
kontekst (kommentaren skal vurdere opp mot nettopp det oppgitte målet),
og vises i kursiv bak kriterienavnet i "Vurdering per kriterium" i
eksportert Word-dokument, altså synlig for eleven.

**2. Forstår elevene tilbakemeldingene?** Bueie (2017, UiO-avhandling
"Slike kommentarer er de som hjelper") fant at elever i hovedsak
forstår lærerkommentarer godt, men at **fargekoder spesifikt** er der
elever oftest misforstår. Sjekket mot `src/lib/vurdering/docxContent.ts`
— `buildIntroLegend()` gir allerede eleven en tydelig fargeforklaring
(rosa/gult/grønt) øverst i hvert eksportert dokument, bygget i en
tidligere fase av denne sesjonen. **Allerede korrekt — ingen endring.**
Bueie (2015) og Eriksen (2017) finner også at elever foretrekker
kommentarer som forklarer HVA som er bra/dårlig og HVORFOR, ikke bare
flagger feil; system-prompten i `ai-forslag/route.ts` krever allerede
dette for alle fargekategorier (rosa/gult/grønt). Bekreftet, ingen
endring.

**3. Gir læreren fra seg ansvaret til KI-en?** Sjekket GDPR artikkel 22
(automatiserte avgjørelser) opp mot `ElevtekstEditor.tsx`: KI-forslaget
fylles kun inn i lokale, redigerbare utkast (`scoreDraft`,
`feedbackDraft`, `feedForwardDraft`) — score/karakter/tilbakemelding
lagres først når læreren selv trykker lagre, som en separat PATCH. Rene
beslutningsstøtte-systemer (der et menneske tar den faktiske
avgjørelsen) faller utenfor art. 22. **Allerede korrekt arkitektur** —
bekrefter at "læreren tar de viktigste beslutningene" er sant i koden,
ikke bare i prompt-teksten.

**4. Lovlig bruk innenfor Oslo kommunes retningslinjer?** Oslo kommunes
offisielle KI-veileder (oslo.kommune.no, "Kunstig intelligens (KI) i
Osloskolen") sier at personopplysninger om elever **aldri** skal deles
med KI, og at KI ikke kan erstatte lærerens faglige skjønn. Appen sender
allerede kun en pseudonym `Student.label` til KI-en (aldri fullt navn) —
dette stemmer med retningslinjen. Restrisikoen er identifiserbar
informasjon skrevet INNI selve elevteksten (f.eks. om eleven selv
skriver eget navn/adresse i løpende tekst) — allerede identifisert i
"Personvern ved opplasting av elevtekster" over, fortsatt "ikke bygg før
det bes om". KS SkoleSec sin DPIA-veileder for KI i læringsressurser
bekrefter at KI-basert vurdering av elevdata typisk krever en
personvernkonsekvensvurdering (DPIA) utført av skoleeier/kommune, og at
dette kan være vanskelig å forene med prinsippene om åpenhet,
dataminimering og formålsbegrensning. **Dette er en institusjonell/
juridisk avgjørelse produkteier må ta med skole/kommune selv — ikke noe
som kan "kodes til" compliance alene.** Det finnes ingen generell norsk
Datatilsynet-veiledning spesifikt om KI-støttet elevvurdering (kun
tilsynsrapporter/sandkasseprosjekter), så dette bør sjekkes direkte mot
datatilsynet.no og osloskolen.no før en eventuell skole-/kommunesamtale,
ikke tas som endelig avklart her.

**Konklusjon**: ingen ytterligere kode bygget utover kompetansemål-
feltet — en bevisst konklusjon av at research i hovedsak bekreftet at
appens eksisterende arkitektur (analytisk vurdering, fargelegende,
lærer-i-kontroll, pseudonymisering) allerede følger god forskning og
Oslo kommunes egne retningslinjer, ikke at mindre ble gjort enn spurt
om.

## Kategori: Struktur i hverdagen (nevnt 2026-08-25)

Samlekategori for lærerens daglige/ukentlige struktur. Avklart med
produkteier: **Vikarplanleggeren og Timeplan er to separate idéer**, ikke
én — men hører sammen under denne kategorien. Tenkt å vises på forsiden
under en egen fane/seksjon kalt "Struktur i hverdagen".

### Vikarplanleggeren

Kun nevnt som overskrift, ingen detaljer avklart ennå. Mulig sammenheng
med "Abonnement" — uklart om det betyr en betalt tilleggsfunksjon for
Vikarplanleggeren spesifikt, eller en egen idé om betalingsmodell for
appen generelt.

### Timeplan

"Vi trenger en egen timeplan." Ingen detaljer avklart. Kan overlappe med
den allerede eksisterende "Kalender"-plassholderen på dashbordet
("Kommer snart") — bør avklares om det er samme idé eller noe annet.

## Lydopptak + transkribering (nevnt 2026-08-25)

Ta opp lyd og få det transkribert. Ingen detaljer om bruksområde ennå
(møtenotater? undervisningsøkter? elevsamtaler?). Merk: hvis dette
gjelder opptak som involverer elever, reiser det et eget, betydelig
GDPR-spørsmål utover det appen allerede håndterer (samtykke, lagring,
sletting av lydfiler er en annen risikoklasse enn tekstnotater).

**Oppdatering 2026-09-21 — konkretisert bruksområde og personvernløsning
(produkteier)**: bruksområdet er blant annet fagsamtaler (elevsamtaler).
Her må personvern rundt selve opptaket tenkes nøye gjennom. Forslag:
**lokal "voice note"-løsning** — opptaket lagres kun lokalt (på lærerens
enhet), ikke hos en ekstern tjeneste. Poenget er eierskap til dataen: med
lokal lagring er det ingen tredjepart som "eier" eller sitter på opptaket,
i motsetning til f.eks. ChatGPT, som (ifølge produkteier) lagrer data i
minimum 30 dager hos leverandøren.

Henger sammen med appens øvrige personvernlinje (jf. "Personvern ved
opplasting av elevtekster" under "Utfordringer og hensyn", og prinsippet
om at ingen elevdata skal sendes til eksterne tjenester i
avviksdeteksjon-ideen) — samme "ingen data ut av huset"-tankegang gjelder
her, bare for lyd i stedet for tekst. Uavklart: hvordan transkribering skal
skje hvis selve lydopptaket ikke skal forlate enheten (lokal
transkriberingsmodell, à la Ollama-alternativet nevnt under
avviksdeteksjon-ideen?), hvor lenge/om lydfilen skal beholdes etter
transkribering, og samtykkeflyt for eleven/foresatte.

## KI-samskriving av undervisningsopplegg (nevnt 2026-08-25)

"Læreren kan selv lage undervisningsopplegg sammen med KI." Bevisst
sekvensert til *etter* den manuelle Undervisningsbanken (bygget, ikke
ferdig QA-testet/merget per 2026-08-25), for å unngå å bygge to store
ting samtidig.

## Klikkbar kildevisning i KI-veilederen, à la NotebookLM (nevnt 2026-08-25)

I stedet for kun lenker til hele kildesider (nåværende løsning, PR #9):
del kildene opp i nummererte, lagrede tekstbiter (f.eks. `oslo-3`,
`pfdk-4-2`), la KI-en sitere med bit-ID, og vis den eksakte lagrede
teksten ved klikk — ikke noe KI-en gjenskaper der og da. Venter på
avklaring om denne skal bygges før eller etter Undervisningsbanken er
ferdigstilt.

## Eksterne læringsressurser, f.eks. NDLA (nevnt 2026-08-25)

Mulighet for å legge inn lenker til eksterne læringsressurser (NDLA
nevnt som eksempel) — trolig som en egen kategori/ressurstype, adskilt
fra opplastede filer/tekst. Uavklart om dette bør være en egen seksjon,
eller en tredje ressurstype inni Undervisningsbanken (tekst / fil /
ekstern lenke) i tillegg til de to som allerede er bygget.

## Neste-generasjons samskriving i Lærerrommet (nevnt 2026-09-01)

Problem med dagens løsninger (Google Docs m.fl.): frittflytende dokumenter
uten struktur, svak håndtering av eierskap/roller, kommentarer som blir
borte i støyen, og ingen kontekstbevisst AI-støtte i selve skriveflyten.

Konsept — særlig relevant for Undervisningsbanken og Felleskalender:

1. **Blokk-basert struktur i stedet for flatt dokument** — undervisningsopplegg
   bygges av gjenbrukbare blokker (mål, aktivitet, vurderingskriterier,
   ressurser) i stedet for løs tekst. Gjør det lettere å remixe andre
   læreres opplegg uten å starte fra scratch.
2. **Lokal-first / CRDT-basert redigering** — lærere kan redigere offline
   (f.eks. på skolen med dårlig nett) og synke sømløst senere, uten
   "noen andre redigerer akkurat nå, vent litt"-friksjon.
3. **Rolle- og eierskapsbevisst samarbeid** — tydelig hvem som er
   opphavsperson til et opplegg, hvem som har bidratt med endringer, og
   hvem som må godkjenne før det publiseres i banken — mer strukturert
   enn anonyme forslag.
4. **Strukturerte kommentarer/tilbakemeldinger** — kommentarer knyttes til
   spesifikke blokker og kan filtreres/spores over tid, f.eks. "alle
   kommentarer om vurderingskriterier på tvers av mine opplegg."
5. **KI-veilederen inn i selve skriveflyten** — ikke bare en chatbot ved
   siden av, men KI som foreslår forbedringer direkte i opplegget mens man
   skriver, basert på PfDK-rammeverket og Oslo kommunes KI-retningslinjer
   som allerede er kunnskapsbasen.

Foreslått plassering i roadmapen: naturlig utvidelse av Undervisningsbanken.
Kan starte enkelt med blokkstruktur + strukturerte kommentarer, og bygge på
CRDT/offline-støtte og dypere KI-integrasjon som en senere iterasjon når
kjernen er validert.

## Konkurrentlandskap: laererro.no (notert 2026-09-01)

Produkteier viste til https://laererro.no/ som en "konkurrent" på
undervisningsopplegg. Kunne ikke selv besøke siden (udir.no/laererro.no
er blokkert av nettverksfilteret i Claude Code-miljøet, bekreftet flere
ganger). Ifølge produkteiers egen beskrivelse: KI-generert
undervisningsopplegg med kun LK20 lagt inn, ellers ingenting utover det.

Vurdering gitt: lav trussel isolert sett — en ren "generer fra LK20"-wrapper
har lite beskyttelse siden hvem som helst kan spørre en KI-assistent om det
samme. Undervisningsbanken vår er en annen kategori (deling/vurdering av
faktisk brukte opplegg blant kolleger, ikke en generator), så ikke direkte
overlapp per nå. Relevant fremover: når "KI-samskriving av
undervisningsopplegg" (se eget punkt over) eventuelt bygges, bør den
differensiere seg fra en LK20-only-wrapper via (a) Oslo kommune/PfDK-
forankringen med kildehenvisninger KI-veilederen allerede har (sterkere enn
generisk LK20), og (b) tilgang til data fra resten av appen (elevhistorikk,
tilbakemeldingslogg) som en frittstående konkurrent ikke har.

## "LK20-GPT" — full RAG-løsning på hele Læreplanverket (nevnt 2026-09-01)

Produkteier spurte om jeg kunne "lære meg" alt på
https://www.udir.no/laring-og-trivsel/lareplanverket/ (blokkert for meg å
besøke direkte). Foreslo en RAG-arkitektur (delt av produkteier, hentet fra
en annen KI-samtale) fremfor å fine-tune en modell, siden læreplaner endres
over tid og RAG holder kunnskapen fersk uten omtrening. **Eksplisitt
instruks: ikke bygg dette før det bes om.**

Teknisk vurdering tilpasset vår stack (ikke bare det generiske forslaget):
- **Vektordatabase**: bruk `pgvector` på Neon Postgres (allerede i bruk,
  ingen ny tjeneste/kostnad) i stedet for Pinecone/Qdrant/Chroma.
- **Embeddings**: Voyage AI (Anthropics anbefalte partner) i stedet for
  OpenAI sin embeddings-API, siden KI-veilederen allerede bruker Anthropic.
- **Crawler**: kan ikke kjøres fra Claude Code-sandboxen (ingen
  nettverkstilgang til udir.no herfra). Må kjøres enten som et
  engangs-script produkteier kjører selv, eller som en Vercel-funksjon/
  cron-jobb (produksjonsmiljøet har vanlig internettilgang).
- **Oppfriskning**: periodisk re-crawl (f.eks. ukentlig) med innholds-hash
  for å bare re-embedde endret innhold — samme mønster som det
  eksisterende kalender-påminnelse-cron-jobbet.
- **Robots.txt / rate-limiting**: bør sjekkes og respekteres før bygging,
  ikke antas.
- **Omfang**: dette er vesentlig større enn funksjonene bygget i denne
  økten — et eget delsystem (crawler + chunking + vektorsøk +
  retrieval-logikk). Bør planlegges som et eget, avgrenset prosjekt, ikke
  en rask utvidelse av eksisterende KI-veilederen.
- Ville i praksis erstatte/utvide dagens håndkuraterte kildeliste i
  KI-veilederens systemprompt med en fullautomatisk, komplett og
  selvoppdaterende kunnskapsbase for hele Læreplanverket.

**Kostnad (produkteier spurte om gratis er mulig):** stort sett ja.
`pgvector` på Neon og crawleren er gratis (bare kompute). Selve
KI-svaret bruker samme Anthropic API-kall appen allerede har for
KI-veilederen — ingen ny kostnadstype, bare noe høyere input-tokens per
spørring pga. injisert kontekst. Eneste reelle valg er embeddings: en
betalt modell (Voyage/OpenAI) gir bedre søketreffkvalitet, men en gratis
åpen flerspråklig embeddings-modell kjørt lokalt (f.eks. en e5-variant)
gjør hele løsningen $0 mot noe svakere presisjon — trolig godt nok for
relativt strukturert læreplantekst.

## KI-generert podkast om valgfritt emne (nevnt 2026-09-01)

Idé: la KI-en generere en podkast (lyd) om et emne brukeren velger — f.eks.
til bruk i undervisning eller som egen faglig oppdatering. Ingen detaljer
avklart ennå (varighet, stemme(r)/TTS-leverandør, om det skal være
knyttet til Læreplanverket/fag, om lærer eller elev er tiltenkt lytter,
lagring/deling av genererte episoder). Ikke bygg før det bes om.

## Klassekart-maler (nevnt 2026-09-01)

Idé: maler til klassekart som læreren selv kan skreddersy ut fra hvordan
elevene faktisk sitter i klasserommet. Produkteier foreslo at et bilde av
klasserommet kanskje kan brukes som utgangspunkt (f.eks. som bakgrunn å
plassere elever oppå, eller at KI tolker bildet til å foreslå et oppsett).
Ingen detaljer avklart (kobling til elevlisten? redigerbart etterpå? kun
visuelt eller også knyttet til funksjonalitet som sitteplass-basert
gruppering).

**Oppdatering 2026-11-15 — konkretisert av produkteier, vist som klikkbar
skisse**: ideen er betydelig mer detaljert nå, i fire deler:

1. **Tegn rommet** — læreren plasserer faste kjennetegn ved klasserommet
   selv (dør, tavle, vinduer, kateter), redigerbart når som helst.
2. **Grupper pultene** — pultene grupperes i "puter" (f.eks. 2 og 2), med
   en egen innstilling for gruppestørrelse som kan endres over tid
   (f.eks. fra 2-og-2 til 3-og-3) uten å måtte tegne rommet på nytt.
3. **Elevliste med kjønn** — alle elever legges inn med gutt/jente.
4. **Automatisk generert klassekart** — et nytt, tilfeldig klassekart
   genereres hver 14. dag, med gutt/jente alternert innad i hver gruppe.
   Produkteiers presisering: systemet skal gjøre jobben (generere), men
   læreren må kunne gjøre manuelle endringer etterpå (f.eks. bytte to
   elever) — ikke en ren randomisering uten mulighet for overstyring.

Se også de to nye, beslektede ideene rett under ("Invitere til
utviklingssamtaler" ligger i en egen idé, men "Sett klassen i grupper
ut fra kriterier/randomiser" henger direkte sammen med punkt 4 over — det
er trolig samme underliggende grupperings-/randomiseringsmotor, bare
brukt til annet enn fast sitteplassering).

Uavklart: nøyaktig algoritme for gutt/jente-fordeling (unngå at samme to
elever alltid havner sammen over tid?), om rom-tegningen og
pult-grupperingen skal være separate steg eller kunne gjøres samtidig, og
om "automatisk hver 14. dag" betyr en tidsstyrt bakgrunnsjobb eller bare
at kartet regnes som utløpt og tilbyr regenerering neste gang læreren
åpner siden.

**Oppdatering 2026-11-15 — låste plasser + varsel ved brudd (produkteier
fremhevet dette som spesielt bra)**: mulighet til å "låse" enkelte elever
til en fast plass (f.eks. av hensyn til syn/hørsel/konsentrasjon), mens
resten av klassen randomiseres rundt dem. Konkret eksempel fra
produkteier: en elev som av hørselshensyn ikke kan sitte bakerst.

Krav som kom fram: dette må ikke bare være en "unngå denne sonen"-regel
som håndheves stille — **det må gi et tydelig varsel** dersom noen
(automatgenerering eller en manuell plassbytte) forsøker å plassere en
låst elev i strid med regelen. Gjelder altså både når systemet genererer
automatisk OG når læreren bytter manuelt i etterkant.

Samme behov gjelder **gruppearbeid**, ikke bare fast sitteplassering — se
"Gruppér klassen etter kriterier, eller bare randomiser" under, som
dermed også trenger denne låse-/varsel-mekanikken, ikke bare
gutt/jente-kriteriet.

Uavklart: hvordan en "sone" defineres presist (bestemte pulter/rader,
eller en regel som "ikke bakerste rad" uavhengig av hvor rommet er
tegnet?), om varselet skal blokkere handlingen helt eller bare advare og
la læreren overstyre bevisst, og om låsingen er permanent eller kan ha en
utløpsdato (f.eks. til en hørselshemming er bedre/verre).

**Oppdatering 2026-11-15 — automatisk planlegging + push-varsel
(produkteier)**: ønsker å kunne skrive en fritekst-instruks i appen etter
at rom/pulter er satt opp, f.eks. "lag klassekart annenhver uke fram mot
sommeren 2027, hopp over ferier" — og at appen deretter gjør dette helt av
seg selv videre. Presisering: **det viktigste er at det skal bli mye
enklere etter at man har satt det opp én gang** — ikke en engangsjobb, men
en varig, selvkjørende regel.

Vurdering: fullt mulig, og kan gjenbruke to ting som allerede finnes i
appen — ferieperiodene under Timeplan (`SchoolBreak`) for å automatisk
hoppe over ferieuker, og samme type daglige bakgrunnsjobb ("cron") som
allerede sender kalenderpåminnelser. Selve friteksttolkningen (intervall,
sluttdato) kan gjøres med samme KI-integrasjon som KI-veilederen allerede
bruker — læreren bekrefter forslaget før det lagres som en fast regel.

Ønsker også **push-varsel på telefonen**, f.eks. "husk å vise fram
klassekartet mandag kl. 07.45". Sjekket mot koden: appens eksisterende
"Varsler" er kun inni appen (ingen e-post/push finnes i appen i dag).
Tre reelle veier, i stigende byggekostnad:
1. **Kalender-synk** (anbefalt først) — appen lager en kalenderfil/-feed
   læreren abonnerer på fra telefonens egen kalenderapp, som da varsler
   helt normalt uten noe nytt varslingssystem i vår app.
2. **E-post-varsel** — krever at vi setter opp en e-posttjeneste fra bunnen
   (finnes ikke i appen i dag).
3. **Ekte push-varsel** (dukker opp på låseskjermen) — krever at appen
   installeres som en PWA på hjemskjermen, pluss et helt nytt teknisk
   oppsett (service worker, push-abonnement per enhet). På iPhone må appen
   være lagt til på hjemskjermen for at push skal fungere i det hele tatt.

Ikke bygg før det bes om.

## Digitalisering av håndskrevne elevtekster, også utenfor norsk (nevnt 2026-09-01)

Idé: håndskrevne elevtekster kan gjøres om til digital tekst (OCR/
håndskriftgjenkjenning), og at dette kan være nyttig i andre fag enn norsk
— produkteier nevnte matematikk som eksempel. Uavklart hvordan dette
knyttes til eksisterende elevtekst-innsending, og hvordan det ev. skal
håndtere fagspesifikk notasjon (f.eks. matematiske uttrykk, ikke bare
løpende tekst). Ikke bygg før det bes om.

**Oppdatering 2026-09-11**: presisert av produkteier at dette også bør dekke
lærerens *egne* håndskrevne ark — ikke bare elevtekster — for eksempel et
tankekart skrevet for hånd, som gjøres om til digital tekst/struktur.
Bredere brukstilfelle enn opprinnelig antatt: fra "digitaliser elevtekst"
til "ta bilde av et hvilket som helst håndskrevet ark og få det inn som
tekst i appen".

## KI-basert avviksdeteksjon i elevtekster (nevnt 2026-09-01)

Produkteiers spørsmål: er det mulig å bygge en KI som måler sannsynligheten
for at en elevtekst er KI-skrevet, ved å bli kjent med den enkelte elevens
egne tekster over tid?

Viktig presisering fra vurderingen som ble gitt: dette bør **ikke** bygges
som en generisk "KI-detektor" (à la Turnitin/GPTZero) — de er kjent
upålitelige, med høy andel falske positiver, og rammer systematisk skjevt
(spesielt elever med norsk som andrespråk og nevrodivergente elever).

Riktig tilnærming er i stedet **avviksdeteksjon mot elevens egen
skrivehistorikk**: sammenlign en ny tekst mot samme elevs tidligere tekster
(ordforråd, setningskompleksitet, feilmønstre, stil) og flagg *avvik* — ikke
påstå at teksten er KI-generert. Løser det løsbare problemet ("skriver
denne eleven annerledes enn vanlig") i stedet for det bevist uløselige
("er denne teksten KI-generert").

Begrensninger som må med i spesifiseringen:
- **Krever nok data per elev** — få innleverte tekster gir for spinkelt
  grunnlag.
- **Avvik har mange uskyldige forklaringer** (økt skriveferdighet over et
  skoleår, ny sjangertype, hjelp fra foreldre/leksehjelp, Grammarly, en
  dårlig dag) — må presenteres som et signal til læreren, aldri et
  ja/nei-svar eller en anklage.
- **Etisk/GDPR-tyngde**: algoritmisk vurdering av barn med potensielt
  alvorlige konsekvenser (fusk-mistanke) krever en enda strengere linje enn
  det som allerede er lagt inn i appens GDPR-sikre KI-prompting
  (`formatLogsForAI`). Elever/foresatte bør trolig informeres om at
  funksjonen finnes, og læreren må alltid ha siste ord.

**Oppdatering 2026-09-03 — konkretisert teknisk løsning (produkteier)**:
"Lokal KI-deteksjon via stilometri." Kjerneprinsipp: **ingen elevtekst skal
sendes til noen ekstern tjeneste/selskap** — samme personvernprinsipp som
resten av Lærerrommet. To mulige nivåer:

1. **Ren stilometri (ingen KI/LLM i det hele tatt)**: statistiske mål —
   setningslengde, ordvariasjon, tegnsetting, "burstiness" (variasjon i
   setningsrytme) — regnet ut lokalt med Python (spaCy/nltk). Ingen data
   forlater serveren, og ingen ekstern API-kostnad. Dette er trolig
   riktig startpunkt.
2. **Lokal LLM**: en åpen modell kjørt via Ollama på egen
   infrastruktur, for en mer helhetlig sammenligning av gammel vs. ny
   tekst. Fortsatt 100 % lokalt, men krever egen modell-drift/kompute —
   en vesentlig større driftskostnad og -kompleksitet enn nivå 1, og
   sannsynligvis unødvendig for en første versjon.

Merk: nivå 2 (lokal LLM via Ollama) er en annen kjøremodell enn resten av
appen, som ellers utelukkende bruker Anthropics API uten egen
modell-hosting — verdt å vurdere om driftskostnaden/kompleksiteten er
verdt det før nivå 1 er prøvd og funnet utilstrekkelig.

**Vurdering av forslaget**: retningen (avvik mot egen historikk, ikke en
generisk detektor) og "ingen data ut av huset"-prinsippet er solide og
henger godt sammen med appens øvrige personvernlinje. Én svakhet som ikke
er nevnt i forbeholdene: pålitelighet ved lite datagrunnlag — en elev har
kanskje bare 5–20 innleverte tekster i løpet av et halvår, og stilometri
fungerer normalt best med et betydelig større tekstgrunnlag per forfatter.
Feilmarginen som allerede er nevnt som "betydelig" er trolig enda større
i praksis med så lite data — bør holdes i bakhodet ved spesifisering.

Ikke bygg før det bes om.

## Prøve-/vurderingsbank (nevnt 2026-09-01)

Samme konsept som Undervisningsbanken, men for prøver/vurderingsoppgaver,
tagget på fag/trinn/kompetansemål. Naturlig par med "Vurdering"-idéen over
(se oppdateringen om underveis- vs. sluttvurdering). Ikke bygg før det bes
om.

## Maler-kategori, inkl. KI-generert statistikk fra tilbakemeldinger (nevnt 2026-09-01)

Idé om en ny kategori "Maler" i appen — maler til foreldremøter, prøver,
rapporter osv., som kan gjenbrukes og evt. deles (samme mønster som
fil-/tekstdeling i Undervisningsbanken).

**Vikaropplegg-mal** (lagt til 2026-09-01): en egen malkategori for
opplegg beregnet på vikartimer — ferdig strukturert slik en vikar uten
forkunnskap om klassen kan følge det direkte. Henger naturlig sammen med
"Vikarplanleggeren" (se "Struktur i hverdagen"-kategorien over) — uavklart
om vikaropplegg-malen er en del av Maler-kategorien, en del av
Vikarplanleggeren, eller begge (f.eks. at Vikarplanleggeren bruker
vikaropplegg-maler som byggekloss).

**Skrivemaler for elever** (lagt til 2026-09-03): maler til noveller, taler,
CV-er osv. — tenkt som tips/hjelp til elevene, med CV nevnt spesifikt i
forbindelse med sommerjobb-søking før sommeren. Litt annen målgruppe enn
resten av Maler-kategorien (elev-rettet, ikke lærer-administrativt som
foreldremøter/prøver/rapporter/vikaropplegg) — bør avklares om dette hører
hjemme i samme kategori, eller om det er en egen ressurstype (evt. knyttet
til Undervisningsbanken siden det er undervisningsrelevant innhold delt
mellom lærere, ikke direkte til elever).

I tillegg, koblet til dette: KI-generert statistikk/grafer basert på data
som allerede finnes i Tilbakemeldingslogg — vise hva den enkelte elev (eller
klassen samlet) må jobbe videre med, og hva de allerede mestrer.
**Produkteier fremhevet spesielt dette med statistikk/forskning på egen
klasse som spesielt interessant** — dette overlapper med og utvider
"Personlig praksis-statistikk"-forslaget nevnt tidligere i samtalen (ikke
tidligere lagret i idébanken), og bør ses i sammenheng med det når det
spesifiseres nærmere. Ingen detaljer avklart om skalering
(individnivå/klassenivå/trinnivå), visualisering, eller om dette hører
hjemme i Maler-kategorien eller et eget analytics-område. Ikke bygg før det
bes om.

## Allerede plassholdere på dashbordet ("Kommer snart"), ikke fra denne samtalen

Del av opprinnelig spesifikasjon, aldri bygget ut:
- **Klasseprofil** — samlet oversikt og notater for klassene dine
- **Kalender** — planlegge undervisning, holde styr på datoer (se ev. overlapp med Timeplan over)
- **Faglig feed** — nyheter/innsikt relevant for undervisningen
- **Forskning** — forskningsbasert kunnskap oversatt til klasserommet

# Utfordringer og hensyn (administrativt/strategisk, ikke funksjonsidéer)

Denne kategorien er for ting produkteier og administratorer må ta stilling
til — ikke funksjoner å bygge, men beslutninger, risikoer eller eksterne
avhengigheter som påvirker produktet.

## Feide-innlogging (nevnt 2026-09-01)

Produkteier spurte om Feide (som lærere allerede bruker til å logge inn i
Osloskolen) kan brukes som innloggingsmetode i appen.

**Status i dag**: kun e-post + passord (`CredentialsProvider` i NextAuth,
bcrypt-hashet passord i egen database). Ingen ekstern innlogging.

**Vurdering**:
- **Teknisk** uproblematisk — Feide støtter standard OIDC, og NextAuth kan
  få Feide som en ekstra leverandør ved siden av dagens e-post/passord (ikke
  nødvendigvis erstatte den).
- **Registrering** hos Feide/Sikt (reg.feide.no) kreves, med klient-ID og
  spesifiserte scopes (navn, e-post, evt. skoletilhørighet).
- **Den reelle hindringen er administrativ, ikke teknisk**: Oslo
  kommune/Osloskolen styrer selv hvilke tjenester som er godkjent for deres
  Feide-brukere. Selv med ferdig integrasjon må Osloskolen aktivt godkjenne/
  hviteliste appen — egen prosess, trolig med krav til
  personvernerklæring/databehandleravtale siden dette er en ekstern,
  ikke-kommunal tjeneste.
- **Feide-tilgang er IKKE det samme som et salg til Oslo kommune** — se eget
  punkt under om salgsstrategi.

## Forretningsmodell / hvem betaler? (nevnt 2026-09-01)

Produkteier spurte: er det realistisk å selge til Oslo kommune? Selger vi
automatisk til Oslo kommune ved å bruke Feide? Eller er privat salg til
skoler/enkeltlærere rundt om i Norge bedre? Er det etterspørsel?

**Viktig forbehold**: dette er min vurdering basert på generell kunnskap om
det norske skole-IT-landskapet, ikke ferske markedsdata — jeg har ikke
nettverkstilgang til å research konkurrenter/priser i denne økten.

- **Feide ≠ salg**: Feide-godkjenning fra Sikt er separat fra Oslo kommunes
  egen anskaffelsesprosess (personvernombud-vurdering, sikkerhetsgjennomgang,
  formell anskaffelse/anbud for noe i denne skalaen) — ofte en prosess på
  mange måneder til år for en kommune. Feide er en nødvendig, men langt fra
  tilstrekkelig, forutsetning for et reelt kommune-salg.
- **Salg til enkeltlærere (B2C) er den svakeste veien**, av to grunner:
  (1) norske lærere er ikke vant til å betale privat for arbeidsverktøy —
  skolen/kommunen leverer normalt det de trenger; (2) **Tilbakemeldingslogg
  inneholder opplysninger om enkeltelever**. En lærer som betaler privat og
  legger inn elevopplysninger uten at kommunen har en databehandleravtale
  med oss, tar en reell personlig risiko overfor arbeidsgiver — dette er
  ikke bare et salgsproblem, men et compliance-hensyn som bør veie tungt.
- **Oslo kommune spesifikt**: KI-veilederens kunnskapsbase er allerede bygget
  rundt Oslo kommunes egne retningslinjer — sterk product-market-fit for
  akkurat Oslo, men samme grunn til at det ikke uten videre generaliserer
  til andre kommuner (som har egne KI-retningslinjer). Nasjonalt salg vil
  kreve enten en generisk/Udir-basert kunnskapsbase eller kommune-spesifikke
  innholdspakker — en reell produktkostnad, ikke bare en salgsoppgave.
- **Anbefaling**: friskoler/private skoler er trolig det mest realistiske
  nærtidsmålet — færre beslutningstakere og raskere prosess enn en hel
  kommune, samtidig som det unngår B2C-personvernrisikoen siden skolen (ikke
  enkeltläreren) blir avtalepart og kan inngå databehandleravtale. Fullt
  kommune-salg (Oslo eller andre) er det største, men tregeste og
  vanskeligste, sporet.
- **Etterspørsel**: finnes trolig i bred forstand (Oslo kommune publiserer
  selv aktiv KI-veiledning for skolen, og konkurrenten laererro.no
  eksisterer), men det meste av dagens bruk er trolig via gratis
  forbruker-chatboter direkte, ikke betalte spesialiserte verktøy. Den
  betalbare verdien må derfor ligge i arbeidsflyt-integrasjonen (delt
  Undervisningsbank, Tilbakemeldingslogg, Kalender, Oslo-forankrede
  kildehenvisninger) — ikke i "KI-prat" alene, som er gratis tilgjengelig
  andre steder.

## Personvern ved opplasting av elevtekster (nevnt 2026-09-01)

Produkteier reiste et krav: det må finnes en personvern-sperre når lærere
laster opp elevtekster — bør læreren måtte aktivt trykke "aksepter" på et
personvernvilkår per opplasting? Foreslo også at KI-en kunne analysere
teksten på forhånd og varsle læreren dersom innholdet virker identifiserbart
(f.eks. fullt navn, adresse, andre direkte personopplysninger i selve
teksten).

**Status i dag**: ingen samtykke-steg finnes ved elevtekst-innsending.
Personvern er kun håndtert andre steder i appen (GDPR-sikker
prompting i KI-veilederen via `formatLogsForAI`, og en generell
personverninnstilling i Innstillinger — ingen av delene dekker selve
elevtekst-opplastingen).

**Vurdering**:
- **Samtykke-steg** er relativt greit å bygge (en obligatorisk avkrysning
  før opplasting fullføres), men reiser spørsmål om *hvem* som egentlig kan
  samtykke på vegne av eleven — det er trolig skolen/kommunen (via
  databehandleravtale) som må ha gitt det formelle grunnlaget, ikke den
  enkelte lærer i appens grensesnitt. En avkrysning i appen bør derfor
  formuleres som en bekreftelse på at læreren *har* et gyldig grunnlag
  (f.eks. gjennom skolens rutiner), ikke som selve det juridiske
  samtykket.
- **KI-basert identifiserbarhets-varsling** er en god idé og teknisk
  realistisk (én ekstra KI-kall før lagring, se etter navn/adresse/andre
  direkte identifikatorer i teksten), men bør ses i sammenheng med at
  elever i denne appen allerede identifiseres via anonyme "merkelapper"
  (`Student.label`), ikke fullt navn — risikoen er dermed mest knyttet til
  identifiserbare opplysninger *inni* selve teksten eleven har skrevet
  (f.eks. hvis eleven skriver om egen adresse, familiesituasjon e.l.), ikke
  metadata om hvem eleven er.
- Henger sammen med "KI-basert avviksdeteksjon i elevtekster"-idéen over —
  begge krever at appen behandler elevtekster med et enda strengere
  personvernblikk enn det som allerede er lagt inn for KI-veilederen.

Ikke bygg før det bes om.

## Hvem selger vi til? (nevnt 2026-09-01)

Kandidater produkteier vil holde oversikt over, med fordeler/ulemper for
hver. Legg til flere kandidater her etter hvert som de dukker opp — be meg
utvide listen når det trengs.

### Oslo kommune
- **Pro**: sterk product-market-fit allerede — KI-veilederens kunnskapsbase
  er bygget rundt Oslo kommunes egne KI-retningslinjer. Én stor avtale kan
  gi mye volum/inntekt på én gang. Høy troverdighet hvis landet.
- **Con**: tregest og vanskeligst prosess (formell anskaffelse,
  personvernombud-vurdering, sikkerhetsgjennomgang — ofte måneder til år).
  Mange beslutningstakere. Risikabelt å bygge hele forretningen rundt én
  potensiell kunde med lang og usikker prosess.

### Lærere (enkeltpersoner, privat kjøp)
- **Pro**: ingen anskaffelsesprosess — kan begynne å selge umiddelbart. Rask
  tilbakemelding fra ekte brukere.
- **Con**: lav betalingsvilje for arbeidsverktøy blant norske lærere
  generelt. **Personvernrisiko**: elevdata (Tilbakemeldingslogg m.m.) lagt
  inn uten databehandleravtale mellom skole/kommune og oss — læreren tar da
  personlig risiko overfor egen arbeidsgiver. Vanskelig å skalere inntekt
  (typisk lav pris × høy churn i B2C EdTech).

### Privatskoler / friskoler
- **Pro**: færre beslutningstakere enn en hel kommune, raskere prosess enn
  Oslo kommune. Skolen (ikke enkeltläreren) blir avtalepart, som løser
  personvern-/DPA-problemet nevnt over. Kan fungere som referansekunde for
  et senere kommune-salg.
- **Con**: Norge har relativt få friskoler sammenlignet med offentlig
  skole — begrenset totalmarked på egen hånd. Krever fortsatt egen
  personvernvurdering per skole.

### Andre skoler/kommuner i Norge (utenfor Oslo)
- **Pro**: stort totalmarked (mange kommuner utenfor Oslo). Samme
  salgsmodell/prosess som for Oslo kommune kan gjenbrukes når den først er
  bygget.
- **Con**: KI-veilederens innhold er spesifikt bygget på Oslo kommunes
  retningslinjer — må generaliseres eller tilpasses per kommune (en reell
  produktkostnad, ikke bare salgsarbeid). Hver kommune har sin egen
  anskaffelsesprosess, så det skalerer ikke automatisk selv om Oslo landes.

### Utlandet
- **Pro**: mye større totalmarked i teorien.
- **Con**: hele kunnskapsgrunnlaget (LK20, Osloskolen-retningslinjer, norsk
  personvernkontekst/GDPR-tolkning) er Norge-spesifikt — i praksis en ny
  produktbygging for et annet land (nytt læreplanverk, nytt språk, ny
  personvernkontekst). Urealistisk som noe annet enn en svært langsiktig
  mulighet.

## Timeplan/periodeplan med tilbakeblikk (nevnt 2026-09-03)

Idé: læreren legger inn en plan for timen/uka/måneden på forhånd, slik at
man senere kan se tilbake på hva som faktisk ble gjort i en gitt time, uke
eller måned — en slags loggført undervisningsplan, ikke bare en fremover-
skuende kalenderhendelse.

Overlapper med flere eksisterende punkter og bør ses i sammenheng med dem
når den spesifiseres:
- **Kalender** (allerede bygget) har allerede `undervisning`-kategorien
  med tittel/beskrivelse/fag på hver hendelse — kan periodeplanen bygges
  som en utvidelse av dette (mer strukturert planinnhold per hendelse), i
  stedet for en helt ny funksjon?
- **"Timeplan"**-idéen under "Struktur i hverdagen" (nevnt 2026-08-25) —
  uavklart den gang om det var samme idé som Kalender-plassholderen; dette
  nye punktet konkretiserer trolig nettopp den uklarheten, med
  tilbakeblikk-vinkelen som ny detalj.
- **"Personlig praksis-statistikk"**-forslaget (foreslått av meg
  2026-09-01, ikke tidligere lagret separat) — en oversikt over egen
  aktivitet over tid ligger nær opp til "se tilbake på hva som ble gjort".

Ikke bygg før det bes om.

## Undervisningsopplegg: lag en sang med klassen (nevnt 2026-09-03)

Idé til et konkret undervisningsopplegg for Undervisningsbanken — bygger
klassemiljø, men er også faglig: klassen lager en sang sammen, der alle
elevene leser inn noen fraser hver i en mikrofon (som så settes sammen,
trolig med KI-verktøy for lyd/musikk).

Henger sammen med "Lydopptak + transkribering"-idéen over — dette er et
konkret bruksområde for lydopptak av/med elever, og det samme
GDPR-forbeholdet gjelder her: opptak av elevstemmer er en egen
personvern-risikoklasse (samtykke, lagring, sletting) utover det appen
allerede håndterer for tekst.

Ikke bygg før det bes om.

## Undervisningsopplegg (norsk): leseliste i klasserommet (nevnt 2026-09-03)

Idé til et konkret undervisningsopplegg for Undervisningsbanken, i
norskfaget: henge opp en leseliste i klasserommet som viser hvilke bøker
elevene har lest. Ingen detaljer avklart (fysisk plakat/mal å skrive ut,
eller en digital visning i appen? synlig for hele klassen eller kun
individuelt? knyttet til vurdering/leseoppfølging, eller bare motivasjon).

Ikke bygg før det bes om.

## Notere elevkompetanse underveis i timen, med hurtigtagger (nevnt 2026-09-04)

Idé: mulighet for å notere elevers kompetanse fortløpende i timen — hva ble
gjort bra, hva var mindre bra. Uavklart om det skal være pluss/minus-basert.

Konkret forslag til en øverste rad med hurtigtagger per elev, à la:
- "Deltar aktivt"
- "Reflekterer"
- "Gjentar"
- "Bygger videre på"
- "Gir motstand/inviterer til debatt"

Henger tett sammen med den eksisterende **Tilbakemeldingslogg**
(`FeedbackLog`: oppgave, positivt, kan bli bedre) — uavklart om dette er en
utvidelse av den (raskere/mer strukturert registrering i selve timen, i
stedet for i etterkant), eller en egen, lettvekts logg ved siden av. Verdt
å avklare om hurtigtaggene skal være faste (som over) eller
lærer-/skole-definerte.

Ikke bygg før det bes om.

## Video-forberedelser til timer, med KI-transkribering/redigering (nevnt 2026-09-11)

Idé: lærer kan spille inn videoer som forberedelse til elevene før timen
(f.eks. en kort gjennomgang de ser hjemme, "flipped classroom"-stil). KI kan
transkribere talen og/eller redigere videoen (kutte, forbedre lyd, lage
undertekster). Uavklart: hvor videoene skal lagres (samme
opplastingsløsning som elevtekster, eller egen lagring pga. filstørrelse?),
hvor mye redigering KI faktisk skal gjøre (kun transkribering vs. reell
klipping), og om transkripsjonen kan gjenbrukes andre steder i appen
(f.eks. som grunnlag for et undervisningsopplegg i Undervisningsbanken).

Ikke bygg før det bes om.

## "Topp 10 undervisningsopplegg" — kuratert liste over nye/velfungerende opplegg (nevnt 2026-09-11)

Idé: en fremhevet liste i Undervisningsbanken med de 10 beste/mest
velfungerende undervisningsoppleggene — noe nytt og inspirerende, ikke bare
kronologisk sortert. Uavklart hvordan "topp 10" skal kåres: kuratert
manuelt (av produkteier/admin), basert på liker/vurdering som allerede
finnes i Undervisningsbanken, eller en kombinasjon. Uavklart også om listen
skal rullere (f.eks. månedlig) eller stå fast til noen bytter den ut.

Ikke bygg før det bes om.

## Delt klassedokument der alle elever skriver i samme dokument (nevnt 2026-09-11)

Idé: alle elever i en klasse skriver i samme (delte) dokument, f.eks. som
svar på faste spørsmål som "Hvilket nivå ligger du på?", "Hva må du bli
bedre på?", "Hva kan læreren gjøre?". Poenget er at læreren raskt kan bruke
KI til å få en samlet oversikt over hele klassens svar på én gang, i stedet
for å lese hver elevtekst separat.

Henger tett sammen med eksisterende elevtekst-innsending og KI-veilederen,
men er en annen arbeidsflyt: ett dokument med mange bidragsytere, i stedet
for én tekst per elev. Uavklart: hvordan elevene får tilgang til å skrive i
samme dokument (elever har i dag ingen egen innlogging i appen — kun
læreren er bruker), hvordan svarene skilles fra hverandre i dokumentet
(anonymt, med navn, eller kun synlig for lærer), og personvernshensyn rundt
at elever skriver direkte i et delt dokument (jf. eget notat om personvern
ved opplasting av elevtekster, under "Utfordringer og hensyn").

Ikke bygg før det bes om.

## OVERSIKT — alt samlet på ett sted (nevnt 2026-09-18)

Verdiargument fra produkteier for hvorfor sentralisering i Lærerrommet er
verdifullt, ikke bare en funksjon:

- I dag er undervisningsopplegg spredt i forskjellige Facebook-grupper, med
  mye god diskusjon som forsvinner i feeden, samt lagret internt på hver
  enkelt skole (utallige mapper, Word-filer osv.) uten deling på tvers.
  Produkteiers vurdering: "jeg tror alle har mye å lære av hverandre dersom
  vi utarbeider en delingskultur."
- Konkret forslag til organisering: én ansvarlig per skole som får i
  oppgave å laste opp verdifulle dokumenter/opplegg som kan deles med
  andre skoler — en distribuert, men koordinert, delingsmodell fremfor at
  alle laster opp fritt.
- Samme "alt samlet"-tankegang gjelder elevoppfølging: én plass hvor
  læreren kan se oversikt over elevene, følge utviklingen deres over tid,
  og se hva den enkelte eleven har behov for videre.

Henger sammen med flere eksisterende deler av appen/idébanken:
**Undervisningsbanken** (deling av opplegg er allerede bygget internt for
én lærer/skole, men ikke på tvers av skoler), **Konkurrentlandskap:
laererro.no** (et eksternt eksempel på deling av undervisningsopplegg), og
elevoversikten/-siden samt "Notere elevkompetanse underveis i timen" (som
allerede dekker deler av elevoppfølgingsbehovet, men per lærer/klasse —
ikke som en tverrgående oversikt).

Uavklart: hvordan tverrskole-deling skal fungere i praksis (åpen deling,
moderert av en ansvarlig per skole slik produkteier foreslår, eller
kuratert av Lærerrommet selv — jf. "Topp 10 undervisningsopplegg"), om
delt innhold skal være gratis/åpent eller en del av en betalt tjeneste
(jf. "Hvem selger vi til?" og forretningsmodell-notatet), og
personvernhensyn ved at elevoppfølgingsdata skal være samlet ett sted
(jf. personvern-notatet under "Utfordringer og hensyn").

Ikke bygg før det bes om.

## KI-generert forelesningspakke: klonet stemme + PowerPoint, sendt ut i forkant (nevnt 2026-09-21)

Idé: læreren kan klone sin egen stemme, og KI-veilederen lager en
PowerPoint-presentasjon som deretter sendes ut til elevene i forkant av en
forelesning — trolig i kombinasjon (f.eks. en presentasjon med den klonede
stemmen som fortellerspor), men uavklart om video/lyd og PowerPoint er ett
samlet produkt eller to separate leveranser.

Henger sammen med flere eksisterende idéer: "Video-forberedelser til timer,
med KI-transkribering/redigering" (samme flipped-classroom-tankegang, men
her er innholdet KI-generert fra bunnen fremfor en video læreren selv
spiller inn), "KI-generert podkast om valgfritt emne", og KI-samskriving av
undervisningsopplegg (som kunne være kilden PowerPointen genereres fra).

Uavklart: hvilken tjeneste som skal gjøre stemmekloning (stor
personvern-/etisk tyngde ved å klone en persons stemme — krever trolig
eksplisitt samtykke og en vurdering av om lyddata må sendes til en ekstern
leverandør, jf. "ingen data ut av huset"-linjen i lydopptak-ideen), hvordan
PowerPoint genereres og eksporteres fra appen, og utsendingsmekanismen til
elevene (elever har i dag ingen egen innlogging i appen).

Ikke bygg før det bes om.

## KI-støtte til muntlig vurdering: opptak → transkribering → vurderingsforslag (nevnt 2026-09-21)

Idé: en løsning lærere kan bruke under muntlige vurderingssituasjoner —
lydopptak av den muntlige, transkribering av opptaket, og deretter KI som
hjelper læreren med selve vurderingen av eleven.

**Bevisst avgrenset av produkteier (2026-09-21) for å holde seg innenfor
retningslinjene**: ingen sanntids oppfølgingsspørsmål fra KI under selve
prøven. En KI som styrer/leder en muntlig eksamen i sanntid ble vurdert som
for teknisk krevende og for uklart pedagogisk (uklart om det fortsatt er en
lærerstyrt muntlig) — dette er bevisst tatt ut av scope, ikke bare uavklart.

Med det droppet gjenstår en klarere og tryggere kjede:
1. **Lydopptak** — lagres lokalt på lærerens enhet, samme prinsipp som
   øvrig lydopptak/fagsamtale-idé (ingen data ut av huset, ingen ekstern
   tjeneste som "eier" opptaket).
2. **Transkribering** — av opptaket, i etterkant av den muntlige.
3. **KI-vurderingsforslag** — KI analyserer transkripsjonen og gir læreren
   et forslag/utkast (styrker, svakheter, forslag til tilbakemelding/vurdering)
   — **ikke** en automatisk karakter og **ikke** en autonom avgjørelse.
   Læreren kvalitetssikrer og har alltid siste ord, i tråd med prinsippet
   allerede lagt til grunn i "KI-basert avviksdeteksjon i elevtekster" og
   rammeverket i "Vurdering"-ideen (vurdering AV/FOR/SOM læring, eleven skal
   vite på forhånd at den blir vurdert).

Personvernmessig et hakk mer sensitivt enn tidligere lydopptak-idéer: lyd
av en (ofte mindreårig) elev i en formell vurderingssituasjon med reelle
konsekvenser (karakter/standpunkt). Automatiserte avgjørelser med
"betydelig virkning" for en person er strengt regulert under GDPR — enda
en grunn til at KI kun skal foreslå, ikke avgjøre.

Uavklart: hvordan transkribering skal skje uten at lyd/tekst forlater
lærerens enhet (lokal transkriberingsmodell, jf. Ollama-alternativet nevnt
under avviksdeteksjon-ideen), hvilken vurderingsramme KI-forslaget skal
bygge på (Osloskolens/PfDK-retningslinjer, samme kunnskapsbase som
KI-veilederen), samtykkeflyt for elev/foresatte, og om/hvor lenge lydfil og
transkripsjon skal lagres etter at vurderingsforslaget er generert.

Ikke bygg før det bes om.

## Ferdige tilbakemeldinger + elevnivå samlet, delt ut før prøver (nevnt 2026-10-05)

Idé i to deler som hører sammen:

1. **Ferdige/ofte brukte tilbakemeldinger**: når læreren har lest gjennom
   en elevtekst og skal gi tilbakemelding, bør noen ferdige, ofte brukte
   tilbakemeldinger kunne legges inn og velges — ikke for å erstatte
   lærerens egen vurdering, men for å gjøre selve *skrivingen* raskere.
   Produkteiers presisering: dette bevarer lærerens profesjon (læreren
   leser og vurderer fortsatt selv), samtidig som KI/forhåndsdefinerte
   tekster gjør prosessen mer effektiv.
2. **Elevnivå og -utvikling samlet ett sted**: elevens nivå og
   tilbakemeldinger kan lagres og hentes fram igjen — i dag er dette
   ofte spredt på ulike steder (ulike dokumenter/mapper, jf. "OVERSIKT —
   alt samlet på ett sted"). Disse tilbakemeldingene/nivåvurderingene kan
   deles ut til elevene i forkant av en prøve, slik at de vet hvor de
   står og hva de bør jobbe med før vurderingen.

Henger sammen med flere eksisterende idéer/funksjoner: **Maler-kategori,
inkl. KI-generert statistikk fra tilbakemeldinger** (ferdige
tilbakemeldinger er naturlig en undertype av maler), **Notere
elevkompetanse underveis i timen, med hurtigtagger** (samme
elevnivå-tankegang, men der er det underveis i timen — her er det mer en
samlet, delbar oversikt over tid), og den eksisterende
**Tilbakemeldingslogg** (`FeedbackLog`) som allerede lagrer
oppgave/positivt/kan-bli-bedre per elev — ferdige tilbakemeldinger kunne
være et bibliotek man velger fra når man fyller ut denne.

Uavklart: hvordan et bibliotek av "ofte brukte tilbakemeldinger" skal
organiseres (per fag? per oppgavetype? fritekst-søk?), om elevnivå skal
være en enkel skala/tag (jf. hurtigtagger-ideen) eller fritekst, og
hvordan/i hvilket format tilbakemeldinger og nivå skal "deles ut" til
elever før en prøve (elever har i dag ingen egen innlogging i appen —
samme åpne spørsmål som i "Delt klassedokument"-ideen).

Ikke bygg før det bes om.

## Invitere til utviklingssamtaler (nevnt 2026-11-15)

Idé: mulighet for å invitere til utviklingssamtaler fra appen. Ingen
detaljer avklart ennå (invitasjon til foresatte, elev, eller begge? via
e-post/lenke, eller en kalenderinvitasjon knyttet til eksisterende
Kalender/Timeplan-funksjonalitet? knyttet til Tilbakemeldingslogg/elevnivå
som grunnlag for samtalen?).

Ikke bygg før det bes om.

## Gruppér klassen etter kriterier, eller bare randomiser (nevnt 2026-11-15)

Idé: sette sammen klassen i grupper (på 3, 4, 5 osv.) enten ut fra egne
kriterier, eller bare en ren randomisering. Produkteiers eksempel:
"sett denne klassen sammen i grupper på 3, 4, 5 osv. grupper ut fra disse
kriteriene XXX. Eller bare 'randomiser'."

Henger trolig sammen med grupperings-/randomiseringsmotoren som uansett må
bygges for **Klassekart-maler** (se over, oppdatering 2026-11-15, punkt 2
og 4) — samme underliggende mekanikk (del klassen inn i grupper av en
valgt størrelse, med eller uten styrende kriterier), men brukt til annet
enn fast sitteplassering (f.eks. prosjektgrupper, gruppearbeid). Bør
vurderes som samme byggeklosse gjenbrukt to steder, ikke to separate
funksjoner.

Uavklart: hva slags "kriterier" (XXX) som er aktuelle utover gutt/jente —
faglig nivå? personlighet/samarbeidsevne (jf. elevkompetanse-hurtigtagger)?
unngå at samme elever alltid grupperes sammen over tid?

**Oppdatering 2026-11-15**: trenger samme låse-/varsel-mekanikk som nå er
beskrevet under Klassekart-maler (en elev kan ha en fast begrensning, f.eks.
av helsehensyn, som skal gjelde i gruppearbeid også — ikke bare ved fast
sitteplassering — med tydelig varsel hvis en gruppering bryter regelen).

Ikke bygg før det bes om.

## Bygg undervisningsopplegg/spill fra bilder av hele pensumboka (nevnt 2026-11-15)

Idé: ta bilder av hele pensumboka (ikke bare enkeltsider), og la KI bygge
undervisningsopplegg eller spill ut fra innholdet.

Henger sammen med **Digitalisering av håndskrevne elevtekster** (samme
bilde-til-tekst-mekanikk, men her er kilden en hel lærebok, ikke
elevtekster eller lærerens egne håndskrevne ark) og **KI-samskriving av
undervisningsopplegg** (dette kunne være én konkret kilde opplegget
samskrives fra). Et "spill"-sluttprodukt er nytt sammenlignet med de
ideene — ingen spillmekanikk finnes i appen i dag.

Uavklart: hvor mange bilder/sider dette er snakk om i praksis (en hel bok
er mye KI-kontekst — trolig må deles opp og behandles i biter, ikke sendes
samlet), opphavsrett ved å digitalisere en hel lærebok (annerledes enn
elevtekster/egne ark, siden boka ikke er skrevet av læreren selv), og hva
slags "spill" som er aktuelt (quiz? interaktiv fortelling? noe annet?).

**Bygget 2026-12-13 (v1, smalere enn opprinnelig idé):** `/laeringsportalen/generer`
(`GenererClient.tsx`, API-rute `src/app/api/portal/generer`, skjema/prompt i
`src/lib/portal/generateSett.ts`). Last opp tekst/PDF/docx ELLER inntil 6
bilder av boksider om gangen (ikke en hel bok i ett kall - løser uavklart-
punktet over med en praktisk grense i stedet for sideopp-deling). KI
genererer et Jeopardy-aktig quiz-sett (kategorier + lynrunde), grunnet kun i
det opplastede innholdet. Spilltypen ble dermed quiz, ikke undervisnings-
opplegg eller interaktiv fortelling - de kan fortsatt bygges som egne,
separate ideer senere. Opphavsrett løst med samme `rightsConfirmed`-
bekreftelse som Undervisningsbanken allerede bruker, pluss at ingenting
lagres eller deles: filen lastes ned og importeres av læreren selv med
"Hent inn sett" i den eksisterende konkurransemotoren (se
**OVERSIKT**-entryen for hvorfor det reposet ikke er en avhengighet i drift).
Fase 2-undervisningsopplegg/samskriving fra samme kilde: ikke bygget.

## Ressursbibliotek: dele undervisningsopplegg direkte med elevene (nevnt 2026-11-15)

Idé: mange ulike ressurser til elevene samlet i appen, som enkelt kan
deles med dem — produkteier viste til skolenmin.no som eksempel på en
tjeneste der læreren enkelt kan finne/dele oppgaver til elevene. Nevnte
også at de har laget en egen app i Claude om første verdenskrig, og
spurte om dette kan overføres hit.

To separate problemer i denne ideen:
1. **Lagre/organisere ressurser** — dette kan Undervisningsbanken trolig
   dekke mye av allerede, bare for lærere.
2. **Faktisk dele med elever** — vanskeligere, siden elever ikke har egen
   innlogging i appen i dag (samme åpne spørsmål som i "Delt
   klassedokument" og "Ferdige tilbakemeldinger + elevnivå"-ideene).

**Vurdering gitt i samtalen**: fremfor å bygge en hel egen elevrettet
ressursportal (en helt ny målgruppe appen ikke er bygget for), er en
lettere løsning trolig bedre som første steg — en offentlig delbar lenke
per undervisningsopplegg i Undervisningsbanken (ingen innlogging kreves
for den som åpner lenken), à la en delingslenke i Google Docs. Et eget
Claude-bygget opplegg (som førstevereldskrig-appen) kunne da limes inn
eller lenkes til som en ressurs på et opplegg, og deles videre med samme
mekanisme.

Uavklart: om en offentlig lenke er personvernmessig uproblematisk (ingen
elevdata i selve opplegget, kun lærerens eget innhold — trolig greit, men
bør dobbeltsjekkes), hvordan et eksternt Claude-bygget opplegg (som
førstevereldskrig-appen) konkret skal "overføres" inn (lime inn kode? bare
lenke til den eksisterende Claude-artifacten?), og om skolenmin.no-stilen
(et bredt, ferdig ressursbibliotek) noen gang er et mål i seg selv, eller
om det alltid vil være utenfor appens egentlige fokus (lærerens eget
verktøy, ikke en ressursbank for hele Norge).

Ikke bygg før det bes om.

## Tverrfaglig quiz-spill, à la "Er du smartere enn en femteklassing?" (nevnt 2026-11-16)

Idé: hvorfor må en runde/økt bare handle om ett fag? Et større spill som
henter oppgaver fra *alle* skolens fag samtidig, à la "Er du smartere enn
en femteklassing?" — eventuelt som en Jeopardy-variant, der spørsmål er
sortert i poengkategorier og vanskeligere spørsmål gir høyere poeng.

Henger sammen med **Bygg undervisningsopplegg/spill fra bilder av hele
pensumboka** (samme behov for en spillmekanikk appen ikke har i dag), men
er et annet format: ikke ett opplegg bygget fra én lærebok/tema, men en
spillmotor som kan trekke spørsmål på tvers av fag og vanskelighetsgrad —
mer som en gjenbrukbar "spillplate" enn et enkelt opplegg.

Uavklart: hvor spørsmålene skal komme fra (skrives inn manuelt av lærer(e)
per fag? genereres av KI fra pensum/læreplanmål? en blanding — et delt
spørsmålsbibliotek flere lærere bidrar til, på tvers av fag), om det er
ment for én klasse/elev om gangen eller en felles klasseromsaktivitet med
lag (nærmere en TV-quiz), og hvordan poengskalering etter vanskelighetsgrad
skal vurderes/settes (av læreren selv, eller automatisk av KI).

Ikke bygg før det bes om.

## "Topp 5" - oversikt over elever som utmerker seg positivt (nevnt 2026-11-19)

Idé: en tavle der læreren kan sette opp kategorier for positiv utmerkelse -
ikke bare faglig, men bredt (f.eks. størst faglig utvikling, beste
holdninger, mest kreativ, best muntlig, beste lagspiller, "mest komplette
spiller" = utmerker seg positivt i flest fag). Poenget er at mange ulike
elever skal kunne havne på en topp 5, ikke bare de faglig sterkeste -
"det viktige er å bygge noe som alle har muligheten til å få til".

Henger sammen med Vurdering-funksjonen (`/vurdering`) og ble bevisst
utsatt: kategorier som "størst faglig utvikling" trenger ekte data å regne
ut fra (vurderingsresultater fra Elevtekster, tilbakemeldingslogg) for å
bli noe mer enn en manuelt utfylt tavle. Nå som Elevtekster er bygget
(poengsum/karakter lagret per elev og mal, se `ElevTekst`-modellen) finnes
det et første datagrunnlag å beregne utvikling fra.

To mulige veier videre: (1) en enkel MANUELL versjon - læreren velger selv
kategorier, elever og begrunnelse, ingen automatikk, kan bygges uavhengig
av alt annet; eller (2) en delvis automatisk versjon som foreslår
kandidater basert på faktisk poengsum-utvikling over tid per elev (krever
flere elevtekster per elev før det gir mening). Elevene refereres naturlig
via den delte elevprofilen (`Student`-modellen), samme identitet som
Elevtekster og Tilbakemeldingslogg bruker.

**Mekanisme-idé (nevnt 2026-11-20): "golf-handicap" for kategorien størst
faglig utvikling.** I golf justeres poengsum mot spillerens eget
ferdighetsnivå (handicap), slik at spillere på ulikt nivå kan konkurrere
rettferdig mot hverandre - det er FORBEDRING relativt til eget utgangspunkt
som teller, ikke absolutt poengsum. Samme prinsipp kan brukes for "størst
faglig utvikling": rangér elever etter relativ fremgang fra sitt eget
utgangsnivå (f.eks. endring i poengsum over tid, eller endring relativt til
spredningen i egne tidligere resultater), ikke etter absolutt poengsum/
karakter. Det er nettopp mekanismen som gjør "alle har muligheten til å få
til" noe mer enn en god intensjon - en elev som går fra svakt til middels
kan dermed rangere like høyt som en som går fra sterkt til enda sterkere.
Krever at utregningen for denne ene kategorien er tydelig forskjellig fra
de andre (som fortsatt kan være absolutte/manuelle), og nok datapunkter
per elev til at "utvikling" er meningsfullt å regne ut.

Ikke bygg før det bes om.

## Elevutvikling over tid, synlig når en ny elevtekst vurderes (nevnt 2026-11-28)

Brukeren ønsker å kunne hente opp tidligere tilbakemeldinger eleven har
fått og sammenligne med tidligere innleverte tekster, og få vist - typisk
når en NY tekst vurderes (i `ElevtekstEditor`, ikke bare på en separat
side) - om eleven har **forbedret seg, ligget nøytralt, eller blitt
dårligere** siden sist. Eksplisitt presisert: **skal ikke bygges ennå**,
men det som trengs for å bygge det senere må faktisk lagres nå.

Viktig avklaring: det meste av dette finnes faktisk ALLEREDE, bare ikke
på stedet brukeren etterspør det. `src/lib/vurdering/trend.ts`
(`computeTrend`) regner allerede ut "oppadgaende"/"nedadgaende"/"stabil"
fra en liste poengsummer (sammenligner snitt i andre halvdel mot første
halvdel, 8-poengs terskel), og `src/app/(app)/logg/[id]/VurderingsUtviklingClient.tsx`
viser allerede denne trenden + en graf over alle elevtekster for en gitt
elev+mal, hentet via `src/lib/vurdering/getStudentOversikt.ts`. Dette
ligger i dag KUN på elevens egen Logg-side (`/logg/[id]`), ikke inne i
selve vurderings-/rettearbeidet.

Alt datagrunnlaget som trengs er allerede lagret og slettes aldri
automatisk: `ElevTekst` har `score`, `karakter`, `tilbakemelding`,
`feedForward`, `kriterieVurdering` og `dato` per innlevering, koblet til
både `studentId` og `malId`. Den faktiske gjenstående jobben når dette
skal bygges er trolig bare: kall `getStudentOversikt`/samme spørringsmønster
fra `ElevtekstEditor` også (ikke bare fra Logg-siden), og vis
`computeTrend`-resultatet + evt. forrige tekst sin tilbakemelding et sted
i vurderingspanelet - ingen ny lagring skulle være nødvendig.

Uavklart når dette bygges:
- Per vurderingsmal (mest presist, samme rubrikk) eller på tvers av ulike
  maler (mer generell skriveutvikling - `computeTrend` tar i dag bare en
  ren poengsum-liste, så det er teknisk mulig, men pedagogisk usikkert om
  det gir mening å sammenligne på tvers av helt ulike oppgavetyper).
- Bør trenden ta hensyn til `erTentamen` (sluttvurdering) vs. løpende
  tekster - er disse reelt sammenlignbare på samme skala?
- Skal dette vises til eleven også (ingen egen elev-innlogging i appen i
  dag), eller kun læreren?

Henger sammen med "Ferdige tilbakemeldinger + elevnivå samlet" (over) og
den generelle, fremtidige kalibrerings-/historikk-satsingen skissert i
Fase B av "Fargekodet, pedagogisk Word-vurdering"-planen
(branch `vurdering-fargekodet-vurdering`).

Ikke bygg før det bes om.

## Forskningsforankrede forslag til videre bygging i Vurdering (research 2026-11-28)

Etter spørsmål fra brukeren ("Bruk forskning, kom med forslag") ble fem
temaer undersøkt spesifikt for hull i det allerede bygde
vurderingsverktøyet. Fargekodet-bias-fikset (ikke straffe tekster som
fremstår som andrespråk - Monash 2025-studie om AES-skåringsfeil som øker
for tekster KI-en oppfatter som ikke-morsmål) er allerede implementert
direkte i `ai-forslag/route.ts`. De resterende, IKKE bygget ennå:

1. **"Lukke løkka" - vise om forrige fremovermelding ble fulgt opp**
   (høyest verdi, lav-middels kostnad). Carless & Boud (2018),
   *Assessment & Evaluation in Higher Education* 43(8):1315-1325,
   DOI [10.1080/02602938.2018.1463354](https://doi.org/10.1080/02602938.2018.1463354):
   god tilbakemelding er ikke nok - eleven må forstå og HANDLE på den, og
   å vise eksplisitt om forrige råd ble fulgt er det som faktisk er knyttet
   til fremgang, ikke tilbakemeldingens kvalitet alene. Konkret: når en ny
   `ElevTekst` vurderes for en elev+mal der det finnes en tidligere vurdert
   tekst, hent forrige teksts `feedForward` og la KI-en (eller en enkel
   visning) markere om det ser ut som eleven har fulgt opp - gjenbruker
   `getStudentOversikt`/samme spørringsmønster som allerede finnes for
   utviklingsgrafen.
2. **Vise vurderingskriterier til eleven FØR de skriver** (middels verdi,
   lav kostnad). Hatties tredje spørsmål ("Where am I going?") - tydelige
   suksesskriterier før oppgaven, ikke bare tilbakemelding etterpå.
   Direkte kausal evidens for akkurat "del ut kriteriene før skriving →
   bedre resultat" er tynnere enn for feed-back/feed-forward-forskningen,
   men det konseptuelle argumentet er solid og kostnaden lav: en enkel
   "del ut kriteriene"-eksport (gjenbruker Word-eksport-mønsteret) før
   oppgaven gis, ikke et nytt system.
3. **Flagge usikre/ekstreme KI-poengandeler for ekstra gjennomgang** (lav
   kostnad, svakere/indirekte evidensgrunnlag - ingen studie fant direkte
   på "automation bias" i KI-essayvurdering spesifikt, kun beslektet
   evidens om at LLM-er kan overrose/hallusinere). Utvider den allerede
   eksisterende filosofien i `ai-forslag/route.ts` (server stoler aldri på
   KI-ens egen matte) til også å flagge når en poengandel er 0/100 eller
   sterkt avvikende fra kalibreringseksemplene, som en hint til læreren om
   å se ekstra nøye etter - IKKE en tvungen gjennomgangskø (for tynt
   evidensgrunnlag til å rettferdiggjøre det).
4. **Elev-egenvurdering før lærer/KI-vurdering** ("vurdering SOM læring",
   allerede en uavklart idé i den opprinnelige Vurdering-notatet øverst i
   denne fila) - blandet, svakt evidensgrunnlag (noen få små studier,
   ingen klar konsensus, og motstridende funn om selvvurdering vs.
   medelevvurdering). Krever dessuten en elev-vendt flate appen ikke har
   i dag (ingen elev-innlogging). **Lavest prioritet - ikke bygg.**

Ikke bygg noen av disse før det bes om.

## Sammenligne seg selv over tid - halvårlig tilbakeblikk (nevnt 2026-12-01)

Produkteier foreslo: eleven (eller læreren, på elevens vegne) skal kunne
sammenligne tilbakemeldinger/vurderinger fra STARTEN av halvåret med der
eleven står NESTE halvår - et lengre tidsperspektiv enn "lukke løkka"-ideen
over (som sammenligner to påfølgende tekster/vurderinger). Konkret ikke
avklart ennå: om dette er en egen visning under Tilbakemeldingslogg/
utviklingsgrafen (som allerede finnes), en eksport ved halvårsslutt, eller
noe nytt. Gjenbruker trolig samme underliggende spørringsmønster som
utviklingsgrafen/`getStudentOversikt`, bare med et eksplisitt halvårs-
filter/sammenligningspunkt i stedet for en løpende graf.

**Bygget 2026-12-13**: se `src/lib/vurdering/halvarssammenligning.ts` og
`/logg/[id]/sammenligning` (branch `plattform-2027`) - buckets `FeedbackLog`
og `MalOversikt`-data per halvår (vår/høst), viser de to kronologisk
ytterste halvårene med data, inkl. snitt-delta per vurderingsmal.

## Læringsstier for elever med norsk som andrespråk (nevnt 2026-12-13)

Produkteier: hvordan lærer elever med norsk som andrespråk best - både å
lære selve norskspråket raskere, OG å lære godt i andre fag samtidig (ikke
vente med fagspråk til norsken "sitter"). Eksplisitt ønske om konkrete
læringsstier, og at dette skal bygges på solid, oppdatert forskning på
feltet før det spesifiseres nærmere - ikke antagelser.

Uavklart ennå (ingen detaljer utover dette er gitt):
- Om "læringsstier" betyr en egen modul/kategori i appen (et strukturert
  progresjonsløp per elev, med delmål), et sett undervisningsopplegg i
  Undervisningsbanken spesifikt rettet mot andrespråkselever, eller begge
  deler.
- Om dette er elev-vendt (appen har i dag ingen elev-innlogging/-flate,
  nevnt flere andre steder i denne fila som en gjentatt begrensning) eller
  lærer-vendt (et planleggings-/tilpasningsverktøy for LÆREREN).
- Hvilket forskningsfelt som bør legges til grunn når dette researches -
  sannsynlige retninger: andrespråksdidaktikk (bl.a. Cummins' skille
  mellom hverdagsspråk/BICS og fagspråk/CALP - direkte relevant for
  "norsk raskere OG fagspråk samtidig"), innholds- og språkintegrert
  læring (CLIL/"language across the curriculum"), og norske
  fagmiljøer/ressurser spesifikt for flerspråklig opplæring (f.eks.
  NAFO). Merk: det tidligere Fargekodet-bias-funnet i "Forskningsforankrede
  forslag..." over (Monash 2025, KI-vurdering straffer ikke tekster som
  fremstår som andrespråk) er en annen, allerede løst delmengde av samme
  tema - ikke en erstatning for denne ideen.
- Berører samme personvernlinje som resten av appen hvis elevspesifikk
  progresjon skal lagres (jf. "Personvern ved opplasting av elevtekster"
  og "Vurdering"-notatene over) - ingen konkret løsning foreslått her
  ennå, kun flagget.

Ikke bygg før det bes om - produkteier ba eksplisitt om at forskning
legges til grunn før noe spesifiseres eller bygges.

## Skole-nivå undervisningsbank + deling på tvers av skoler/kommuner (nevnt 2026-12-13)

Produkteier: hver skole skal kunne ha sin egen bank med undervisningsopplegg
(skole-nivå, ikke bare per lærer slik Undervisningsbanken er i dag), i
tillegg til mulighet for å legge inn undervisningsopplegg som deles på
tvers av skoler og kommuner.

Henger sammen med "OVERSIKT — alt samlet på ett sted" (nevnt 2026-09-18,
over) som allerede skisserer en lignende tanke (én ansvarlig per skole
laster opp opplegg som deles med andre skoler) - dette punktet presiserer
at selve strukturen bør være skole-nivå først (egen bank per skole), med
tverrskole-/tverrkommune-deling som et eget, påfølgende lag utover det.
Ingen respons/vurdering gitt på ideen her, kun lagret som bedt om.

Ikke bygg før det bes om.

## Interessebasert læring for alle lærere (nevnt 2026-12-14)

**Idé**: et verktøy der læreren legger inn interessene til en elev og får et
ferdig, tilpasset læringsløp. Fotballskolen (se status under) er modellen/
prototypen dette generaliseres fra.

**Problem**: elever på lavt faglig nivå leser lite og mister motivasjonen.
Tekster om det de faktisk bryr seg om, får dem til å lese.

**Slik virker det**:
- Læreren legger inn interesse, lesenivå og mål, f.eks. «PSG, midtstopper,
  leser som en 8-åring».
- KI lager lettleste tekster, ordlister, spørsmål og oppgaver i bolker.
  Læreren leser gjennom og godkjenner.
- Eleven får et løp der neste bolk låses opp når oppgavene er besvart, med
  film, opplesning og en avslutning som viser hva eleven visste før og nå.

**Oppbygging**: en lærerdel med KI som lager løpene, og en elevdel uten KI
som deles med lenke, slik at elevene ikke trenger egen konto.

**Personvern**: løpene lages ut fra interessen, ikke ut fra eleven — uten
navn, diagnoser eller karakterer. Hvis mange lærere i Osloskolen skal bruke
verktøyet, må det trolig godkjennes av kommunen (jf. "Feide-innlogging" og
"Forretningsmodell"-notatene under "Utfordringer og hensyn" — samme
administrative hindring som der: teknisk enkelt, men krever
kommune-/skoleeier-godkjenning i større skala).

**Status**: prototypen Fotballskolen er bygget og testet med to spillere
(14.12.2026).

Henger tematisk sammen med "Digitalisering av håndskrevne elevtekster" og
"Lydopptak + transkribering" (begge over) ved at alle tre handler om å møte
eleven der den er (lesenivå/modalitet), og med
"Læringsstier for elever med norsk som andrespråk" (rett over) — begge er
individuelt tilpassede progresjonsløp, men denne ideen tar utgangspunkt i
elevens interesse som motivasjonskilde, ikke andrespråksdidaktikk spesifikt.
Uavklart om de to læringssti-ideene bør bygges som samme underliggende
"løp"-motor eller holdes separate.

Ikke bygg videre før det bes om — prototypen (Fotballskolen) er allerede
bygget og testet; generalisering til "alle lærere/alle interesser" er neste
steg, men ikke igangsatt.
