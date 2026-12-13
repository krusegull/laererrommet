import Link from "next/link";
import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import type { ElementType } from "react";
import {
  Sparkles,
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
  Gamepad2,
} from "lucide-react";
import { authOptions } from "@/lib/auth";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";

const NAV = [
  { href: "#spill", label: "Spill", icon: Gamepad2 },
  { href: "#vurdering", label: "Vurdering", icon: ClipboardCheck },
  { href: "#klasseledelse", label: "Klasseledelse", icon: LayoutGrid },
  { href: "#planlegging", label: "Planlegging", icon: CalendarDays },
  { href: "#ki", label: "KI-støtte", icon: Sparkles },
  { href: "#trygghet", label: "Trygghet", icon: ShieldCheck },
];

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
];

const CATEGORIES: {
  id: string;
  number: string;
  icon: ElementType;
  eyebrow: string;
  title: string;
  lede: string;
  items: string[];
}[] = [
  {
    id: "vurdering",
    number: "02",
    icon: ClipboardCheck,
    eyebrow: "Vurdering og tilbakemelding",
    title: "Fra magefølelse til dokumentert utvikling",
    lede: "Vurder mot egne kriterier, la KI foreslå et utkast du redigerer, og se utviklingen til hver elev over tid - ikke bare et øyeblikksbilde.",
    items: ["Vurdering med KI-forslag per kriterium", "Tilbakemeldingslogg over tid", "Halvårlig tilbakeblikk og mål for elev og lærer"],
  },
  {
    id: "klasseledelse",
    number: "03",
    icon: LayoutGrid,
    eyebrow: "Klasseledelse",
    title: "Full oversikt over klassen, uten regneark",
    lede: "Klassekart, gruppefordeling og poeng samlet ett sted - så den praktiske hverdagen tar minutter, ikke timer.",
    items: ["Klassekart og gruppefordeling", "Poeng og premiering per elev", "KRUTTØNNA - live klassequiz på sekunder"],
  },
  {
    id: "planlegging",
    number: "04",
    icon: CalendarDays,
    eyebrow: "Planlegging",
    title: "Del opplegg i stedet for å finne opp hjulet på nytt",
    lede: "Kalender, timeplan og en undervisningsbank der kolleger deler det som faktisk fungerer i klasserommet.",
    items: ["Kalender og terminliste", "Timeplan for uken", "Undervisningsbanken - del opplegg med kolleger"],
  },
  {
    id: "ki",
    number: "05",
    icon: Sparkles,
    eyebrow: "KI-støtte",
    title: "KI som assistent, aldri som beslutningstaker",
    lede: "Forankret i Oslo kommunes egne retningslinjer for KI i skolen - og alltid med læreren som siste godkjenner.",
    items: ["KI-veilederen - Oslo kommunes retningslinjer i praksis", "KI-forslag til vurdering per kriterium", "Alltid lærerens siste ord før noe lagres"],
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

function SectionHeader({
  number,
  icon: Icon,
  eyebrow,
  title,
  lede,
}: {
  number: string;
  icon: ElementType;
  eyebrow: string;
  title: string;
  lede: string;
}) {
  return (
    <div className="relative mx-auto max-w-3xl px-4 text-center sm:px-6">
      <span
        aria-hidden
        className="pointer-events-none absolute left-1/2 top-1/2 -z-10 -translate-x-1/2 -translate-y-1/2 select-none text-[9rem] font-black leading-none text-foreground/[0.04] sm:text-[12rem]"
      >
        {number}
      </span>
      <div className="flex items-center justify-center gap-2">
        <span className="flex h-9 w-9 items-center justify-center rounded-button bg-primary/10 text-primary">
          <Icon size={18} />
        </span>
        <Badge variant="primary">{eyebrow}</Badge>
      </div>
      <h2 className="mt-4 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">{title}</h2>
      <p className="mt-3 text-foreground/70">{lede}</p>
    </div>
  );
}

function ItemCard({ item }: { item: string }) {
  return (
    <Card className="flex items-start gap-3">
      <CheckCircle2 size={18} className="mt-0.5 shrink-0 text-secondary" />
      <span className="text-sm font-medium text-foreground">{item}</span>
    </Card>
  );
}

export default async function LandingPage() {
  const session = await getServerSession(authOptions);
  if (session?.user) {
    redirect("/dashboard");
  }

  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-40 border-b border-line bg-background/85 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6">
          <div className="flex items-center gap-2 font-semibold text-foreground">
            <span className="flex h-8 w-8 items-center justify-center rounded-button bg-primary text-sm font-bold text-white">
              L
            </span>
            Lærerrommet<span className="text-primary">+</span>
          </div>
          <nav className="hidden items-center gap-0.5 xl:flex">
            {NAV.map(({ href, label }) => (
              <a
                key={href}
                href={href}
                className="whitespace-nowrap rounded-button px-2.5 py-2 text-sm font-medium text-foreground/60 transition-colors hover:bg-background-subtle hover:text-foreground"
              >
                {label}
              </a>
            ))}
          </nav>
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
        <section className="relative overflow-hidden border-b border-line">
          <div
            aria-hidden
            className="absolute inset-0 -z-10"
            style={{
              backgroundImage:
                "linear-gradient(var(--color-line) 1px, transparent 1px), linear-gradient(90deg, var(--color-line) 1px, transparent 1px)",
              backgroundSize: "56px 56px",
              maskImage: "radial-gradient(ellipse 70% 60% at 50% 0%, black 0%, transparent 75%)",
              WebkitMaskImage: "radial-gradient(ellipse 70% 60% at 50% 0%, black 0%, transparent 75%)",
              opacity: 0.6,
            }}
          />
          <div
            aria-hidden
            className="absolute -top-40 left-1/2 -z-10 h-[520px] w-[820px] -translate-x-1/2 rounded-full bg-primary/15 blur-3xl"
          />

          <div className="mx-auto grid w-full max-w-6xl gap-12 px-4 py-20 sm:px-6 sm:py-28 lg:grid-cols-[1.08fr_0.92fr] lg:items-center">
            <div className="flex flex-col items-center text-center lg:items-start lg:text-left">
              <Badge variant="primary">Bygget i Osloskolen, for Osloskolen</Badge>
              <h1 className="mt-5 text-4xl font-black tracking-tight text-foreground sm:text-6xl lg:text-[3.75rem] lg:leading-[1.05]">
                Alt en lærer trenger.{" "}
                <span className="bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
                  Samlet. Ett sted.
                </span>
              </h1>
              <p className="mt-6 max-w-xl text-lg text-foreground/70">
                Vurdering, klasseledelse, planlegging og tre helt nye læringsspill elevene faktisk
                gleder seg til - alt forankret i ekte kompetansemål fra LK20, ikke gjettet av en KI.
              </p>
              <div className="mt-9 flex flex-col gap-3 sm:flex-row">
                <Link href="/register">
                  <Button size="lg">
                    Kom i gang gratis <ArrowRight size={16} />
                  </Button>
                </Link>
                <a href="#spill">
                  <Button variant="secondary" size="lg">
                    Se hva som er inkludert
                  </Button>
                </a>
              </div>

              <div className="mt-12 grid w-full grid-cols-2 divide-y divide-line rounded-card border border-line bg-background/80 shadow-card sm:grid-cols-4 sm:divide-x sm:divide-y-0">
                {[
                  ["3", "nye læringsspill"],
                  ["160+", "konkurransespørsmål"],
                  ["4", "fag dekket av spillene"],
                  ["0", "kr for å prøve"],
                ].map(([n, label]) => (
                  <div key={label} className="px-4 py-4 text-center sm:text-left">
                    <p className="text-2xl font-bold text-primary">{n}</p>
                    <p className="text-xs text-foreground/60">{label}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Decorative floating preview cluster */}
            <div aria-hidden className="relative hidden h-[460px] lg:block">
              <Card className="absolute left-2 top-0 w-72 -rotate-6 shadow-xl">
                <div className="flex items-center gap-3">
                  <span className="flex h-9 w-9 items-center justify-center rounded-button bg-primary/10 text-primary">
                    <Trophy size={16} />
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-foreground">Læringsportalen</p>
                    <p className="text-xs text-foreground/50">Er du smartere enn en 8.-klassing?</p>
                  </div>
                </div>
                <div className="mt-4 flex items-center justify-between text-xs text-foreground/60">
                  <span>Lag Mamba</span>
                  <span className="font-semibold text-foreground">420 p</span>
                </div>
                <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-background-subtle">
                  <div className="h-full w-4/5 rounded-full bg-primary" />
                </div>
              </Card>

              <Card className="absolute right-0 top-32 w-64 rotate-6 shadow-xl">
                <div className="flex items-center gap-3">
                  <span className="flex h-9 w-9 items-center justify-center rounded-button bg-secondary/10 text-secondary">
                    <ClipboardCheck size={16} />
                  </span>
                  <p className="text-sm font-semibold text-foreground">Muntlig deltakelse</p>
                </div>
                <div className="mt-4 flex items-end gap-1.5">
                  {[40, 55, 70, 90].map((h, i) => (
                    <div key={i} className="w-4 rounded-sm bg-secondary/70" style={{ height: `${h / 2.2}px` }} />
                  ))}
                  <span className="ml-2 text-xs font-medium text-secondary">↗ Oppadgående</span>
                </div>
              </Card>

              <Card className="absolute bottom-0 left-16 w-72 rotate-3 shadow-xl">
                <div className="flex items-center gap-3">
                  <span className="flex h-9 w-9 items-center justify-center rounded-button bg-primary/10 text-primary">
                    <Sparkles size={16} />
                  </span>
                  <p className="text-sm font-semibold text-foreground">KI-forslag til vurdering</p>
                </div>
                <div className="mt-3 flex flex-col gap-1.5">
                  <div className="h-2 w-full rounded-full bg-background-subtle" />
                  <div className="h-2 w-5/6 rounded-full bg-background-subtle" />
                  <div className="h-2 w-2/3 rounded-full bg-background-subtle" />
                </div>
                <Badge variant="neutral" className="mt-3 w-fit">
                  Venter på lærerens godkjenning
                </Badge>
              </Card>
            </div>
          </div>
        </section>

        {/* CATEGORY NAV */}
        <nav className="border-b border-line bg-background-subtle">
          <div className="mx-auto flex max-w-6xl gap-2 overflow-x-auto px-4 py-4 sm:px-6">
            {NAV.map(({ href, label, icon: Icon }) => (
              <a
                key={href}
                href={href}
                className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-full border border-line bg-background px-4 py-2 text-sm font-medium text-foreground/70 transition-colors hover:border-primary hover:text-primary"
              >
                <Icon size={14} />
                {label}
              </a>
            ))}
          </div>
        </nav>

        {/* 01 - SPILL */}
        <section id="spill" className="scroll-mt-20 py-20">
          <SectionHeader
            number="01"
            icon={Gamepad2}
            eyebrow="Spill og konkurranser"
            title="Elevene ber om mer undervisning"
            lede="Ikke isolerte quizer - spill med ekte samarbeid, ekte fagstoff, og poeng som bygger seg opp over tid."
          />

          <div className="mx-auto mt-10 max-w-6xl px-4 sm:px-6">
            <Card className="flex flex-col gap-5 border-primary/20 bg-primary/5 p-6 sm:flex-row sm:items-center sm:p-8">
              <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-button bg-primary text-white">
                <Trophy size={26} />
              </span>
              <div className="flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-lg font-bold text-foreground">Læringsportalen</h3>
                  <Badge variant="neutral">Alle fag</Badge>
                </div>
                <p className="mt-1.5 text-foreground/70">
                  Kahoot-stil lagkonkurranser med skjebnehjul, joker og leseoppgaver - «Er du smartere
                  enn en 8.-klassing?» og NYHETSKAMPEN, med over 160 spørsmål til sammen.
                </p>
              </div>
              <div className="flex gap-4 text-center sm:text-left">
                <div>
                  <p className="text-xl font-bold text-primary">8</p>
                  <p className="text-xs text-foreground/60">kategorier</p>
                </div>
                <div>
                  <p className="text-xl font-bold text-primary">100+</p>
                  <p className="text-xs text-foreground/60">spørsmål/sett</p>
                </div>
              </div>
            </Card>

            <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {GAMES.map(({ icon: Icon, title, tag, description }) => (
                <Card key={title} className="flex flex-col transition-shadow hover:shadow-md">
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

        {/* 02-05 - TOOL CATEGORIES */}
        {CATEGORIES.map(({ id, number, icon, eyebrow, title, lede, items }, i) => (
          <section
            key={id}
            id={id}
            className={`scroll-mt-20 py-20 ${i % 2 === 0 ? "border-t border-line bg-background-subtle" : ""}`}
          >
            <SectionHeader number={number} icon={icon} eyebrow={eyebrow} title={title} lede={lede} />
            <div className="mx-auto mt-10 max-w-4xl px-4 sm:px-6">
              <div className="grid gap-4 sm:grid-cols-3">
                {items.map((item) => (
                  <ItemCard key={item} item={item} />
                ))}
              </div>
            </div>
          </section>
        ))}

        {/* 06 - TRYGGHET */}
        <section id="trygghet" className="scroll-mt-20 border-t border-line py-20">
          <SectionHeader
            number="06"
            icon={ShieldCheck}
            eyebrow="Trygghet og etterlevelse"
            title="Bygget for å kunne brukes i en kommune"
            lede="Vi later ikke som alt er ferdig sertifisert - men dette er hva som faktisk er på plass, og hva som gjenstår, ærlig forklart."
          />
          <div className="mx-auto mt-10 max-w-6xl px-4 sm:px-6">
            <div className="grid gap-5 sm:grid-cols-3">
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
        <section className="border-t border-line bg-gradient-to-br from-primary to-primary-hover py-20">
          <div className="mx-auto flex max-w-4xl flex-col items-center gap-4 px-4 text-center sm:px-6">
            <span className="flex h-12 w-12 items-center justify-center rounded-button bg-white/15 text-white">
              <Building2 size={22} />
            </span>
            <h2 className="text-2xl font-bold text-white sm:text-3xl">Vurderer dere dette for flere skoler?</h2>
            <p className="max-w-xl text-white/80">
              Se hvordan Lærerrommet+ ser ut fra skoleledelsens side - engasjement, tidsbruk og
              pedagogisk forankring samlet i ett overblikk.
            </p>
            <div className="mt-2 flex flex-col gap-3 sm:flex-row">
              <Link href="/skoleledelse">
                <Button size="lg" className="bg-white text-primary hover:bg-white/90">
                  Se siden for skoleledelsen <ArrowRight size={16} />
                </Button>
              </Link>
              <Link href="/register">
                <Button variant="ghost" size="lg" className="border border-white/30 text-white hover:bg-white/10">
                  Kom i gang gratis
                </Button>
              </Link>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-line py-12">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="grid gap-10 sm:grid-cols-4">
            <div>
              <div className="flex items-center gap-2 font-semibold text-foreground">
                <span className="flex h-7 w-7 items-center justify-center rounded-button bg-primary text-xs font-bold text-white">
                  L
                </span>
                Lærerrommet+
              </div>
              <p className="mt-3 max-w-xs text-sm text-foreground/60">
                Den digitale kollegaen for norske lærere. Bygget i Osloskolen, for Osloskolen.
              </p>
            </div>
            <div>
              <p className="text-sm font-semibold text-foreground">Produkt</p>
              <ul className="mt-3 flex flex-col gap-2 text-sm text-foreground/60">
                {NAV.map(({ href, label }) => (
                  <li key={href}>
                    <a href={href} className="hover:text-primary">
                      {label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <p className="text-sm font-semibold text-foreground">For skoler</p>
              <ul className="mt-3 flex flex-col gap-2 text-sm text-foreground/60">
                <li>
                  <Link href="/skoleledelse" className="hover:text-primary">
                    Skoleledelse og kommune
                  </Link>
                </li>
                <li>
                  <a href="#trygghet" className="hover:text-primary">
                    Personvern og etterlevelse
                  </a>
                </li>
              </ul>
            </div>
            <div>
              <p className="text-sm font-semibold text-foreground">Konto</p>
              <ul className="mt-3 flex flex-col gap-2 text-sm text-foreground/60">
                <li>
                  <Link href="/login" className="hover:text-primary">
                    Logg inn
                  </Link>
                </li>
                <li>
                  <Link href="/register" className="hover:text-primary">
                    Opprett konto
                  </Link>
                </li>
              </ul>
            </div>
          </div>
          <div className="mt-10 border-t border-line pt-6 text-center text-xs text-foreground/40">
            Lærerrommet+ - bygget av og for lærere.
          </div>
        </div>
      </footer>
    </div>
  );
}
