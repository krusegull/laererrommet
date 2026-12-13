import type { Sak } from "../typer";

/**
 * Første sak i Forhandlingsbordet. Tre fiktive land med symmetrisk dossier-format
 * og legitime, ikke-stereotype interesser - ingen er "den gode" eller "den onde".
 * Se docs/samfunnsfag-spill/DECISIONS.md for hvorfor ambisjonsnivåene ALDRI er
 * merket riktig/galt.
 */
export const KLIMATOPPMOTET: Sak = {
  id: "klimatoppmotet",
  tittel: "Klimatoppmøtet",
  ikon: "🌍",
  intro:
    "Tre land skal forhandle frem en felles klimaavtale over tre runder. Hvert land har egne interesser - ingen løsning er perfekt for alle.",
  delegasjoner: [
    {
      id: "solvik",
      navn: "Solvik",
      ikon: "🛢️",
      farge: "#b45309",
      dossier:
        "Solvik har bygget velferden sin på salg av olje og gass. En rask overgang kan gi tusenvis uten jobb på kort tid, men landet er også sårbart for et marked som uansett er i endring.",
    },
    {
      id: "nordoya",
      navn: "Nordøya",
      ikon: "🏝️",
      farge: "#0e7490",
      dossier:
        "Nordøya ligger lavt i havet. Havnivåstigning truer med å gjøre deler av landet ubeboelig innen få tiår. For Nordøya er rask handling et spørsmål om landets fremtid.",
    },
    {
      id: "industria",
      navn: "Industria",
      ikon: "🏭",
      farge: "#4338ca",
      dossier:
        "Industria har en stor industri som gir mange arbeidsplasser, men som også slipper ut mye klimagass. Landet ønsker ny teknologi, men frykter å tape konkurransekraft hvis de går for fort frem alene.",
    },
  ],
  runder: [
    {
      id: "runde1",
      sporsmal: "Hvor raskt skal verden kutte klimagassutslipp?",
      opsjoner: [
        { id: "r1-hoy", tekst: "Rask og ambisiøs kutting, allerede fra neste år", ambisjonsniva: "hoy" },
        { id: "r1-middels", tekst: "Gradvis kutting over 15 år, med konkrete delmål", ambisjonsniva: "middels" },
        { id: "r1-lav", tekst: "Vent til ny teknologi gjør overgangen billigere", ambisjonsniva: "lav" },
      ],
    },
    {
      id: "runde2",
      sporsmal: "Hvem skal betale for klimatiltak i de mest sårbare landene?",
      opsjoner: [
        { id: "r2-hoy", tekst: "De rikeste landene oppretter et stort, bindende klimafond", ambisjonsniva: "hoy" },
        { id: "r2-middels", tekst: "Alle land bidrar noe, i forhold til egen økonomi", ambisjonsniva: "middels" },
        { id: "r2-lav", tekst: "Kun frivillige bidrag - ingen er forpliktet til noe", ambisjonsniva: "lav" },
      ],
    },
    {
      id: "runde3",
      sporsmal: "Skal avtalen ha bindende mål med konsekvenser for land som bryter den?",
      opsjoner: [
        { id: "r3-hoy", tekst: "Ja, bindende mål med reelle konsekvenser ved brudd", ambisjonsniva: "hoy" },
        { id: "r3-middels", tekst: "Ja, felles mål, men basert på tillit - ingen sanksjoner", ambisjonsniva: "middels" },
        { id: "r3-lav", tekst: "Nei, kun anbefalinger - hvert land bestemmer selv", ambisjonsniva: "lav" },
      ],
    },
  ],
  kompetansemaal: [
    { kode: "SAF01-05", tekst: "beskrive ulike dimensjoner ved bærekraftig utvikling og hvordan de påvirker hverandre, og presentere tiltak for mer bærekraftige samfunn" },
    { kode: "SAF01-05", tekst: "utforske og beskrive hvordan menneske- og urfolksrettigheter og andre internasjonale avtaler og samarbeid har betydning for nasjonal politikk, menneskers liv og likestilling og likeverd" },
    { kode: "SAF01-05", tekst: "reflektere over hvilke aktører som har makt i samfunnet i dag, og hvordan de begrunner standpunktene sine" },
    { kode: "SAF01-05", tekst: "sammenligne hvordan politiske, geografiske og historiske forhold påvirker levekår, bosettingsmønstre og demografi i forskjellige deler av verden i dag" },
  ],
};
