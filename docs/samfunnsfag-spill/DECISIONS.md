# Beslutninger – Forhandlingsbordet (Samfunnsfag-spillet, spill 3 av 3)

## Prosess
Samme prosess som spill 1 og 2: 4 uavhengige subagenter (pedagogikk, spilldesign,
UX/klasseromspraksis, teknisk arkitektur) researchet og foreslo konsepter parallelt.
Til sammen foreslo de 7 distinkte konsepter, men med en uvanlig sterk konvergens:
3 av 4 (pedagogikk: "Makta i rommet", UX: "Forhandlingsbordet", teknisk: Approach A
"Forhandlingsbordet") landet uavhengig av hverandre på samme kjernekonsept -
flerparts-forhandling mellom fiktive interessegrupper. Den fjerde (spilldesign)
anbefalte et tryggere, isolert alternativ ("Samfunnsbyggerne") primært av tekniske
risikohensyn - men den tekniske arkitektur-rapporten adresserte nettopp den
risikoen direkte (gjenbruk av et allerede validert per-gruppe-rad-mønster fra
Kruttønna/LiveLag), så innvendingen var løsbar, ikke grunnleggende.

## Valgt konsept: **Forhandlingsbordet**
Tre fiktive land/delegasjoner ("Solvik" - eksporterer olje/gass, "Nordøya" - lavtliggende
øystat svært sårbar for havnivåstigning, "Industria" - stor industrinasjon) forhandler
over tre runder om en klimaavtale. Hver runde stiller ett konkret spørsmål med tre
svaralternativer (ulikt ambisjonsnivå: høy/middels/lav - ALDRI merket riktig/galt).

**Kjernemekanikken - generalisert fra Retorikkduellens egen foreslåtte fiks**: i stedet
for én kontrollspørsmål-runde (Nettverkets lagsjekk) eller ingen sperre i det hele tatt
(Retorikkduellens dokumenterte svakhet), er "foreslå → en ANNEN delegasjonsmedlem
bekrefter" selve den universelle handlings-primitiven i HVER eneste runde: en elev
foreslår et standpunkt, et ANNET medlem av delegasjonen må bekrefte akkurat det samme
standpunktet før det låses og blir synlig for de andre delegasjonene. Ingen enkeltelev
kan noensinne handle alene på vegne av delegasjonen - dette er strengere håndhevet enn
Nettverket (gjelder hver runde, ikke én gang) og retter Retorikkduellens dokumenterte
hull direkte (se docs/norsk-spill/KRITISK-GJENNOMGANG.md).

Hvis en delegasjon ikke klarer å bli enige innen runden låses (av læreren, eller når
alle andre er ferdige), gjelder en "uenighet"-standard med en tillit-straff - dette gir
reelle insentiv til faktisk å forhandle seg frem til ENIGHET, ikke bare et "riktig" svar.

## Hvorfor dette og ikke de 6 andre
- **Retter Retorikkduellens #1 dokumenterte svakhet** (samarbeid ikke serverhåndhevet) -
  eksplisitt høyeste prioritet etter forrige kritiske gjennomgang, siden "ekte
  samarbeid" rangerer over LK20/visuelt/omfang i brukerens prioriteringsrekkefølge.
- **Matcher det opprinnelige mandatets eksplisitte mekanikk-inspirasjon** for
  samfunnsfag-spillet nesten ordrett: "internasjonale forhandlinger mellom grupper med
  ulike interesser" og "rollespill som representerer ulike interesser" sto begge
  eksplisitt i den opprinnelige brief-en.
- **Lavest teknisk risiko blant de tre uavhengig foreslåtte forhandlingskonseptene**:
  ingen enkelt-punkt-av-svikt-rolle (i motsetning til "Krisekabinettet"s
  Finansminister-flaskehals, som BÅDE spilldesign- og teknisk-agenten uavhengig
  flagget som risikabelt), og ingen behov for fritekst-forhandlingskanal mellom
  delegasjoner (det mest tekniske risikofylte elementet på tvers av alle forslag) -
  v1 bygger bevisst IKKE en chat-infrastruktur; forhandlingen mellom delegasjoner
  skjer muntlig i klasserommet, akkurat som Nettverket og Retorikkduellen begge
  allerede lener seg på muntlig samarbeid utenfor appen.
