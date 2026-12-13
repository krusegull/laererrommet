import type { Sak } from "../typer";

/**
 * Første sak i Nettverket. Fire roller sitter på hver sin del av
 * informasjonen - ingen rolle kan løse saken alene. Se docs/nettverket/DECISIONS.md
 * for hvorfor dette er bygget slik.
 */
export const VANNKRISEN: Sak = {
  id: "vannkrisen",
  tittel: "Vannkrisen",
  ikon: "💧",
  intro:
    "Byens vannforsyning er truet. Fire eksperter må dele det de vet med hverandre - ingen av dere har hele bildet alene.",
  roller: [
    {
      id: "okonom",
      navn: "Økonomen",
      fag: "Matematikk",
      ikon: "📊",
      farge: "#2e6a8a",
      briefing:
        "Du er kommunens økonomiansvarlige. Du kjenner tallene, men ikke hva som faktisk er galt med vannet, hvem som rammes hardest, eller hva innbyggerne tror.",
      oppgaver: [
        {
          q: "Kommunens vannbudsjett er 2 400 000 kr i år. Styret vil sette av 15 % ekstra til en krisepakke. Hvor mye blir det?",
          o: ["360 000 kr", "240 000 kr", "36 000 kr", "400 000 kr"],
          a: 0,
          hint: "Prøv: 2 400 000 × 0,15.",
        },
        {
          q: "Et nytt renseanlegg koster 420 000 kr og skal betales ned med like store avdrag over 3 år. Hvor mye er ett avdrag?",
          o: ["140 000 kr", "126 000 kr", "150 000 kr", "210 000 kr"],
          a: 0,
          hint: "Del totalbeløpet på antall år.",
        },
      ],
      funn:
        "Krisepakken gir rom for inntil 360 000 kr ekstra i år - men IKKE nok til både et nytt renseanlegg (420 000 kr) OG kompensasjon til innbyggerne samtidig.",
      kompetansemaal: {
        kode: "MAT01-06",
        tekst:
          "hente inn og tolke relevant informasjon og reflektere over moglege konsekvensar ved kjøp og sal, renter på sparing, lån og kredittkjøp",
      },
    },
    {
      id: "forsker",
      navn: "Forskeren",
      fag: "Naturfag",
      ikon: "🔬",
      farge: "#3a7a4a",
      briefing:
        "Du er vannforsker. Du har målt vannkvaliteten, men kjenner ikke kommunens økonomi eller hvem som rammes hardest.",
      oppgaver: [
        {
          q: "Hvilken metode fjerner bakterier mest effektivt fra drikkevann?",
          o: [
            "Klorering eller UV-behandling",
            "Bare et sandfilter alene",
            "Koking i 10 sekunder",
            "La vannet stå i sola en time",
          ],
          a: 0,
          hint: "Tenk på hva ekte vannverk faktisk bruker for å drepe bakterier - ikke bare fjerne synlige partikler.",
        },
        {
          q: "Vannprøven viser pH 9,2. Hva betyr det?",
          o: [
            "Vannet er basisk",
            "Vannet er surt",
            "Vannet er helt rent uansett pH",
            "pH sier ingenting om vannkvalitet",
          ],
          a: 0,
          hint: "pH-skalaen går fra 0 (surt) til 14 (basisk) - 7 er nøytralt. 9,2 er over 7.",
        },
      ],
      funn:
        "Vannprøvene viser bakterienivå over trygg grense og unormalt høy pH. Vannet MÅ renses med klorering eller UV-behandling - et enkelt sandfilter er ikke nok.",
      kompetansemaal: {
        kode: "NAT01-05",
        tekst: "gi eksempler på og drøfte aktuelle dilemmaer knyttet til utnyttelse av naturressurser og tap av biologisk mangfold",
      },
    },
    {
      id: "planlegger",
      navn: "Samfunnsplanleggeren",
      fag: "Samfunnsfag",
      ikon: "⚖️",
      farge: "#7a4a2e",
      briefing:
        "Du jobber med rettferdig fordeling i kommunen. Du vet ikke hvor mye penger som finnes, eller hva som egentlig er galt med vannet.",
      oppgaver: [
        {
          q: "I en krise kan goder fordeles etter flere prinsipper. Hvilket prinsipp betyr at de som trenger det mest, får hjelp først?",
          o: [
            "Behovsprinsippet",
            "Førstemann-til-mølla-prinsippet",
            "Lik fordeling uansett behov",
            "Den som roper høyest, vinner",
          ],
          a: 0,
          hint: "Se på ordet \"behov\" i svarene - hvilket handler om nettopp det?",
        },
        {
          q: "Hvilken gruppe rammes vanligvis hardest av en vannkrise?",
          o: [
            "Eldre, syke og barnefamilier",
            "De som eier bil",
            "De som bor midt i sentrum",
            "Ingen rammes forskjellig",
          ],
          a: 0,
          hint: "Tenk på hvem som er mest sårbare for sykdom, og hvem som har minst mulighet til selv å kjøpe flaskevann.",
        },
      ],
      funn:
        "En kartlegging viser at de eldste innbyggerne og barnefamiliene i det tettest befolkede området vil rammes hardest av en lengre vannrasjonering - de har minst egne reserver å falle tilbake på.",
      kompetansemaal: {
        kode: "SAF01-05",
        tekst: "beskrive trekk ved det politiske systemet og velferdssamfunnet i Noreg i dag og reflektere over sentrale utfordringar",
      },
    },
    {
      id: "kommunikator",
      navn: "Kommunikasjonsansvarlig",
      fag: "Norsk",
      ikon: "📰",
      farge: "#6b3a6b",
      briefing:
        "Du jobber med å informere innbyggerne og vurdere kilder. Du vet ikke noe om budsjettet, vannkvaliteten eller hvem som rammes hardest.",
      oppgaver: [
        {
          q: "Et innlegg på sosiale medier påstår at vannet er «giftig» og at kommunen skjuler sannheten. Hva bør du sjekke FØRST?",
          o: [
            "Om påstanden kan bekreftes av en uavhengig, faglig kilde (f.eks. Mattilsynet)",
            "Hvor mange som har delt innlegget",
            "Om forfatteren skriver med store bokstaver",
            "Om innlegget har mange emojier",
          ],
          a: 0,
          hint: "Antall delinger sier ingenting om hvorvidt noe er sant - det sier bare at noe sprer seg.",
        },
        {
          q: "Hva er viktigst når kommunen skal informere bekymrede innbyggere om en krise?",
          o: [
            "Være ærlig og tydelig, og vise hva som faktisk gjøres",
            "Skrive så lite som mulig for å unngå bekymring",
            "Bruke vanskelige fagord for å virke seriøs",
            "Vente til krisen er over med å si noe",
          ],
          a: 0,
          hint: "Tenk på hva du selv ville ønsket å høre som bekymret innbygger.",
        },
      ],
      funn:
        "Et uverifisert rykte om at vannet er «giftig» sprer seg i sosiale medier. Mattilsynets offisielle rapport bekrefter forhøyet bakterienivå, men IKKE at vannet er giftig - ryktet overdriver faren, men det er fortsatt et reelt behov for tiltak.",
      kompetansemaal: {
        kode: "NOR01-08",
        tekst: "bruke kilder på en kritisk måte, markere sitater og vise til kilder på en etterrettelig måte i egne tekster",
      },
    },
  ],
  lagsjekk: {
    q: "Hvem i gruppa vet om kommunens budsjett?",
    riktigRolleId: "okonom",
  },
  beslutninger: [
    {
      id: "nytt-anlegg",
      tittel: "Bygg et nytt renseanlegg nå",
      beskrivelse: "Løser vannkvaliteten permanent, men koster mer enn krisebudsjettet dekker.",
      konsekvens: { tillit: 15, okonomi: -20, miljo: 20 },
      utfall:
        "Renseanlegget bygges, men kommunen må ta opp lån for å dekke differansen. Vannet blir trygt, men økonomien svekkes på kort sikt.",
    },
    {
      id: "rasjonering",
      tittel: "Innfør midlertidig vannrasjonering",
      beskrivelse: "Holder budsjettet i null, men gir ingen kompensasjon til dem som rammes hardest.",
      konsekvens: { tillit: -10, okonomi: 5, miljo: 5 },
      utfall:
        "Rasjoneringen holder budsjettet i null, men de mest sårbare innbyggerne rammes hardt, og tilliten til kommunen svekkes når hjelpetiltak uteblir.",
    },
    {
      id: "kjop-vann",
      tittel: "Kjøp renset vann fra nabokommunen + vær ærlig om situasjonen",
      beskrivelse: "Dyrere enn rasjonering, billigere enn nytt anlegg - kjøper tid og tillit.",
      konsekvens: { tillit: 10, okonomi: -5, miljo: 5 },
      utfall:
        "Løsningen er dyrere enn rasjonering, men billigere enn et nytt anlegg. Ærlig informasjon til innbyggerne demper frykten fra ryktet, og tilliten øker selv om vannkvaliteten bare er midlertidig sikret.",
    },
  ],
};
