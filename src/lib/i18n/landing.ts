export type Locale = "nb" | "en" | "de" | "fr" | "es";

export const LOCALES: { code: Locale; flag: string; nativeName: string }[] = [
  { code: "nb", flag: "🇳🇴", nativeName: "Norsk" },
  { code: "en", flag: "🇬🇧", nativeName: "English" },
  { code: "de", flag: "🇩🇪", nativeName: "Deutsch" },
  { code: "fr", flag: "🇫🇷", nativeName: "Français" },
  { code: "es", flag: "🇪🇸", nativeName: "Español" },
];

export const DEFAULT_LOCALE: Locale = "nb";

export function parseLocale(value: string | string[] | undefined): Locale {
  const candidate = Array.isArray(value) ? value[0] : value;
  return LOCALES.some((l) => l.code === candidate) ? (candidate as Locale) : DEFAULT_LOCALE;
}

export interface LandingDict {
  nav: {
    spill: string;
    vurdering: string;
    klasseledelse: string;
    planlegging: string;
    ki: string;
    trygghet: string;
  };
  header: { forSkoleledelsen: string; loggInn: string; komIGang: string };
  languageNote: string;
  hero: {
    eyebrow: string;
    titleLine1: string;
    titleLine2: string;
    subtitle: string;
    ctaPrimary: string;
    ctaSecondary: string;
    stats: { value: string; label: string }[];
  };
  oversikt: {
    eyebrow: string;
    title: string;
    lede: string;
    pillars: { title: string; description: string; chips: string[] }[];
    foundationTitle: string;
    foundationDescription: string;
  };
  spill: {
    eyebrow: string;
    title: string;
    lede: string;
    flagshipBadge: string;
    flagshipDescription: string;
    statKategorier: string;
    statSporsmal: string;
    games: { tag: string; description: string }[];
  };
  categories: { eyebrow: string; title: string; lede: string; items: string[] }[];
  trust: {
    eyebrow: string;
    title: string;
    lede: string;
    items: { title: string; description: string }[];
  };
  cta: { title: string; lede: string; primary: string; secondary: string; secondaryNote: string };
  footer: {
    tagline: string;
    produkt: string;
    forSkoler: string;
    skoleledelse: string;
    personvern: string;
    konto: string;
    loggInn: string;
    opprettKonto: string;
    bottom: string;
  };
}

