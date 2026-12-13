import Link from "next/link";
import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import {
  Sparkles,
  NotebookPen,
  UserRound,
  Trophy,
  Network,
  Swords,
  Globe2,
  ClipboardCheck,
  LayoutGrid,
  CalendarDays,
  ShieldCheck,
  Accessibility,
  GraduationCap,
  ArrowRight,
  CheckCircle2,
  Building2,
} from "lucide-react";
import { authOptions } from "@/lib/auth";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";

const GAMES = [
  {
    icon: Network,
    title: "Nettverket",
    tag: "Tverrfaglig",
    description:
      "Fire elever i hver sin rolle løser en krise sammen i sanntid - må bli enige før de kan gå videre.",
  },
  {
    icon: Swords,
    title: "Retorikkduellen",
    tag: "Norsk",
    description:
      "To lag duellerer med skjulte argumentkort. Avslør motstanderens feilslutninger for å vinne.",
  },
  {
    icon: Globe2,
    title: "Forhandlingsbordet",
    tag: "Samfunnsfag",
    description:
      "Tre fiktive nasjoner forhandler en klimaavtale. Hvert forslag må bekreftes av to ulike elever før det teller.",
  },
  {
    icon: Trophy,
    title: "Læringsportalen",
    tag: "Alle fag",
    description:
      "Kahoot-stil lagkonkurranser med skjebnehjul, joker og leseoppgaver - «Er du smartere enn en 8.-klassing?» og flere.",
  },
];

const TOOL_GROUPS = [
  {
    title: "Vurdering og tilbakemelding",
    icon: ClipboardCheck,
    items: ["Vurdering med KI-forslag per kriterium", "Tilbakemeldingslogg over tid", "Mål for elev og lærer"],
  },
  {
    title: "Klasseledelse",
    icon: LayoutGrid,
    items: ["Klassekart og gruppefordeling", "Poeng og premiering", "KRUTTØNNA (live klassequiz)"],
  },
  {
    title: "Planlegging",
    icon: CalendarDays,
    items: ["Kalender og terminliste", "Timeplan", "Undervisningsbanken (del opplegg med kolleger)"],
  },
  {
    title: "KI-støtte",
    icon: Sparkles,
    items: ["KI-veilederen (Oslo kommunes retningslinjer)", "KI-forslag til vurdering", "Alltid lærerens siste ord"],
  },
];

const TRUST = [
  {
    icon: ShieldCheck,
    title: "Personvern innebygd, ikke påklistret",
    description:
      "KI ser aldri fullt elevnavn, bare et pseudonym. Elever logger aldri inn i spillene. Ingenting sendes til en server fra Læringsportalen.",
  },
  {
    icon: GraduationCap,
    title: "Ekte læreplan, ikke gjettet",
    description:
      "Alle kompetansemål er hentet direkte fra udir.no og sjekket på nytt etter læreplanrevisjonen i 2026 - aldri fra hukommelse.",
  },
  {
    icon: Accessibility,
    title: "Bygget for universell utforming",
    description:
      "Tastaturnavigasjon, kontrast og fokusindikatorer er en del av designet - et lovkrav for digitale verktøy i offentlig sektor.",
  },
];

