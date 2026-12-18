import {
  Landmark,
  Swords,
  Moon,
  Star,
  Search,
  Fingerprint,
  Droplet,
  Lock,
  Camera,
  Mail,
  Heart,
  CloudRain,
  Ghost,
  Bug,
  Rocket,
  Bot,
  Globe,
  MessageSquare,
  Users,
  BookOpen,
  Sun,
  Zap,
  Skull,
  Compass,
  Feather,
  type LucideIcon,
} from "lucide-react";

export type SjangerId = "fantasy" | "krim" | "biografi" | "skrekk" | "romantikk" | "scifi" | "hverdag";

export type Sjanger = {
  id: SjangerId;
  navn: string;
  /// Panelets bakgrunnsfarge.
  bg: string;
  /// Farge på tekstboble-kant/aksent og motiv-ikonene.
  aksent: string;
  /// CSS-klassenavn for sjangerens effekt-lag, se tegneserie.module.css (eller inline i RutePanel).
  effekt: "stjerner" | "noir" | "vintage" | "flimmer" | "bokeh" | "rutenett" | "prikker";
  /// Motiver som vises når elevens instruks ikke treffer noe nøkkelord.
  standardMotiver: MotivId[];
};

export const SJANGERE: Sjanger[] = [
  { id: "fantasy", navn: "Fantasy", bg: "#2E2A4A", aksent: "#D4AF37", effekt: "stjerner", standardMotiver: ["stjerner", "sverd"] },
  { id: "krim", navn: "Krim/thriller", bg: "#1C1F26", aksent: "#B33A3A", effekt: "noir", standardMotiver: ["lupe", "regn"] },
  { id: "biografi", navn: "Biografi/fakta", bg: "#EFE4D0", aksent: "#6B4F3B", effekt: "vintage", standardMotiver: ["gammeltfoto", "brev"] },
  { id: "skrekk", navn: "Skrekk", bg: "#14201A", aksent: "#7A1F1F", effekt: "flimmer", standardMotiver: ["spokelse", "edderkopp"] },
  { id: "romantikk", navn: "Romantikk", bg: "#F6D9D0", aksent: "#C96A86", effekt: "bokeh", standardMotiver: ["hjerte"] },
  { id: "scifi", navn: "Sci-fi", bg: "#0F2027", aksent: "#4FD1C5", effekt: "rutenett", standardMotiver: ["rakett", "planet"] },
  { id: "hverdag", navn: "Hverdag/humor", bg: "#FBEFD8", aksent: "#E08E3F", effekt: "prikker", standardMotiver: ["sol", "venner"] },
];

export type MotivId =
  | "drage"
  | "slott"
  | "sverd"
  | "mane"
  | "stjerner"
  | "lupe"
  | "fingeravtrykk"
  | "blod"
  | "arrestert"
  | "gammeltfoto"
  | "brev"
  | "hjerte"
  | "regn"
  | "spokelse"
  | "edderkopp"
  | "rakett"
  | "robot"
  | "planet"
  | "melding"
  | "venner"
  | "bok"
  | "sol"
  | "lyn"
  | "skjelett"
  | "reise"
  | "skriving";

/** Enkel, flat dragesilhuett - det ene motivet lucide ikke har et ikon for. */
function Drage({ size = 22, color = "currentColor" }: { size?: number; color?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.6" aria-hidden="true">
      <path d="M2 14c3-5 6-6 8-4 1-3 4-5 7-4-1 2-1 3 0 4 2 0 3 1 3 3-2-1-4-1-5 1-2-1-4 0-5 2-1-3-3-4-5-3-1 1-2 1-3 1z" strokeLinejoin="round" />
      <circle cx="17" cy="8.5" r="0.6" fill={color} stroke="none" />
    </svg>
  );
}

const MOTIV_IKON: Record<MotivId, LucideIcon | typeof Drage> = {
  drage: Drage,
  slott: Landmark,
  sverd: Swords,
  mane: Moon,
  stjerner: Star,
  lupe: Search,
  fingeravtrykk: Fingerprint,
  blod: Droplet,
  arrestert: Lock,
  gammeltfoto: Camera,
  brev: Mail,
  hjerte: Heart,
  regn: CloudRain,
  spokelse: Ghost,
  edderkopp: Bug,
  rakett: Rocket,
  robot: Bot,
  planet: Globe,
  melding: MessageSquare,
  venner: Users,
  bok: BookOpen,
  sol: Sun,
  lyn: Zap,
  skjelett: Skull,
  reise: Compass,
  skriving: Feather,
};

export function motivIkon(id: MotivId) {
  return MOTIV_IKON[id];
}

/** Nøkkelord (norsk, små bokstaver) som trigger hvert motiv i elevens bildeinstruks. */
const NOKKELORD: Record<MotivId, string[]> = {
  drage: ["drage", "drager", "dragen"],
  slott: ["slott", "borg", "tårn", "festning"],
  sverd: ["sverd", "kamp", "krig", "strid", "duell"],
  mane: ["måne", "nattehimmel"],
  stjerner: ["stjerne", "stjerner", "magi", "magisk"],
  lupe: ["lupe", "detektiv", "etterforsker", "mysterium", "spor"],
  fingeravtrykk: ["fingeravtrykk", "bevis", "åsted"],
  blod: ["blod", "drap", "offer"],
  arrestert: ["håndjern", "politi", "arrestert", "fengsel"],
  gammeltfoto: ["minne", "gammelt", "fortid", "foto", "bilde", "album"],
  brev: ["brev", "dagbok", "dagboka", "notat"],
  hjerte: ["hjerte", "forelsket", "kjærlighet", "kjæreste"],
  regn: ["regn", "uvær", "storm", "tordenvær"],
  spokelse: ["spøkelse", "draug", "skummelt", "redd", "gjenferd"],
  edderkopp: ["edderkopp", "spindelvev", "kryp", "monster"],
  rakett: ["rakett", "romskip", "verdensrommet"],
  robot: ["robot", "android", "maskin", "kunstig"],
  planet: ["planet", "rommet", "galakse", "universet"],
  melding: ["melding", "telefon", "chat", "sms"],
  venner: ["venn", "venner", "venninne", "klassen"],
  bok: ["bok", "lesing", "bibliotek"],
  sol: ["sol", "sommer", "strand"],
  lyn: ["lyn", "torden", "kraft"],
  skjelett: ["skjelett", "død", "grav", "kirkegård"],
  reise: ["reise", "tur", "eventyr", "kompass"],
  skriving: ["skriver", "skrive", "penn", "forfatter"],
};

/** Matcher elevens frie bildeinstruks mot motiv-biblioteket, maks 3 treff. Faller tilbake
 * til sjangerens standardmotiver hvis ingenting treffer (eller instruksen er tom). */
export function finnMotiver(instruks: string, sjangerId: SjangerId | null): MotivId[] {
  const tekst = instruks.toLowerCase();
  const treff: MotivId[] = [];
  for (const id of Object.keys(NOKKELORD) as MotivId[]) {
    if (NOKKELORD[id].some((ord) => tekst.includes(ord))) treff.push(id);
    if (treff.length >= 3) break;
  }
  if (treff.length > 0) return treff;
  const sjanger = SJANGERE.find((s) => s.id === sjangerId);
  return sjanger?.standardMotiver ?? ["stjerner"];
}

export function finnSjanger(id: string | null | undefined): Sjanger {
  return SJANGERE.find((s) => s.id === id) ?? SJANGERE[0];
}
