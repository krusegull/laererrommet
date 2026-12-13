# Beslutninger – Retorikkduellen (Norsk-spillet, spill 2 av 3)

## Prosess
Samme prosess som for Nettverket (spill 1): 4 uavhengige subagenter (pedagogikk,
spilldesign, UX/klasseromspraksis, teknisk arkitektur) researchet og foreslo konsepter
parallelt, uten å se hverandres svar. Til sammen foreslo de 7 distinkte konsepter:

- **Pedagogikk**: Appellrommet (retorikk/kildekritikk/argumentasjon), Språkbroen
  (språkhistorie/dialekt/nabospråk), Fortellerverkstedet (kreativ skriving)
- **Spilldesign**: Retorikkduellen (kortbasert retorikk-duell), Kildejegerne
  (journalistikk-etterforskningstavle), Fortellerveven (forgrenende fellesfortelling
  med "håndverksmålere")
- **UX/klasseromspraksis**: Kildejegerne (enklere variant), Appellkammeret
  (retorikk-duell, vurdert som høyest risiko på sanntids-takt+KI-ventetid),
  Målrommet (dialekt/identitet-ordsky, vurdert som svakest som "spill")
- **Teknisk arkitektur**: Tekstlaboratoriet (rollebasert tolkningsrelé, laveste
  risiko), Digital diktning m/asynkron KI-tilbakemelding, Tolkningsduell-avstemning
  (laveste risiko, minst nyskapende)

Sterk konvergens: retorikk/argumentasjon/kildekritikk via duell-mekanikk ble
foreslått uavhengig av 3 av 4 agenter, og kildekritikk-etterforskning av 2 av 4.

## Valgt konsept: **Retorikkduellen**
Et kortbasert duell-spill: to lag får hver sin **skjulte hånd** av forhåndsforfattede
"påstandskort" om en aktuell sak (f.eks. mobilforbud på skolen). Kortene er merket med
en appellform (etos/patos/logos) og er enten gyldige eller inneholder en navngitt
svakhet (f.eks. forhastet generalisering, stråmannsargument, autoritetsargument).
Lagene spiller kort etter tur; motstanderen kan la kortet stå, eller gjøre et
**fallitt-kall** - navngi den spesifikke svakheten fra en nedtrekksliste. Riktig kall
scorer poeng og ugyldiggjør kortet; feil kall koster poeng. Et ubesvart svakt kort
teller likevel som gyldig poeng for laget som spilte det - en bevisst pedagogisk
pointe: et ubesvart svakt argument "vinner" i en debatt, nøyaktig slik det ofte gjør i
virkeligheten, noe som i seg selv er en lekse i hvorfor kildekritikk/argumentasjons-
kritikk er viktig. Etter duellen skriver HVER elev individuelt en kort refleksjonstekst
(hvilket argument var mest overbevisende og hvorfor / en svakhet de fant hos
motstanderlaget) - dette gir et individuelt, vurderbart skriftlig produkt per elev,
som er nødvendig siden norskfaget gir tre separate karakterer (muntlig, skriftlig
hovedmål, skriftlig sidemål) basert på individuelt synlig kompetanse (verifisert
verbatim fra udir.no, se under).

### Hvorfor dette og ikke de 6 andre
- **Spillfølelse (høyeste prioritet etter kritisk gjennomgang av spill 1)**: Nettverkets
  egen kritiske gjennomgang (docs/nettverket/KRITISK-GJENNOMGANG.md) pekte ut svak
  "spillfølelse" som den største gjenstående svakheten. Et kortspill med skjult
  informasjon og ekte risk/reward (et fallitt-kall KAN være feil) er mekanisk sett
  tydelig mer spill-aktig enn et flervalgsspørsmål-kjede, og ble uavhengig vurdert av
  spilldesign-agenten som "best-fit for the existing stack... clear progression
  mechanic".
- **Ikke en reskin av Nettverket**: Nettverkets kjerne er rollebasert
  informasjonsasymmetri -> lås opp funn -> felles beslutning. Retorikkduellen er
  strukturelt annerledes: skjult HÅND (ikke rolle), tur-basert spill/utfordre, og
  individuell skriftlig refleksjon i stedet for én felles beslutningstekst.