export const LANDING_I18N: Record<Locale, LandingDict> = {
  nb: {
    nav: { spill: "Spill", vurdering: "Vurdering", klasseledelse: "Klasseledelse", planlegging: "Planlegging", ki: "KI-støtte", trygghet: "Trygghet" },
    header: { forSkoleledelsen: "For skoleledelsen", loggInn: "Logg inn", komIGang: "Kom i gang" },
    languageNote:
      "Grensesnittet finnes nå på 5 språk. Spillene og kompetansemålene er foreløpig bygget på norsk læreplan (LK20) - lokalisering til flere lands læreplaner er neste steg, ikke noe vi påstår er ferdig.",
    hero: {
      eyebrow: "Bygget i Norge. Klar for Europas klasserom.",
      titleLine1: "Alt en lærer trenger.",
      titleLine2: "Samlet. Ett sted.",
      subtitle:
        "Vurdering, klasseledelse, planlegging og tre helt nye læringsspill elevene faktisk gleder seg til - alt forankret i ekte kompetansemål fra LK20, ikke gjettet av en KI.",
      ctaPrimary: "Kom i gang gratis",
      ctaSecondary: "Se hva som er inkludert",
      stats: [
        { value: "3", label: "nye læringsspill" },
        { value: "160+", label: "konkurransespørsmål" },
        { value: "4", label: "fag dekket av spillene" },
        { value: "5", label: "språk tilgjengelig" },
        { value: "0", label: "kr for å prøve" },
      ],
    },
    oversikt: {
      eyebrow: "Slik er alt organisert",
      title: "Én plattform. Tre pilarer. Ett fundament.",
      lede: "Ikke en haug med løsrevne funksjoner - en logisk struktur bygget rundt det en lærer faktisk gjør hver dag.",
      pillars: [
        { title: "Undervise", description: "Spill og konkurranser elevene faktisk gleder seg til.", chips: ["Spill og konkurranser"] },
        { title: "Vurdere og følge opp", description: "Dokumenter utvikling og hold styr på klassen.", chips: ["Vurdering", "Klasseledelse"] },
        { title: "Planlegge og samarbeide", description: "Planlegg timer og få støtte fra KI underveis.", chips: ["Planlegging", "KI-støtte"] },
      ],
      foundationTitle: "Trygghet og etterlevelse",
      foundationDescription: "Alt det andre står på et fundament av personvern, verifisert læreplan og universell utforming.",
    },
    spill: {
      eyebrow: "Spill og konkurranser",
      title: "Elevene ber om mer undervisning",
      lede: "Ikke isolerte quizer - spill med ekte samarbeid, ekte fagstoff, og poeng som bygger seg opp over tid.",
      flagshipBadge: "Alle fag",
      flagshipDescription:
        "Kahoot-stil lagkonkurranser med skjebnehjul, joker og leseoppgaver - «Er du smartere enn en 8.-klassing?» og NYHETSKAMPEN, med over 160 spørsmål til sammen.",
      statKategorier: "kategorier",
      statSporsmal: "spørsmål/sett",
      games: [
        { tag: "Tverrfaglig", description: "Fire elever i hver sin rolle løser en krise sammen i sanntid - må bli enige før de kan gå videre." },
        { tag: "Norsk", description: "To lag duellerer med skjulte argumentkort. Avslør motstanderens feilslutninger for å vinne." },
        { tag: "Samfunnsfag", description: "Tre fiktive nasjoner forhandler en klimaavtale. Hvert forslag må bekreftes av to ulike elever før det teller." },
      ],
    },
    categories: [
      {
        eyebrow: "Vurdering og tilbakemelding",
        title: "Fra magefølelse til dokumentert utvikling",
        lede: "Vurder mot egne kriterier, la KI foreslå et utkast du redigerer, og se utviklingen til hver elev over tid - ikke bare et øyeblikksbilde.",
        items: ["Vurdering med KI-forslag per kriterium", "Tilbakemeldingslogg over tid", "Halvårlig tilbakeblikk og mål for elev og lærer"],
      },
      {
        eyebrow: "Klasseledelse",
        title: "Full oversikt over klassen, uten regneark",
        lede: "Klassekart, gruppefordeling og poeng samlet ett sted - så den praktiske hverdagen tar minutter, ikke timer.",
        items: ["Klassekart og gruppefordeling", "Poeng og premiering per elev", "KRUTTØNNA - live klassequiz på sekunder"],
      },
      {
        eyebrow: "Planlegging",
        title: "Del opplegg i stedet for å finne opp hjulet på nytt",
        lede: "Kalender, timeplan og en undervisningsbank der kolleger deler det som faktisk fungerer i klasserommet.",
        items: ["Kalender og terminliste", "Timeplan for uken", "Undervisningsbanken - del opplegg med kolleger"],
      },
      {
        eyebrow: "KI-støtte",
        title: "KI som assistent, aldri som beslutningstaker",
        lede: "Forankret i Oslo kommunes egne retningslinjer for KI i skolen - og alltid med læreren som siste godkjenner.",
        items: ["KI-veilederen - Oslo kommunes retningslinjer i praksis", "KI-forslag til vurdering per kriterium", "Alltid lærerens siste ord før noe lagres"],
      },
    ],
    trust: {
      eyebrow: "Trygghet og etterlevelse",
      title: "Bygget for å kunne brukes i en kommune",
      lede: "Vi later ikke som alt er ferdig sertifisert - men dette er hva som faktisk er på plass, og hva som gjenstår, ærlig forklart.",
      items: [
        {
          title: "Personvern innebygd, ikke påklistret",
          description: "KI ser aldri fullt elevnavn, bare et pseudonym. Elever logger aldri inn i spillene. Ingenting sendes til en server fra Læringsportalen.",
        },
        {
          title: "Ekte læreplan, ikke gjettet",
          description: "Alle kompetansemål er hentet direkte fra Norges læreplanportal (udir.no) og sjekket på nytt etter læreplanrevisjonen i 2026 - aldri fra hukommelse.",
        },
        {
          title: "Bygget for universell utforming",
          description: "Tastaturnavigasjon, kontrast og fokusindikatorer er en del av designet - et krav i tilgjengelighetsregelverket i EU/EØS.",
        },
      ],
    },
    cta: {
      title: "Vurderer dere dette for flere skoler?",
      lede: "Se hvordan Lærerrommet+ ser ut fra skoleledelsens side - engasjement, tidsbruk og pedagogisk forankring samlet i ett overblikk.",
      primary: "Se siden for skoleledelsen",
      secondary: "Kom i gang gratis",
      secondaryNote: "",
    },
    footer: {
      tagline: "Den digitale kollegaen for norske lærere. Bygget i Osloskolen, for Osloskolen - og Europas klasserom.",
      produkt: "Produkt",
      forSkoler: "For skoler",
      skoleledelse: "Skoleledelse og kommune",
      personvern: "Personvern og etterlevelse",
      konto: "Konto",
      loggInn: "Logg inn",
      opprettKonto: "Opprett konto",
      bottom: "Lærerrommet+ - bygget av og for lærere.",
    },
  },

  en: {
    nav: { spill: "Games", vurdering: "Assessment", klasseledelse: "Classroom", planlegging: "Planning", ki: "AI support", trygghet: "Trust" },
    header: { forSkoleledelsen: "For school leaders", loggInn: "Log in", komIGang: "Get started" },
    languageNote:
      "The interface is now available in 5 languages. The games and curriculum goals are currently built on Norway's national curriculum (LK20) - localising to other countries' curricula is the next step, not something we claim is finished.",
    hero: {
      eyebrow: "Built in Norway. Ready for Europe's classrooms.",
      titleLine1: "Everything a teacher needs.",
      titleLine2: "Together. In one place.",
      subtitle:
        "Assessment, classroom management, planning, and three brand-new learning games students actually look forward to - all grounded in real curriculum goals, never guessed by an AI.",
      ctaPrimary: "Get started for free",
      ctaSecondary: "See what's included",
      stats: [
        { value: "3", label: "new learning games" },
        { value: "160+", label: "quiz questions" },
        { value: "4", label: "subjects covered by the games" },
        { value: "5", label: "languages available" },
        { value: "0", label: "cost to try" },
      ],
    },
    oversikt: {
      eyebrow: "How it's all organised",
      title: "One platform. Three pillars. One foundation.",
      lede: "Not a pile of disconnected features - a logical structure built around what a teacher actually does every day.",
      pillars: [
        { title: "Teach", description: "Games and competitions students genuinely look forward to.", chips: ["Games & competitions"] },
        { title: "Assess & follow up", description: "Document progress and keep track of the class.", chips: ["Assessment", "Classroom"] },
        { title: "Plan & collaborate", description: "Plan lessons and get AI support along the way.", chips: ["Planning", "AI support"] },
      ],
      foundationTitle: "Trust and compliance",
      foundationDescription: "Everything else stands on a foundation of privacy, verified curriculum, and accessibility.",
    },
    spill: {
      eyebrow: "Games and competitions",
      title: "Students are asking for more lessons",
      lede: "Not isolated quizzes - games with real collaboration, real subject matter, and points that build up over time.",
      flagshipBadge: "All subjects",
      flagshipDescription:
        "Kahoot-style team competitions with a wheel of fortune, joker cards and reading tasks - 'Are you smarter than an 8th grader?' and THE NEWS CHALLENGE, with more than 160 questions combined.",
      statKategorier: "categories",
      statSporsmal: "questions/set",
      games: [
        { tag: "Cross-curricular", description: "Four students, each in their own role, solve a crisis together in real time - they must agree before they can move on." },
        { tag: "Norwegian", description: "Two teams duel with hidden argument cards. Expose your opponent's logical fallacies to win." },
        { tag: "Social studies", description: "Three fictional nations negotiate a climate deal. Every proposal must be confirmed by two different students before it counts." },
      ],
    },
    categories: [
      {
        eyebrow: "Assessment and feedback",
        title: "From gut feeling to documented progress",
        lede: "Assess against your own criteria, let AI suggest a draft you edit, and see each student's progress over time - not just a snapshot.",
        items: ["AI-assisted feedback per criterion", "A feedback log over time", "A half-year review and goals for student and teacher"],
      },
      {
        eyebrow: "Classroom management",
        title: "Full overview of the class, no spreadsheets",
        lede: "Seating charts, grouping and points all in one place - so the practical side of the day takes minutes, not hours.",
        items: ["Seating charts and grouping", "Points and rewards per student", "KRUTTØNNA - a live class quiz in seconds"],
      },
      {
        eyebrow: "Planning",
        title: "Share lesson plans instead of reinventing the wheel",
        lede: "Calendar, timetable and a lesson bank where colleagues share what actually works in the classroom.",
        items: ["Calendar and term dates", "Weekly timetable", "Lesson bank - share plans with colleagues"],
      },
      {
        eyebrow: "AI support",
        title: "AI as an assistant, never the decision-maker",
        lede: "Grounded in Oslo municipality's own guidelines for AI in schools - always with the teacher having the final say.",
        items: ["AI guide - Oslo municipality's guidelines in practice", "AI-suggested feedback per criterion", "The teacher always has the last word before anything is saved"],
      },
    ],
    trust: {
      eyebrow: "Trust and compliance",
      title: "Built to be used by a municipality",
      lede: "We don't pretend everything is fully certified - but here is what is actually in place, and what remains, explained honestly.",
      items: [
        {
          title: "Privacy built in, not bolted on",
          description: "AI never sees a student's full name, only a pseudonym. Students never log in to the games. Nothing is sent to a server from the Learning Portal.",
        },
        {
          title: "Real curriculum, never guessed",
          description: "All competence goals are taken directly from Norway's official curriculum portal (udir.no) and re-checked after the 2026 curriculum revision - never from memory.",
        },
        {
          title: "Built for accessibility",
          description: "Keyboard navigation, contrast and focus indicators are part of the design - a requirement under EU/EEA accessibility rules.",
        },
      ],
    },
    cta: {
      title: "Considering this for several schools?",
      lede: "See what Lærerrommet+ looks like from the school leadership's side - engagement, time saved and pedagogical grounding in one overview.",
      primary: "See the page for school leaders",
      secondary: "Get started for free",
      secondaryNote: "(page for school leaders is in Norwegian)",
    },
    footer: {
      tagline: "The digital colleague for Norwegian teachers. Built in Oslo's schools, for Oslo's schools - and Europe's classrooms.",
      produkt: "Product",
      forSkoler: "For schools",
      skoleledelse: "School leadership and municipality",
      personvern: "Privacy and compliance",
      konto: "Account",
      loggInn: "Log in",
      opprettKonto: "Create account",
      bottom: "Lærerrommet+ - built by and for teachers.",
    },
  },

  de: {
    nav: { spill: "Spiele", vurdering: "Bewertung", klasseledelse: "Klassenführung", planlegging: "Planung", ki: "KI-Unterstützung", trygghet: "Vertrauen" },
    header: { forSkoleledelsen: "Für Schulleitungen", loggInn: "Anmelden", komIGang: "Loslegen" },
    languageNote:
      "Die Oberfläche gibt es jetzt in 5 Sprachen. Die Spiele und Kompetenzziele basieren derzeit auf dem norwegischen Lehrplan (LK20) - die Anpassung an andere Lehrpläne ist der nächste Schritt, nicht bereits abgeschlossen.",
    hero: {
      eyebrow: "Gebaut in Norwegen. Bereit für Europas Klassenzimmer.",
      titleLine1: "Alles, was eine Lehrkraft braucht.",
      titleLine2: "Gesammelt. An einem Ort.",
      subtitle:
        "Bewertung, Klassenführung, Planung und drei brandneue Lernspiele, auf die sich Schülerinnen und Schüler wirklich freuen - alles auf Basis echter Kompetenzziele, nie von einer KI geraten.",
      ctaPrimary: "Kostenlos loslegen",
      ctaSecondary: "Was ist enthalten?",
      stats: [
        { value: "3", label: "neue Lernspiele" },
        { value: "160+", label: "Quizfragen" },
        { value: "4", label: "Fächer in den Spielen" },
        { value: "5", label: "verfügbare Sprachen" },
        { value: "0", label: "Kosten zum Testen" },
      ],
    },
    oversikt: {
      eyebrow: "So ist alles organisiert",
      title: "Eine Plattform. Drei Säulen. Ein Fundament.",
      lede: "Kein Haufen loser Funktionen - eine logische Struktur, aufgebaut um das, was eine Lehrkraft jeden Tag wirklich tut.",
      pillars: [
        { title: "Unterrichten", description: "Spiele und Wettbewerbe, auf die sich Schülerinnen und Schüler wirklich freuen.", chips: ["Spiele & Wettbewerbe"] },
        { title: "Bewerten & begleiten", description: "Entwicklung dokumentieren und die Klasse im Blick behalten.", chips: ["Bewertung", "Klassenführung"] },
        { title: "Planen & zusammenarbeiten", description: "Unterricht planen und dabei KI-Unterstützung erhalten.", chips: ["Planung", "KI-Unterstützung"] },
      ],
      foundationTitle: "Vertrauen und Compliance",
      foundationDescription: "Alles andere steht auf einem Fundament aus Datenschutz, geprüftem Lehrplan und Barrierefreiheit.",
    },
    spill: {
      eyebrow: "Spiele und Wettbewerbe",
      title: "Schülerinnen und Schüler wollen mehr Unterricht",
      lede: "Keine isolierten Quizze - Spiele mit echter Zusammenarbeit, echtem Lernstoff und Punkten, die sich über die Zeit aufbauen.",
      flagshipBadge: "Alle Fächer",
      flagshipDescription:
        "Teamwettbewerbe im Kahoot-Stil mit Glücksrad, Jokerkarten und Lesetexten - «Bist du schlauer als ein Achtklässler?» und die NACHRICHTEN-CHALLENGE, mit zusammen über 160 Fragen.",
      statKategorier: "Kategorien",
      statSporsmal: "Fragen/Set",
      games: [
        { tag: "Fächerübergreifend", description: "Vier Schülerinnen und Schüler lösen in Echtzeit gemeinsam eine Krise, jeder in einer eigenen Rolle - sie müssen sich einigen, bevor es weitergeht." },
        { tag: "Norwegisch", description: "Zwei Teams duellieren sich mit verdeckten Argumentkarten. Entlarve die Fehlschlüsse des Gegners, um zu gewinnen." },
        { tag: "Gesellschaftskunde", description: "Drei fiktive Nationen verhandeln ein Klimaabkommen. Jeder Vorschlag muss von zwei verschiedenen Schülerinnen oder Schülern bestätigt werden, bevor er zählt." },
      ],
    },
    categories: [
      {
        eyebrow: "Bewertung und Feedback",
        title: "Vom Bauchgefühl zur dokumentierten Entwicklung",
        lede: "Bewerte nach eigenen Kriterien, lass dir von der KI einen Entwurf vorschlagen, den du bearbeitest, und verfolge die Entwicklung jedes Schülers über die Zeit - nicht nur eine Momentaufnahme.",
        items: ["KI-Vorschläge zum Feedback je Kriterium", "Feedback-Verlauf über die Zeit", "Halbjahresrückblick und Ziele für Schüler und Lehrkraft"],
      },
      {
        eyebrow: "Klassenführung",
        title: "Voller Überblick über die Klasse, ganz ohne Excel",
        lede: "Sitzplan, Gruppeneinteilung und Punkte an einem Ort - damit der Alltag Minuten statt Stunden kostet.",
        items: ["Sitzplan und Gruppeneinteilung", "Punkte und Belohnungen je Schüler", "KRUTTØNNA - Live-Klassenquiz in Sekunden"],
      },
      {
        eyebrow: "Planung",
        title: "Unterrichtsideen teilen, statt das Rad neu zu erfinden",
        lede: "Kalender, Stundenplan und eine Ideenbank, in der Kolleginnen und Kollegen teilen, was im Unterricht wirklich funktioniert.",
        items: ["Kalender und Termine", "Wochenstundenplan", "Ideenbank - Unterrichtsentwürfe mit Kolleginnen und Kollegen teilen"],
      },
      {
        eyebrow: "KI-Unterstützung",
        title: "KI als Assistentin, niemals als Entscheiderin",
        lede: "Basierend auf den eigenen Leitlinien der Stadt Oslo für KI in der Schule - und immer mit der Lehrkraft als letzter Instanz.",
        items: ["KI-Leitfaden - die Leitlinien der Stadt Oslo in der Praxis", "KI-Vorschläge zur Bewertung je Kriterium", "Die Lehrkraft hat immer das letzte Wort, bevor etwas gespeichert wird"],
      },
    ],
    trust: {
      eyebrow: "Vertrauen und Compliance",
      title: "Gebaut für den Einsatz in einer Kommune",
      lede: "Wir tun nicht so, als sei alles fertig zertifiziert - aber hier ist, was tatsächlich vorhanden ist, und was noch fehlt, ehrlich erklärt.",
      items: [
        {
          title: "Datenschutz eingebaut, nicht nachträglich angeklebt",
          description: "Die KI sieht nie den vollen Namen eines Schülers, nur ein Pseudonym. Schülerinnen und Schüler melden sich nie in den Spielen an. Vom Lernportal wird nichts an einen Server gesendet.",
        },
        {
          title: "Echter Lehrplan, nicht geraten",
          description: "Alle Kompetenzziele stammen direkt aus Norwegens offiziellem Lehrplanportal (udir.no) und wurden nach der Lehrplanreform 2026 neu geprüft - nie aus dem Gedächtnis.",
        },
        {
          title: "Gebaut für Barrierefreiheit",
          description: "Tastaturnavigation, Kontrast und Fokusanzeigen sind Teil des Designs - eine Anforderung der EU/EWR-Vorschriften zur Barrierefreiheit.",
        },
      ],
    },
    cta: {
      title: "Erwägen Sie dies für mehrere Schulen?",
      lede: "Sehen Sie, wie Lærerrommet+ aus Sicht der Schulleitung aussieht - Engagement, Zeitersparnis und pädagogische Fundierung in einer Übersicht.",
      primary: "Zur Seite für Schulleitungen",
      secondary: "Kostenlos loslegen",
      secondaryNote: "(Seite für Schulleitungen ist auf Norwegisch)",
    },
    footer: {
      tagline: "Die digitale Kollegin für norwegische Lehrkräfte. Gebaut in Oslos Schulen, für Oslos Schulen - und Europas Klassenzimmer.",
      produkt: "Produkt",
      forSkoler: "Für Schulen",
      skoleledelse: "Schulleitung und Kommune",
      personvern: "Datenschutz und Compliance",
      konto: "Konto",
      loggInn: "Anmelden",
      opprettKonto: "Konto erstellen",
      bottom: "Lærerrommet+ - gebaut von und für Lehrkräfte.",
    },
  },

  fr: {
    nav: { spill: "Jeux", vurdering: "Évaluation", klasseledelse: "Gestion de classe", planlegging: "Planification", ki: "Assistance IA", trygghet: "Confiance" },
    header: { forSkoleledelsen: "Pour les directions d'école", loggInn: "Connexion", komIGang: "Commencer" },
    languageNote:
      "L'interface est désormais disponible en 5 langues. Les jeux et les objectifs de compétences reposent aujourd'hui sur le programme scolaire norvégien (LK20) - l'adaptation aux programmes d'autres pays est la prochaine étape, pas un acquis.",
    hero: {
      eyebrow: "Conçu en Norvège. Prêt pour les salles de classe d'Europe.",
      titleLine1: "Tout ce dont un enseignant a besoin.",
      titleLine2: "Réuni. En un seul endroit.",
      subtitle:
        "Évaluation, gestion de classe, planification et trois tout nouveaux jeux pédagogiques que les élèves attendent avec impatience - le tout ancré dans de vrais objectifs de compétences, jamais devinés par une IA.",
      ctaPrimary: "Commencer gratuitement",
      ctaSecondary: "Voir ce qui est inclus",
      stats: [
        { value: "3", label: "nouveaux jeux pédagogiques" },
        { value: "160+", label: "questions de quiz" },
        { value: "4", label: "matières couvertes par les jeux" },
        { value: "5", label: "langues disponibles" },
        { value: "0", label: "coût pour essayer" },
      ],
    },
    oversikt: {
      eyebrow: "Comment tout est organisé",
      title: "Une plateforme. Trois piliers. Un socle.",
      lede: "Pas un tas de fonctionnalités éparses - une structure logique construite autour de ce qu'un enseignant fait réellement chaque jour.",
      pillars: [
        { title: "Enseigner", description: "Des jeux et des concours que les élèves attendent vraiment avec impatience.", chips: ["Jeux et concours"] },
        { title: "Évaluer et suivre", description: "Documenter les progrès et garder une vue d'ensemble de la classe.", chips: ["Évaluation", "Gestion de classe"] },
        { title: "Planifier et collaborer", description: "Planifier les cours et bénéficier du soutien de l'IA en chemin.", chips: ["Planification", "Assistance IA"] },
      ],
      foundationTitle: "Confiance et conformité",
      foundationDescription: "Tout le reste repose sur un socle de protection des données, de programme vérifié et d'accessibilité.",
    },
    spill: {
      eyebrow: "Jeux et concours",
      title: "Les élèves réclament plus de cours",
      lede: "Pas de simples quiz isolés - des jeux avec une vraie collaboration, de vraies matières, et des points qui s'accumulent dans le temps.",
      flagshipBadge: "Toutes matières",
      flagshipDescription:
        "Des concours d'équipe façon Kahoot avec roue de la fortune, cartes joker et textes de lecture - « Es-tu plus malin qu'un élève de 3e ? » et le DÉFI DE L'ACTUALITÉ, avec plus de 160 questions au total.",
      statKategorier: "catégories",
      statSporsmal: "questions/série",
      games: [
        { tag: "Interdisciplinaire", description: "Quatre élèves, chacun dans son propre rôle, résolvent ensemble une crise en temps réel - ils doivent se mettre d'accord avant de pouvoir avancer." },
        { tag: "Norvégien", description: "Deux équipes s'affrontent avec des cartes d'arguments cachées. Démasquez les erreurs de raisonnement de l'adversaire pour gagner." },
        { tag: "Sciences sociales", description: "Trois nations fictives négocient un accord climatique. Chaque proposition doit être confirmée par deux élèves différents avant de compter." },
      ],
    },
    categories: [
      {
        eyebrow: "Évaluation et retour",
        title: "De l'intuition à une progression documentée",
        lede: "Évaluez selon vos propres critères, laissez l'IA proposer un brouillon que vous modifiez, et suivez la progression de chaque élève dans le temps - pas seulement un instantané.",
        items: ["Retour assisté par IA, critère par critère", "Un journal de suivi dans le temps", "Un bilan semestriel et des objectifs pour l'élève et l'enseignant"],
      },
      {
        eyebrow: "Gestion de classe",
        title: "Une vue d'ensemble complète de la classe, sans tableur",
        lede: "Plan de classe, répartition en groupes et points réunis en un seul endroit - pour que le quotidien pratique prenne des minutes, pas des heures.",
        items: ["Plan de classe et répartition en groupes", "Points et récompenses par élève", "KRUTTØNNA - un quiz de classe en direct en quelques secondes"],
      },
      {
        eyebrow: "Planification",
        title: "Partager des séquences plutôt que réinventer la roue",
        lede: "Calendrier, emploi du temps et une banque de séquences où les collègues partagent ce qui fonctionne vraiment en classe.",
        items: ["Calendrier et dates du trimestre", "Emploi du temps hebdomadaire", "Banque de séquences - partagez vos cours avec vos collègues"],
      },
      {
        eyebrow: "Assistance IA",
        title: "L'IA comme assistante, jamais comme décideuse",
        lede: "Ancré dans les propres lignes directrices de la ville d'Oslo sur l'IA à l'école - et toujours avec l'enseignant qui a le dernier mot.",
        items: ["Le guide IA - les lignes directrices d'Oslo en pratique", "Suggestions de l'IA pour l'évaluation, critère par critère", "L'enseignant a toujours le dernier mot avant tout enregistrement"],
      },
    ],
    trust: {
      eyebrow: "Confiance et conformité",
      title: "Conçu pour être utilisé par une collectivité",
      lede: "Nous ne prétendons pas que tout est déjà certifié - voici honnêtement ce qui est réellement en place, et ce qu'il reste à faire.",
      items: [
        {
          title: "Protection des données intégrée, pas ajoutée après coup",
          description: "L'IA ne voit jamais le nom complet d'un élève, seulement un pseudonyme. Les élèves ne se connectent jamais aux jeux. Rien n'est envoyé à un serveur depuis le portail d'apprentissage.",
        },
        {
          title: "Un vrai programme scolaire, jamais deviné",
          description: "Tous les objectifs de compétences proviennent directement du portail officiel du programme norvégien (udir.no) et ont été revérifiés après la réforme du programme de 2026 - jamais de mémoire.",
        },
        {
          title: "Conçu pour l'accessibilité",
          description: "Navigation au clavier, contraste et indicateurs de focus font partie du design - une exigence des règles d'accessibilité de l'UE/EEE.",
        },
      ],
    },
    cta: {
      title: "Vous envisagez cela pour plusieurs écoles ?",
      lede: "Découvrez à quoi ressemble Lærerrommet+ du point de vue de la direction d'école - engagement, temps gagné et ancrage pédagogique réunis en une seule vue.",
      primary: "Voir la page pour les directions d'école",
      secondary: "Commencer gratuitement",
      secondaryNote: "(page pour les directions d'école en norvégien)",
    },
    footer: {
      tagline: "La collègue numérique des enseignants norvégiens. Conçu dans les écoles d'Oslo, pour les écoles d'Oslo - et les salles de classe d'Europe.",
      produkt: "Produit",
      forSkoler: "Pour les écoles",
      skoleledelse: "Direction d'école et collectivité",
      personvern: "Confidentialité et conformité",
      konto: "Compte",
      loggInn: "Connexion",
      opprettKonto: "Créer un compte",
      bottom: "Lærerrommet+ - conçu par et pour des enseignants.",
    },
  },

  es: {
    nav: { spill: "Juegos", vurdering: "Evaluación", klasseledelse: "Gestión del aula", planlegging: "Planificación", ki: "Apoyo de IA", trygghet: "Confianza" },
    header: { forSkoleledelsen: "Para equipos directivos", loggInn: "Iniciar sesión", komIGang: "Empezar" },
    languageNote:
      "La interfaz ya está disponible en 5 idiomas. Los juegos y los objetivos de competencias se basan hoy en el currículo nacional de Noruega (LK20) - adaptarlo a los currículos de otros países es el siguiente paso, no algo ya terminado.",
    hero: {
      eyebrow: "Creado en Noruega. Listo para las aulas de Europa.",
      titleLine1: "Todo lo que un docente necesita.",
      titleLine2: "Reunido. En un solo lugar.",
      subtitle:
        "Evaluación, gestión del aula, planificación y tres juegos educativos totalmente nuevos que el alumnado espera con ganas - todo basado en objetivos de competencias reales, nunca inventados por una IA.",
      ctaPrimary: "Empezar gratis",
      ctaSecondary: "Ver qué incluye",
      stats: [
        { value: "3", label: "nuevos juegos educativos" },
        { value: "160+", label: "preguntas de concurso" },
        { value: "4", label: "asignaturas cubiertas por los juegos" },
        { value: "5", label: "idiomas disponibles" },
        { value: "0", label: "coste para probarlo" },
      ],
    },
    oversikt: {
      eyebrow: "Así está organizado todo",
      title: "Una plataforma. Tres pilares. Una base.",
      lede: "No es un montón de funciones sueltas, sino una estructura lógica construida en torno a lo que un docente hace de verdad cada día.",
      pillars: [
        { title: "Enseñar", description: "Juegos y concursos que el alumnado realmente espera con ganas.", chips: ["Juegos y concursos"] },
        { title: "Evaluar y hacer seguimiento", description: "Documentar el progreso y mantener una visión general del aula.", chips: ["Evaluación", "Gestión del aula"] },
        { title: "Planificar y colaborar", description: "Planificar las clases y contar con apoyo de la IA en el camino.", chips: ["Planificación", "Apoyo de IA"] },
      ],
      foundationTitle: "Confianza y cumplimiento",
      foundationDescription: "Todo lo demás se apoya en una base de privacidad, currículo verificado y accesibilidad.",
    },
    spill: {
      eyebrow: "Juegos y concursos",
      title: "El alumnado pide más clases",
      lede: "No son cuestionarios aislados, sino juegos con colaboración real, contenido real y puntos que se acumulan con el tiempo.",
      flagshipBadge: "Todas las asignaturas",
      flagshipDescription:
        "Concursos por equipos al estilo Kahoot con ruleta de la fortuna, cartas comodín y textos de lectura - «¿Eres más listo que un alumno de 3º de ESO?» y EL RETO DE LAS NOTICIAS, con más de 160 preguntas en total.",
      statKategorier: "categorías",
      statSporsmal: "preguntas/set",
      games: [
        { tag: "Interdisciplinar", description: "Cuatro alumnos, cada uno en su propio rol, resuelven juntos una crisis en tiempo real - deben ponerse de acuerdo antes de poder avanzar." },
        { tag: "Noruego", description: "Dos equipos se enfrentan con cartas de argumentos ocultas. Descubre las falacias del rival para ganar." },
        { tag: "Ciencias sociales", description: "Tres naciones ficticias negocian un acuerdo climático. Cada propuesta debe ser confirmada por dos alumnos distintos antes de contar." },
      ],
    },
    categories: [
      {
        eyebrow: "Evaluación y retroalimentación",
        title: "De la intuición al progreso documentado",
        lede: "Evalúa según tus propios criterios, deja que la IA proponga un borrador que tú editas, y observa el progreso de cada alumno a lo largo del tiempo - no solo una foto fija.",
        items: ["Retroalimentación asistida por IA por criterio", "Un registro de seguimiento a lo largo del tiempo", "Un balance semestral y objetivos para alumno y docente"],
      },
      {
        eyebrow: "Gestión del aula",
        title: "Visión completa del aula, sin hojas de cálculo",
        lede: "Plano del aula, agrupaciones y puntos reunidos en un solo lugar - para que lo práctico del día a día lleve minutos, no horas.",
        items: ["Plano del aula y agrupaciones", "Puntos y recompensas por alumno", "KRUTTØNNA - un concurso de clase en directo en segundos"],
      },
      {
        eyebrow: "Planificación",
        title: "Comparte programaciones en lugar de reinventar la rueda",
        lede: "Calendario, horario y un banco de programaciones donde el profesorado comparte lo que de verdad funciona en el aula.",
        items: ["Calendario y fechas del trimestre", "Horario semanal", "Banco de programaciones - comparte tus clases con el profesorado"],
      },
      {
        eyebrow: "Apoyo de IA",
        title: "La IA como asistente, nunca como quien decide",
        lede: "Basado en las propias directrices del municipio de Oslo sobre IA en la escuela - y siempre con el docente teniendo la última palabra.",
        items: ["La guía de IA - las directrices de Oslo en la práctica", "Sugerencias de la IA para la evaluación por criterio", "El docente siempre tiene la última palabra antes de guardar nada"],
      },
    ],
    trust: {
      eyebrow: "Confianza y cumplimiento",
      title: "Creado para poder usarse en un municipio",
      lede: "No fingimos que todo esté ya certificado - esto es, explicado con honestidad, lo que realmente está listo y lo que queda por hacer.",
      items: [
        {
          title: "Privacidad integrada, no añadida después",
          description: "La IA nunca ve el nombre completo de un alumno, solo un seudónimo. El alumnado nunca inicia sesión en los juegos. El Portal de Aprendizaje no envía nada a ningún servidor.",
        },
        {
          title: "Currículo real, nunca inventado",
          description: "Todos los objetivos de competencias se toman directamente del portal curricular oficial de Noruega (udir.no) y se revisaron de nuevo tras la reforma curricular de 2026 - nunca de memoria.",
        },
        {
          title: "Diseñado para la accesibilidad",
          description: "La navegación por teclado, el contraste y los indicadores de foco forman parte del diseño - un requisito de la normativa de accesibilidad de la UE/EEE.",
        },
      ],
    },
    cta: {
      title: "¿Lo están valorando para varios centros?",
      lede: "Vea cómo se ve Lærerrommet+ desde el punto de vista del equipo directivo - participación, tiempo ahorrado y base pedagógica reunidos en una sola vista.",
      primary: "Ver la página para equipos directivos",
      secondary: "Empezar gratis",
      secondaryNote: "(página para equipos directivos en noruego)",
    },
    footer: {
      tagline: "La colega digital del profesorado noruego. Creada en los colegios de Oslo, para los colegios de Oslo - y las aulas de Europa.",
      produkt: "Producto",
      forSkoler: "Para centros educativos",
      skoleledelse: "Dirección y municipio",
      personvern: "Privacidad y cumplimiento",
      konto: "Cuenta",
      loggInn: "Iniciar sesión",
      opprettKonto: "Crear cuenta",
      bottom: "Lærerrommet+ - creado por y para docentes.",
    },
  },
};
