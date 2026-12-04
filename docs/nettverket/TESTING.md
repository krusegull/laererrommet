# Testing – Nettverket

All testing er gjort med ekte Playwright-browserautomasjon mot en kjørende
`npm run dev`-instans (ikke bare `tsc`/`lint`/enhetstester) og med testdata
(`qa-*@example.com`-brukere) ryddet opp etter hver kjøring. Ingen ekte elevdata brukt.

## Kjørte scenarier (alle bestått)

**Kjernemekanikk, 4 samtidige elev-faner (`qa_nettverket_full.js`)**
- Lærer registrerer seg, logger inn, oppretter en Nettverket-økt ("Vannkrisen") uten
  klassetilknytning.
- 4 elever kobler seg til samtidig via `/koble-til` med kode + fornavn, uten konto.
- Lærer starter økta → rollene tildeles tilfeldig og er garantert unike (verifisert:
  alle 4 roller – Økonomen/Forskeren/Samfunnsplanleggeren/Kommunikasjonsansvarlig – var
  representert, ingen duplikater).
- Hver elev ser KUN sin egen briefing/oppgave/funn (verifisert ved å lese hver elevs
  renderte side og bekrefte at kun étt rollenavn er synlig for den eleven).
- Feil svar på en fagoppgave gir et veiledende hint (ikke "feil")– verifisert for alle
  4 roller på første forsøk.
- Riktig svar på begge fagoppgaver avslører rollens unike nøkkelfunn.
- "Jeg har delt funnet mitt – klar!"-knappen fungerer; når alle 4 er klare åpnes
  Lagsjekk-fasen (verifisert på både elev- og lærerskjerm).
- Lagsjekk-spørsmålet krever at minst 3/4 svarer riktig (hvem kjenner budsjettet) før
  Beslutnings-fasen åpnes.
- Beslutning sendt av én elev vises identisk (riktig tittel/utfall/konsekvenser) på alle
  4 elevskjermer OG på lærerens skjerm.

**Klasse-/Base-tilknytning (`qa_nettverket_base.js`)**
- En ny klasse opprettes via det eksisterende klassekart-API-et og dukker opp i
  Nettverkets klassenedtrekk.
- En økt knyttet til klassen spilles gjennom til resultat ("Bygg et nytt renseanlegg").
- "Lagre til klassens base" oppdaterer `NettverkBase` korrekt: start 50/50/50 →
  65 (tillit +15) / 30 (økonomi −20) / 70 (miljø +20), nøyaktig som definert i
  `vannkrisen.ts`s konsekvens-tall.
- **Regresjonstest for dobbeltskriving** (funnet og fikset denne økten, se
  DECISIONS.md): to raske `skrivTilBase`-kall etter hverandre mot samme økt endrer
  Basen likt som ett kall – tillit forblir 65, ikke 80. Knappen erstattes av en
  bekreftelse i UI-et i stedet for å kunne klikkes på nytt.

## Kjent, reelt funn fikset underveis
- `src/proxy.ts` (Next.js 16s omdøpte `middleware.ts`) manglet de nye offentlige
  elev-rutene i matcher-lista, som usynlig omdirigerte `/koble-til` o.l. til
  `/login`. Se DECISIONS.md.
- Manglende server-side idempotens på "Lagre til klassens base". Se DECISIONS.md.

## Ikke testet ennå / bevisst utenfor v1-scope
- Mer enn 4 spillere / mer enn 1 samtidig økt på samme klasse.
- Spiller som mister nettverk midt i en økt og kobler til på nytt (token-gjenbruk er
  bygget inn i modellen, men ikke eksplisitt browser-testet med reell avbrytelse).
- Flere saker enn "Vannkrisen" (kun 1 sak finnes i v1 – se DECISIONS.md "bevisst utelatt").
