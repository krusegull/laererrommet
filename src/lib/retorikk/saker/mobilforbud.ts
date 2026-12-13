import type { Sak } from "../typer";

/**
 * Første sak i Retorikkduellen. Et delt kortsett blandes og deles likt mellom
 * lag A og B - ingen av lagene vet hva motstanderen har på hånden. Se
 * docs/norsk-spill/DECISIONS.md for hvorfor denne saken og denne mekanikken
 * ble valgt.
 */
export const MOBILFORBUD: Sak = {
  id: "mobilforbud",
  tittel: "Mobilforbud i friminuttet",
  ikon: "📱",
  pastand: "Skolen bør forby mobiler i friminuttet.",
  kort: [
    {
      id: "studier",
      tekst: "Flere studier viser at mobilbruk i friminutt reduserer fysisk aktivitet blant elever.",
      appellform: "logos",
      gyldig: true,
      forklaring: "Et etterprøvbart, kildebasert argument - styrken avhenger av om studiene faktisk finnes og er relevante, men formen er logisk holdbar.",
    },
    {
      id: "bestevenn",
      tekst: "Min bestevenn sa mobiler er greit, så det må være sant.",
      appellform: "etos",
      gyldig: false,
      feilslutning: "Appell til autoritet",
      forklaring: "En bestevenn er ikke en relevant autoritet på temaet - å sitere noen uten faglig tyngde som bevis er en feilslutning.",
    },
    {
      id: "skraplan",
      tekst: "Hvis vi forbyr mobiler i friminuttet, blir snart alt forbudt på skolen.",
      appellform: "logos",
      gyldig: false,
      feilslutning: "Glidende skråplan",
      forklaring: "Antar uten belegg at ett konkret tiltak nødvendigvis fører til en kjede av stadig mer ekstreme tiltak.",
    },
    {
      id: "rektor",
      tekst: "Rektor på skolen vår, som har 20 års erfaring, mener forbudet vil bedre konsentrasjonen.",
      appellform: "etos",
      gyldig: true,
      forklaring: "En relevant autoritet på feltet - ikke automatisk bevis, men en legitim etos-appell siden rektors erfaring faktisk er relevant for spørsmålet.",
    },
    {
      id: "generalisering",
      tekst: "Jeg så to elever som satt med mobilen i friminuttet og ikke snakket med noen - sånn er det sikkert på alle skoler.",
      appellform: "logos",
      gyldig: false,
      feilslutning: "Forhastet generalisering",
      forklaring: "Trekker en generell konklusjon om «alle skoler» fra et altfor lite og tilfeldig utvalg (to elever på én skole).",
    },
    {
      id: "ensomhet",
      tekst: "Tenk på hvor ensomme de mest sårbare elevene våre vil føle seg hvis vi tar bort det eneste de har å gjøre i friminuttet.",
      appellform: "patos",
      gyldig: true,
      forklaring: "En legitim patos-appell: den belyser en reell, relevant konsekvens for en sårbar gruppe, i stedet for å erstatte fakta med følelser.",
    },
    {
      id: "dikotomi",
      tekst: "Enten forbyr vi mobiler helt, eller så gir vi opp og lar elevene gjøre hva de vil hele dagen.",
      appellform: "logos",
      gyldig: false,
      feilslutning: "Falsk dikotomi",
      forklaring: "Later som om det bare finnes to ytterpunkter og overser åpenbare mellomløsninger, som tidsbegrenset bruk.",
    },
    {
      id: "undersokelse",
      tekst: "En undersøkelse blant 300 elever på skolen vår viste at 7 av 10 ønsker mer sosial kontakt i friminuttene.",
      appellform: "logos",
      gyldig: true,
      forklaring: "Konkret, relevant og etterprøvbar data fra et rimelig utvalg av elevene det faktisk gjelder.",
    },
    {
      id: "stramann",
      tekst: "De som er imot forbudet bryr seg åpenbart ikke om elevenes psykiske helse.",
      appellform: "etos",
      gyldig: false,
      feilslutning: "Stråmannsargument",
      forklaring: "Forvrenger motstanderens standpunkt til noe lettere å angripe, i stedet for å svare på det de faktisk argumenterer for.",
    },
    {
      id: "elevrad",
      tekst: "Elevrådet har samlet inn underskrifter fra over halvparten av elevene som støtter et prøveprosjekt med mobilfrie friminutt i én måned.",
      appellform: "etos",
      gyldig: true,
      forklaring: "En legitim appell til bred, demokratisk forankret oppslutning som grunnlag for å prøve et konkret, tidsavgrenset tiltak.",
    },
    {
      id: "popularitet",
      tekst: "Alle de kuleste skolene har allerede innført mobilforbud, så vi bør gjøre det også.",
      appellform: "patos",
      gyldig: false,
      feilslutning: "Appell til popularitet",
      forklaring: "At noe er populært eller gjort av andre, er ikke i seg selv et argument for at det er riktig for oss.",
    },
    {
      id: "prove",
      tekst: "Dersom konsentrasjonen faktisk bedres når mobiler er utilgjengelige, er det en god grunn til å teste ordningen i en periode og måle resultatet.",
      appellform: "logos",
      gyldig: true,
      forklaring: "Foreslår en testbar, forsiktig konklusjon basert på en hvis-så-struktur, ikke en forhastet påstand om at det allerede er bevist.",
    },
  ],
  feilslutningsalternativer: [
    "Appell til autoritet",
    "Glidende skråplan",
    "Forhastet generalisering",
    "Falsk dikotomi",
    "Stråmannsargument",
    "Appell til popularitet",
    "Sirkelargument",
    "Personangrep (ad hominem)",
  ],
  kompetansemaal: [
    { kode: "NOR01-08", tekst: "gjenkjenne og bruke språklige virkemidler og retoriske appellformer" },
    { kode: "NOR01-08", tekst: "bruke kilder på en kritisk måte, markere sitater og vise til kilder på en etterrettelig måte i egne tekster" },
    { kode: "NOR01-08", tekst: "bruke fagspråk og argumentere saklig i diskusjoner, samtaler, muntlige presentasjoner og skriftlige framstillinger om norskfaglige og tverrfaglige temaer" },
    { kode: "NOR01-08", tekst: "informere, fortelle, argumentere og reflektere i ulike muntlige og skriftlige sjangre og for ulike formål tilpasset mottaker og medium" },
  ],
};
