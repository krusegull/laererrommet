# Kritisk gjennomgang – Nettverket (v1, "Vannkrisen")

Ærlig egenvurdering etter E2E-testing. Ingen oppblåste score - der noe er middelmådig
eller utestet, står det her. Skala 1-10, med konkret bevis for hver vurdering.

| Dimensjon | Score | Begrunnelse |
|---|---|---|
| Samarbeid | 9 | Reelt umulig å løse alene - verifisert ved at hver rolle kun ser sin egen briefing/oppgave/funn (TESTING.md), og at lagsjekk+beslutning krever at kunnskap faktisk er delt. Sterkeste dimensjonen. |
| Teknisk stabilitet | 8 | Optimistisk låsing, "ytre sikkerhetsnett" på alle API-ruter, 2 reelle bugs funnet OG fikset under testing (proxy.ts, dobbeltskriving til Basen) - begge regresjonstestet. Ett poeng trukket for manglende belastningstesting utover 4 samtidige spillere. |
| Pedagogisk kvalitet | 7 | Hint i stedet for "feil", gradert (ikke riktig/feil) konsekvens, tvungen muntlig deling. Trukket for at fagoppgavene er enkle faktaspørsmål (4 svaralternativ) snarere enn åpne resonnementsoppgaver. |
| LK20-forankring | 7 | Ekte, verbatim kompetansemål fra GJELDENDE læreplan (MAT01-06/NAT01-05/SAF01-05/NOR01-08) - ikke oppdiktet. Trukket for at ingen av målene er en presis match (se DECISIONS.md "Ærlighet om presisjonsnivået") - de er nærmeste ekte treff, ikke skreddersydde. |
| Brukervennlighet | 7 | Enkel kode+fornavn-flyt uten konto, tydelig fase-for-fase-progresjon. Trukket for: kun tekst-kode å dele muntlig (ingen QR-kode/kopierbar lenke synlig for elevene), og ingen tydelig indikator på elevsiden når en annen spiller har falt fra. |
| Visuell kvalitet | 6 | Konsistent designspråk, god kontrast (mørk gradient + nær-hvit tekst, estimert kontrastforhold >7:1). Men kun emoji som grafikk, ingen illustrasjon/animasjon - ser ut som et godt bygget skjema, ikke "banebrytende". |
| Tilgjengelighet | 6 | Native `<button>`/`<input>`-elementer gir tastaturnavigasjon og skjermleser-semantikk gratis - ikke bygget på divs. Fant og fikset ÉN reell WCAG 2.4.7-brist (manglende fokusindikator på begrunnelse-feltet i beslutningsfasen, `outline-none` uten erstatning). IKKE testet: skjermleser, fargesynshemming på de rollefargede merkelappene (farge er eneste skille i noen UI-elementer). |
| Faglig innhold | 5 | Kun ÉN sak, ~5-10 minutters reelt spilleinnhold (8 fagoppgaver + 1 lagsjekk + 1 beslutning). Bevisst lavt prioritert iht. brukerens eksplisitte rekkefølge (innhold/omfang er dimensjon 6 av 6), men er likevel den svakeste dimensjonen i rå tallverdi. |
| Innovasjon | 5 | Rollebasert informasjonsasymmetri (Agency-stil jigsaw) er en kjent, veldokumentert mekanikk - solid utført for en skolekontekst, men ikke et nytt mekanisk grep. |
| Spillglede | 5 | Fungerer og er tydelig strukturert, men mangler faktisk "spillfølelse": ingen poeng/fremgangsvisualisering for eleven, ingen tidspress, ingen lyd/animasjon ut over tekst og emoji. Ligner mer et strukturert gruppearbeid enn et spill. Ærlig vurdert som den dimensjonen lengst fra "banebrytende digitalt læringsspill"-ambisjonen. |
| Praktisk anvendelighet | 6 | Ingen konto for elever, fungerer på egne enheter, lærerovervåkning i sanntid. Trukket for: kun 1 sak betyr en lærer kan bruke produktet fullt ut akkurat én gang per klasse før innholdet gjentar seg. |

## De tre største svakhetene, i prioritert rekkefølge

1. **Spillglede/spillfølelse er for lav for ambisjonsnivået.** Dette er kjernen i
   brukerens opprinnelige krav ("ikke en mer avansert Kahoot"). Mekanikken er solid,
   men presentasjonen mangler det som får noe til å FØLES som et spill (progresjon,
   overraskelse, spenning). Vurdert som høyest prioritet å adressere FØR spill 2/3
   starter, siden samme svakhet ellers vil arve seg inn i begge de nye spillene.
2. **Faglig innhold/omfang er tynt** (kun 1 sak). Eksplisitt lavest prioritert av
   brukeren selv (dimensjon 6 av 6) - dokumentert her, men bevisst IKKE det neste
   jeg bruker tid på, i tråd med brukerens egen rangering.
3. **Tilgjengelighet er delvis utestet** (skjermleser, fargesynshemming). Reell
   WCAG-brist funnet og fikset (fokusindikator); resten er dokumentert som åpent.

## Hva som IKKE fikses nå, og hvorfor
- Flere saker / generisk forfatterverktøy: eksplisitt utsatt i DECISIONS.md -
  omfang er brukerens laveste prioritet, og mandatet sier uttrykkelig at spill 1s
  kvalitet ikke skal ofres for å "telle flere spill". Én solid sak er riktig
  omfang for v1.
- Full skjermleser-/fargesynstesting: krever dedikert verktøy (axe/VoiceOver) som
  ikke er satt opp i dette prosjektet ennå - dokumentert som åpent punkt snarere
  enn forsøkt overflatisk.

## Neste steg
Gitt den eksplisitte prioriteringen (1. polert opplevelse, 2. læring, 3. samarbeid,
4. LK20, 5. visuelt, 6. omfang) og at spillglede/spillfølelse er svakheten med
størst gap til ambisjonen, bør neste iterasjon på Nettverket - OG designprosessen
for Norsk- og Samfunnsfag-spillene - legge ekstra vekt på konkrete "spillfølelse"-
grep (f.eks. visuell/lyd-tilbakemelding ved funn, synlig lagfremgang, et snev av
tidspress) som en eksplisitt vurderingskriterium når de ≥5 konseptene for spill 2/3
utvikles.