export default async function LandingPage() {
  const session = await getServerSession(authOptions);
  if (session?.user) {
    redirect("/dashboard");
  }

  return (
    <div className="flex min-h-screen flex-col">
      <header className="border-b border-line">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6">
          <div className="flex items-center gap-2 font-semibold text-foreground">
            <span className="flex h-8 w-8 items-center justify-center rounded-button bg-primary text-sm font-bold text-white">
              L
            </span>
            Lærerrommet<span className="text-primary">+</span>
          </div>
          <div className="flex items-center gap-2">
            <Link href="/skoleledelse" className="hidden sm:block">
              <Button variant="ghost" size="sm">
                For skoleledelsen
              </Button>
            </Link>
            <Link href="/login">
              <Button variant="secondary" size="sm">
                Logg inn
              </Button>
            </Link>
            <Link href="/register">
              <Button size="sm">Kom i gang</Button>
            </Link>
          </div>
        </div>
      </header>

      <main className="flex flex-1 flex-col">
        {/* HERO */}
        <section className="relative overflow-hidden border-b border-line bg-gradient-to-b from-primary/5 via-background to-background">
          <div className="mx-auto flex w-full max-w-4xl flex-col items-center px-4 py-20 text-center sm:px-6 sm:py-28">
            <Badge variant="primary" className="mb-5">
              Bygget i Osloskolen, for Osloskolen
            </Badge>
            <h1 className="text-4xl font-bold tracking-tight text-foreground sm:text-6xl">
              Alt en lærer trenger.
              <br />
              <span className="text-primary">Samlet. Ett sted.</span>
            </h1>
            <p className="mt-6 max-w-2xl text-lg text-foreground/70">
              Vurdering, klasseledelse, planlegging og tre helt nye læringsspill elevene faktisk gleder
              seg til - alt forankret i ekte kompetansemål fra LK20, ikke gjettet av en KI.
            </p>
            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
              <Link href="/register">
                <Button size="lg">
                  Kom i gang gratis <ArrowRight size={16} />
                </Button>
              </Link>
              <a href="#alt-samlet">
                <Button variant="secondary" size="lg">
                  Se hva som er inkludert
                </Button>
              </a>
            </div>
            <div className="mt-14 grid w-full grid-cols-2 gap-4 sm:grid-cols-4">
              {[
                ["3", "nye læringsspill"],
                ["160+", "konkurransespørsmål"],
                ["4", "fag dekket av spillene"],
                ["0", "kr for å prøve"],
              ].map(([n, label]) => (
                <div key={label} className="rounded-card border border-line bg-background px-3 py-4">
                  <p className="text-2xl font-bold text-primary">{n}</p>
                  <p className="text-xs text-foreground/60">{label}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* WHY */}
        <section className="py-16">
          <div className="mx-auto max-w-2xl px-4 text-center sm:px-6">
            <h2 className="text-2xl font-bold text-foreground">Hvorfor Lærerrommet+?</h2>
            <p className="mt-4 text-foreground/70">
              Lærerhverdagen er full av gode intensjoner og for lite tid - dokumentasjon, rapportering
              og separate verktøy som ikke snakker sammen. Lærerrommet+ samler det en lærer faktisk
              trenger i løpet av en dag, slik at tiden går til elevene og kollegene, ikke til å lete
              etter riktig fane.
            </p>
          </div>
        </section>

        {/* GAMES */}
        <section id="alt-samlet" className="border-t border-line bg-background-subtle py-16">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="mx-auto max-w-2xl text-center">
              <h2 className="text-2xl font-bold text-foreground">Spill og konkurranser elevene gleder seg til</h2>
              <p className="mt-3 text-foreground/70">
                Ikke isolerte quizer - spill med ekte samarbeid, ekte fagstoff, og poeng som bygger seg
                opp over tid.
              </p>
            </div>
            <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {GAMES.map(({ icon: Icon, title, tag, description }) => (
                <Card key={title} className="flex flex-col">
                  <span className="flex h-11 w-11 items-center justify-center rounded-button bg-primary/10 text-primary">
                    <Icon size={20} />
                  </span>
                  <Badge variant="neutral" className="mt-4 w-fit">
                    {tag}
                  </Badge>
                  <h3 className="mt-2 font-semibold text-foreground">{title}</h3>
                  <p className="mt-1 text-sm text-foreground/60">{description}</p>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* TOOLS */}
        <section className="py-16">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="mx-auto max-w-2xl text-center">
              <h2 className="text-2xl font-bold text-foreground">Og alt det andre en lærerhverdag krever</h2>
            </div>
            <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {TOOL_GROUPS.map(({ icon: Icon, title, items }) => (
                <Card key={title}>
                  <span className="flex h-11 w-11 items-center justify-center rounded-button bg-secondary/10 text-secondary">
                    <Icon size={20} />
                  </span>
                  <h3 className="mt-4 font-semibold text-foreground">{title}</h3>
                  <ul className="mt-2 flex flex-col gap-1.5">
                    {items.map((item) => (
                      <li key={item} className="flex items-start gap-1.5 text-sm text-foreground/60">
                        <CheckCircle2 size={14} className="mt-0.5 shrink-0 text-secondary" />
                        {item}
                      </li>
                    ))}
                  </ul>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* TRUST / PERSONVERN */}
        <section className="border-t border-line bg-background-subtle py-16">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="mx-auto max-w-2xl text-center">
              <h2 className="text-2xl font-bold text-foreground">Bygget for å kunne brukes i en kommune</h2>
              <p className="mt-3 text-foreground/70">
                Vi later ikke som alt er ferdig sertifisert - men dette er hva som faktisk er på plass,
                og hva som gjenstår, ærlig forklart.
              </p>
            </div>
            <div className="mt-10 grid gap-5 sm:grid-cols-3">
              {TRUST.map(({ icon: Icon, title, description }) => (
                <Card key={title}>
                  <span className="flex h-11 w-11 items-center justify-center rounded-button bg-primary/10 text-primary">
                    <Icon size={20} />
                  </span>
                  <h3 className="mt-4 font-semibold text-foreground">{title}</h3>
                  <p className="mt-1 text-sm text-foreground/60">{description}</p>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* SKOLELEDELSE CTA */}
        <section className="py-16">
          <div className="mx-auto max-w-4xl px-4 sm:px-6">
            <Card className="flex flex-col items-center gap-4 border-primary/20 bg-primary/5 p-8 text-center sm:p-10">
              <span className="flex h-12 w-12 items-center justify-center rounded-button bg-primary text-white">
                <Building2 size={22} />
              </span>
              <h2 className="text-2xl font-bold text-foreground">Vurderer dere dette for flere skoler?</h2>
              <p className="max-w-xl text-foreground/70">
                Se hvordan Lærerrommet+ ser ut fra skoleledelsens side - engasjement, tidsbruk og
                pedagogisk forankring samlet i ett overblikk.
              </p>
              <Link href="/skoleledelse">
                <Button size="lg">
                  Se siden for skoleledelsen <ArrowRight size={16} />
                </Button>
              </Link>
            </Card>
          </div>
        </section>

        {/* ORIGINAL FEATURES (kept) */}
        <section className="border-t border-line py-16">
          <div className="mx-auto grid max-w-5xl gap-6 px-4 sm:grid-cols-3 sm:px-6">
            {[
              { icon: Sparkles, title: "KI-veilederen", description: "Trygg, praktisk veiledning om KI-bruk i skolen — basert på Oslo kommunes retningslinjer." },
              { icon: NotebookPen, title: "Tilbakemeldingslogg", description: "Hold styr på styrker og utviklingsområder for elevene dine over tid, med KI-støtte til øvingsoppdrag og oppsummeringer." },
              { icon: UserRound, title: "Faglig fellesskap", description: "Del erfaringer med kolleger, foreslå og stem på nye funksjoner, og reflekter over din egen praksis." },
            ].map(({ icon: Icon, title, description }) => (
              <Card key={title}>
                <span className="flex h-11 w-11 items-center justify-center rounded-button bg-primary/10 text-primary">
                  <Icon size={20} />
                </span>
                <h2 className="mt-4 font-semibold text-foreground">{title}</h2>
                <p className="mt-1 text-sm text-foreground/60">{description}</p>
              </Card>
            ))}
          </div>
        </section>
      </main>

      <footer className="border-t border-line py-8">
        <div className="mx-auto flex max-w-5xl flex-col items-center gap-2 px-4 text-center sm:px-6">
          <div className="flex items-center gap-2 font-semibold text-foreground">
            <span className="flex h-6 w-6 items-center justify-center rounded-button bg-primary text-xs font-bold text-white">
              L
            </span>
            Lærerrommet+
          </div>
          <p className="text-xs text-foreground/40">
            Den digitale kollegaen for norske lærere.
          </p>
        </div>
      </footer>
    </div>
  );
}