- **Lettest å holde politisk nøytralt** av alle 7 forslag: fiktive land med symmetrisk
  dossier-format (hver har legitime, ikke-stereotype interesser), ingen alternativ er
  merket "riktig", og scoring belønner at ENIGHET oppnås - ikke at én bestemt posisjon
  vinner.
- **Unngikk de identifiserte høyrisiko-konseptene bevisst**: "Kildejakten"
  (pedagogikk-agentens egen vurdering: krever vanskelig skille mellom
  sanksjonert-som-fakta-innhold (folkemord/holocaust, kompetansemål 8) og bevisst
  usikkerhet i samtidskonflikter - for stor designrisiko for v1) og "Ett liv, mange
  veier" (flagget av pedagogikk-agenten som krever skolepsykolog-vurdering pga.
  identitet/migrasjon-sensitivitet - for sensitivt for et v1 uten slik gjennomgang).

## Bevisst teknisk forenkling (avvik fra den tekniske rapportens anbefaling)
Teknisk-rapporten anbefalte per-delegasjon-rader (LiveLag-mønsteret) for å unngå
skrivekontensjon. For v1, med kun 3 delegasjoner og noen få elever hver, er dette
overkill - samme delt-rad-JSON-mønster som Nettverket og Retorikkduellen (med
optimistisk låsing, 6 forsøk) er mer enn tilstrekkelig i klasseromsskala. Dette er en
bevisst, dokumentert avveining (ikke en forglemmelse): hvis en fremtidig versjon
trenger flere enn 3-4 delegasjoner eller hyppigere samtidige skrivinger, er
per-gruppe-rad-mønsteret den identifiserte løsningen, ikke noe som må oppdages på nytt.

## Ekte, verifiserte kompetansemål (SAF01-05, gjeldende fra 1.8.2026)
**Viktig funn, bekrefter mønsteret fra de to forrige spillene**: samfunnsfag-læreplanen
ble OGSÅ revidert med virkning fra 1.8.2026 - gjeldende kode er **SAF01-05** (erstattet
SAF01-04, som nå er "fullstendig utgått"). Som Nettverket og Retorikkduellen allerede
har dokumentert for sine fag: enhver "kjent" kompetansemål-kode fra før 2026 må
reverifiseres direkte mot udir.no, aldri gjenbrukes fra treningsdata.

LK20/SAF01-05 har, som forventet, KUN ÉN udifferensiert liste med 19 kompetansemål for
hele 8.-10. trinn ("etter 10. trinn") - ingen egen 8./9. trinn-seksjon. En trinnvis
fordeling er dermed et eget pedagogisk valg, ikke gjort for v1 (samme bevisste
utsettelse som i de to andre spillene).

Mål brukt i Forhandlingsbordet (verbatim, kun synlig for læreren):
- «beskrive ulike dimensjoner ved bærekraftig utvikling og hvordan de påvirker
  hverandre, og presentere tiltak for mer bærekraftige samfunn»
- «utforske og beskrive hvordan menneske- og urfolksrettigheter og andre
  internasjonale avtaler og samarbeid har betydning for nasjonal politikk, menneskers
  liv og likestilling og likeverd»
- «reflektere over hvilke aktører som har makt i samfunnet i dag, og hvordan de
  begrunner standpunktene sine»
- «sammenligne hvordan politiske, geografiske og historiske forhold påvirker
  levekår, bosettingsmønstre og demografi i forskjellige deler av verden i dag»

**Ærlighet om presisjonsnivået** (samme prinsipp som de to andre spillene): ingen av
disse fire målene nevner "klimaforhandling" eller "fiktive land" spesifikt - dette er
de nærmeste ekte, verifiserte treffene for saken, ikke skreddersydde formuleringer.

## Bevisst UTELATT i v1
- Fritekst-forhandlingskanal mellom delegasjoner (se "teknisk forenkling" over).
- Mer enn 3 delegasjoner / mer enn 3 forhandlingsrunder.
- Flere saker enn "Klimatoppmøtet".
- Trinnvis (8./9./10.) progresjon - se "kompetansemål"-avsnittet over.
- `src/proxy.ts`-huskeregel (tredje gang dette er dokumentert, se Nettverket og
  Retorikkduellens DECISIONS.md): de nye offentlige elevrutene legges inn i matcheren
  i SAMME commit som selve rutene denne gangen, ikke som en separat oppdagelse.
