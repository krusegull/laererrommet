import Link from "next/link";
import {
  ArrowLeft,
  Users,
  Gamepad2,
  Clock,
  GraduationCap,
  ShieldCheck,
  Accessibility,
  TrendingUp,
  CheckCircle2,
  Mail,
  ClipboardCheck,
  Sparkles,
  ArrowRight,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";

const KPI = [
  { icon: Users, value: "24", label: "aktive lærere denne måneden", color: "text-primary" },
  { icon: Gamepad2, value: "187", label: "spilløkter gjennomført", color: "text-secondary" },
  { icon: Clock, value: "~3,5t", label: "spart administrasjonstid per lærer/uke*", color: "text-primary" },
  { icon: GraduationCap, value: "42", label: "kompetansemål aktivt i bruk", color: "text-secondary" },
];

const SUBJECTS = [
  { fag: "Samfunnsfag", andel: 82 },
  { fag: "Norsk", andel: 74 },
  { fag: "Naturfag", andel: 61 },
  { fag: "Matematikk", andel: 58 },
  { fag: "KRLE", andel: 45 },
];

const PHASES = [
  {
    fase: "Fase 1",
    varighet: "Start her",
    icon: Gamepad2,
    title: "Start med spillene",
    description:
      "Læringsportalen og de tre samarbeidsspillene. Ingen elevinnlogging, ingen varig lagret elevdata - lavest mulig terskel for et personvernombud å si ja til raskt.",
    betaling: "Foreslått betaling: bruksbasert (à la KS' BRUK-modell) - betal for faktisk bruk, ikke en stor forhåndsavtale.",
  },
  {
    fase: "Fase 2",
    varighet: "Når databehandleravtale er på plass",
    icon: ClipboardCheck,
    title: "Utvid til vurdering og klasseledelse",
    description:
      "Tilbakemeldingslogg, KI-forslag til vurdering, klassekart og poeng. Krever en formell databehandleravtale siden elevdata nå lagres over tid.",
    betaling: "Naturlig utvidelse av én allerede godkjent avtale - ikke en ny anskaffelsesprosess fra bunnen.",
  },
  {
    fase: "Fase 3",
    varighet: "Etter en vellykket pilot",
    icon: Sparkles,
    title: "Full plattform",
    description:
      "Planlegging, Undervisningsbanken og KI-veilederen forankret i egne retningslinjer - alt samlet, slik forskningen på digital fragmentering i skolen viser at lærere faktisk har mest nytte av.",
    betaling: "",
  },
];

const TRUST = [
  {
    icon: ShieldCheck,
    title: "Personvern",
    description: "Pseudonymiserte elevdata mot KI. Ingen elevinnlogging i spillene. Lokal lagring der det er mulig.",
  },
  {
    icon: Accessibility,
    title: "Universell utforming",
    description: "Bygget med WCAG 2.1 for øye - tastaturnavigasjon, kontrast og fokusindikatorer.",
  },
  {
    icon: GraduationCap,
    title: "LK20-forankret",
    description: "Hvert spill og hver konkurranse er bygget mot verifiserte kompetansemål, hentet direkte fra udir.no.",
  },
];

export default function SkoleledelsePage() {
  return (
    <div className="min-h-screen bg-background-subtle">
      <header className="border-b border-line bg-background">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6">
          <Link href="/" className="flex items-center gap-2 text-sm font-medium text-foreground/70 hover:text-foreground">
            <ArrowLeft size={16} /> Tilbake til forsiden
          </Link>
          <div className="flex items-center gap-2 font-semibold text-foreground">
            Lærerrommet<span className="text-primary">+</span> for skoleledelsen
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <div className="mb-8 flex items-start gap-3 rounded-card border border-primary/30 bg-primary/5 p-4">
          <TrendingUp size={20} className="mt-0.5 shrink-0 text-primary" />
          <p className="text-sm text-foreground/70">
            <b className="text-foreground">Dette er eksempeldata,</b> ikke en live oversikt - det er
            slik dashbordet vil se ut når flere lærere på en skole er i gang. Hensikten er å vise
            skoleledelsen HVA man ville sett, ikke å påstå at akkurat disse tallene stemmer i dag.
          </p>
        </div>

        <div className="mb-10">
          <Badge variant="primary">Konsept - skoleleder-oversikt</Badge>
          <h1 className="mt-3 text-3xl font-bold text-foreground sm:text-4xl">
            Se engasjementet på skolen din - ikke bare på papiret
          </h1>
          <p className="mt-3 max-w-2xl text-foreground/70">
            Rektorer og skoleeiere trenger mer enn magefølelse for å vite om et verktøy faktisk brukes
            og faktisk virker. Dette er den typen oversikt Lærerrommet+ kan gi - aggregert på tvers av
            lærerne på skolen, uten å vise enkeltelevers data.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {KPI.map(({ icon: Icon, value, label, color }) => (
            <Card key={label}>
              <span className={`flex h-10 w-10 items-center justify-center rounded-button bg-background-subtle ${color}`}>
                <Icon size={18} />
              </span>
              <p className={`mt-3 text-3xl font-bold ${color}`}>{value}</p>
              <p className="mt-1 text-sm text-foreground/60">{label}</p>
            </Card>
          ))}
        </div>
        <p className="mt-2 text-xs text-foreground/40">
          *Estimat basert på typisk tidsbruk på klassekart, poengregistrering og quiz-forberedelse gjort
          manuelt vs. i Lærerrommet+ - ikke en målt, verifisert størrelse.
        </p>

        <div className="mt-12 grid gap-6 lg:grid-cols-[1.3fr_1fr]">
          <Card>
            <h2 className="font-semibold text-foreground">Bruk av spill og konkurranser per fag</h2>
            <p className="mt-1 text-sm text-foreground/60">Andel klasser på skolen som har spilt minst én gang denne måneden</p>
            <div className="mt-6 flex flex-col gap-4">
              {SUBJECTS.map(({ fag, andel }) => (
                <div key={fag}>
                  <div className="mb-1 flex items-center justify-between text-sm">
                    <span className="font-medium text-foreground">{fag}</span>
                    <span className="text-foreground/60">{andel}%</span>
                  </div>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-background-subtle">
                    <div className="h-full rounded-full bg-primary" style={{ width: `${andel}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </Card>

          <Card>
            <h2 className="font-semibold text-foreground">Hva lærerne sparer tid på</h2>
            <ul className="mt-4 flex flex-col gap-3">
              {[
                "Klassekart og gruppefordeling gjøres på minutter, ikke med saks og papirlapper",
                "Vurderingskriterier og KI-forslag halverer tiden brukt på skriftlig tilbakemelding",
                "Ett sted å finne undervisningsopplegg kolleger allerede har laget",
                "Poeng og premiering registreres automatisk fra spillene",
              ].map((t) => (
                <li key={t} className="flex items-start gap-2 text-sm text-foreground/70">
                  <CheckCircle2 size={16} className="mt-0.5 shrink-0 text-secondary" />
                  {t}
                </li>
              ))}
            </ul>
          </Card>
        </div>

        <div className="mt-12">
          <h2 className="text-xl font-bold text-foreground">Slik kan dere starte - uten å binde dere til alt på én gang</h2>
          <p className="mt-2 max-w-2xl text-sm text-foreground/60">
            Norsk skole har en dokumentert, raskt voksende fragmentering - 660 ulike digitale
            tjenester er tilgjengelig via Feide i dag, opp fra rundt 160 i 2020 (Udir,
            Utdanningsspeilet 2024). Lærerrommet+ er bygget som ett samlet produkt nettopp for å
            møte det - men det betyr ikke at dere må kjøpe alt sammen fra dag én.
          </p>
          <div className="mt-6 grid gap-4 lg:grid-cols-3">
            {PHASES.map(({ fase, varighet, icon: Icon, title, description, betaling }, i) => (
              <div key={fase} className="relative">
                {i < PHASES.length - 1 && (
                  <ArrowRight
                    aria-hidden
                    size={18}
                    className="absolute -right-5 top-8 hidden text-foreground/20 lg:block"
                  />
                )}
                <Card className="h-full">
                  <div className="flex items-center gap-2">
                    <Badge variant={i === 0 ? "primary" : "neutral"}>{fase}</Badge>
                    <span className="text-xs text-foreground/50">{varighet}</span>
                  </div>
                  <span className="mt-3 flex h-10 w-10 items-center justify-center rounded-button bg-primary/10 text-primary">
                    <Icon size={18} />
                  </span>
                  <h3 className="mt-3 font-semibold text-foreground">{title}</h3>
                  <p className="mt-1 text-sm text-foreground/60">{description}</p>
                  {betaling && (
                    <p className="mt-3 border-t border-line pt-3 text-xs text-foreground/50">{betaling}</p>
                  )}
                </Card>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-12">
          <h2 className="text-xl font-bold text-foreground">Det kommunen faktisk vil spørre om</h2>
          <div className="mt-5 grid gap-5 sm:grid-cols-3">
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
          <p className="mt-4 text-sm text-foreground/60">
            Full status, inkludert hva som gjenstår (Feide-innlogging, formell DPIA og
            databehandleravtale), ligger åpent i prosjektdokumentasjonen - vi later ikke som dette
            allerede er en ferdig godkjent kommunal løsning.
          </p>
        </div>

        <Card className="mt-12 flex flex-col items-center gap-3 border-primary/20 bg-primary/5 p-8 text-center">
          <Mail size={22} className="text-primary" />
          <h2 className="text-xl font-bold text-foreground">Vil dere prøve dette på en pilotskole?</h2>
          <p className="max-w-xl text-foreground/70">
            Vi tar gjerne en samtale om hva som skal til for en trygg, forankret pilot i Osloskolen.
          </p>
          <Link href="/register">
            <Button size="lg">Kom i gang</Button>
          </Link>
        </Card>
      </main>
    </div>
  );
}