- **Lavest/moderat teknisk risiko AV DE SPILLBARE KONSEPTENE**: Spilldesign-agenten
  vurderte dette som laveste risiko av sine tre (gjenbruker fase/tur/optimistisk-
  låsing-mønsteret fra motor.ts nesten direkte). Avgjørende: scoring er HELT
  deterministisk (forhåndsforfattet gyldig/svakhet-tabell per kort, akkurat som
  Nettverkets forhåndsforfattede riktig-svar-indekser) - INGEN live KI-kall i spill-
  loopen, noe både den tekniske og UX-agenten uavhengig advarte mot (KI-vurdering av
  ~25 elevers tekster innenfor et klasseromsvindu er upålitelig på Vercel Hobby-planen
  - maxDuration-grensen på 60s gjelder allerede for ÉN tekst i den eksisterende
  ai-forslag-ruta).
  - Kildejegerne (begge varianter) ble vurdert som nest-tryggest, men UX-agenten pekte
    selv på at den enkle varianten risikerer å "clock the resemblance" til spill 1, og
    spilldesign-agentens rikere variant (levende "corkboard" med drag-and-drop) ble
    vurdert som en reell ny teknisk kompleksitetsøkning (multi-bruker graf-redigering
    via polling).
  - Fortellerveven/Fortellerverkstedet (kreativ skriving) ble BEGGE agentene som
    foreslo dem selv enige om er den klart mest risikable: å oppdage skrivekvalitet
    ("show don't tell", "spenning") fra fritekst uten dyre KI-kall er et uløst
    forskningsproblem (begge kalte det eksplisitt en Goodhart's-law-felle), og
    pedagogikk-agenten pekte på at den også er "least game-like" av sine tre.
  - Målrommet/Språkbroen (dialekt/identitet) er pedagogisk verdifullt, men BEGGE
    agentene som vurderte det, advarte eksplisitt mot å gamifisere noe identitets-
    sensitivt (elevers egen dialekt) - bedre egnet som en friere klasseromsaktivitet
    enn et konkurransebasert spill. Parkert for en mulig fremtidig, lavere-trykk
    modul, ikke valgt som spill 2.

### Bevisst UTELATT i v1 (dokumentert som fremtidig arbeid)
- Fritt kortbygging/elev-forfattede påstander - v1 bruker ett forhåndsforfattet
  "motion" med et ferdig kortsett, akkurat som Nettverket startet med én sak.
- Live KI-vurdering av refleksjonstekstene i spill-loopen - tekstene lagres og kan
  (senere, utenfor spilløkta) vurderes av læreren via samme mønster som den
  eksisterende ai-forslag-ruta, men dette bygges ikke inn i v1.
- Mer enn 2 lag / flere samtidige duellbord i én økt.
- Generisk sak-forfatterverktøy (samme begrunnelse som i Nettverket: valider
  mønsteret med én sak først).

## LK20-forankring: ekte, verifiserte kompetansemål (NOR01-08, gjeldende fra 1.8.2026)
Forskningsagenten verifiserte disse verbatim direkte fra
udir.no/lk20/nor01-08/kompetansemaal-og-vurdering/kv1110 (dobbeltsjekket med rå
HTML-nedlasting, ikke bare KI-oppsummering). ADVARSEL videreført fra Nettverkets
DECISIONS.md: eldre koder (NOR01-06, NOR01-07) er nå utgåtte - kun NOR01-08 er gyldig.

Mål brukt i Retorikkduellen (verbatim, kun synlig for læreren - se samme mønster som
Nettverkets `kompetansemaal`-felt):
- «gjenkjenne og bruke språklige virkemidler og retoriske appellformer»
- «bruke kilder på en kritisk måte, markere sitater og vise til kilder på en
  etterrettelig måte i egne tekster»
- «bruke fagspråk og argumentere saklig i diskusjoner, samtaler, muntlige
  presentasjoner og skriftlige framstillinger om norskfaglige og tverrfaglige temaer»
- «informere, fortelle, argumentere og reflektere i ulike muntlige og skriftlige
  sjangre og for ulike formål tilpasset mottaker og medium» (dekkes av den
  individuelle refleksjonsteksten)

Viktig strukturelt funn fra samme research: LK20/NOR01-08 har KUN ÉN liste med
kompetansemål for hele 8.-10.-trinn-blokken ("etter 10. trinn") - det finnes ingen
egen 8. eller 9. trinn-seksjon å hente fra. Enhver trinnvis fordeling (8./9./10.) er
derfor nødvendigvis et eget, ikke-offisielt pedagogisk valg - akkurat som nevnt i det
opprinnelige mandatet. For v1 av Retorikkduellen lages ingen trinn-spesifikk
progresjon ennå (kun matrisen for Nettverkets Vannkrisen-nivå av modenhet); dette er
et bevisst utsatt punkt, samme begrunnelse som "generisk forfatterverktøy" over -
valider mekanikken med én sak først.

## Teknisk tilnærming
Speiler Nettverkets arkitektur nøyaktig (se docs/nettverket/DECISIONS.md for det
fulle mønsteret): ren tilstandsmaskin + optimistisk låst DB-wrapper
(`oppdaterOkt`-ekvivalent), polling (ikke websockets), token-basert elevtilgang uten
innlogging, server-side lag-filtrert visning (nytt: filtrerer på LAG, ikke rolle).

**Husk igjen**: `src/proxy.ts` sin matcher-liste MÅ oppdateres med de nye offentlige
elev-rutene for Retorikkduellen, ellers blir de usynlig omdirigert til /login - dette
er nå tredje gang dette mønsteret er dokumentert (Nettverket + denne advarselen i
selve det opprinnelige mandatet). Gjort i samme commit som selve rutene, ikke
glemt til en egen test-runde denne gangen.
