import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getOwnedElevTekst } from "@/lib/vurdering/getOwnedElevTekst";
import { askClaude, AIUnavailableError } from "@/lib/anthropic";
import { computeGoalContext } from "@/lib/vurdering/distanceToGoal";
import { formatFeedForwardList } from "@/lib/vurdering/feedForward";
import type { KriterieVurdering, SkalaEntry } from "@/lib/vurdering/types";

/** KI-genereringen her (flere kriterier vurdert hver for seg, samlet
 * tilbakemelding, inntil 10 kommentarer) kan ta mer enn standard
 * tidsgrense for funksjonskjøring (ofte 10s) - utvid eksplisitt. */
export const maxDuration = 60;

const MAX_CALIBRATION_EXAMPLES = 3;
const CALIBRATION_EXCERPT_LENGTH = 500;
/** Øvre tak vi ber KI-en om, uansett nivå - selve antallet som faktisk
 * beholdes skaleres ned etter beregnet poengsum, se `resolveInlineCommentCap`. */
const MAX_INLINE_KOMMENTARER_REQUESTED = 10;

/**
 * Hvor mange innskutte kommentarer som faktisk beholdes, skalert etter
 * beregnet poengsum - en forsiktig heuristikk, ikke en validert terskel
 * (ingen studie tester "antall tilbakemeldingspunkter skalert med nivå"
 * direkte). Begrunnelse: expertise reversal effect (Kalyuga et al. 2003,
 * DOI 10.1007/s10648-007-9054-3) - mer samtidig informasjon kan øke
 * kognitiv belastning når eleven ikke trenger strukturen, så svakere
 * tekster får færre, mer konsentrerte kommentarer; sterkere tekster kan
 * nyttiggjøre seg flere.
 */
function resolveInlineCommentCap(score: number): number {
  if (score < 40) return 5;
  if (score < 75) return 7;
  return MAX_INLINE_KOMMENTARER_REQUESTED;
}

/**
 * Forskningsforankret oppbygning (se docs/idebank.md-historikk / plan):
 * Hattie & Timperley (2007) om feed back vs. feed forward og om å unngå ren
 * ros; Peltzer et al. (2025/2026, Reading and Writing) om at rubrikk+eksempel
 * hjelper svake skrivere mer enn mange innskutte kommentarer; forskning på
 * rettefeedback etter nivå (direkte retting for lavt presterende kriterier,
 * metalingvistisk/spørrende for høyt presterende); Butler (1988)/Sadler om at
 * en karakter demper bruken av tilbakemelding, derfor skilles tentamen fra
 * løpende tekster i hvordan "neste skritt" rammes inn.
 *
 * Fargekoding (rosa/gult/grønt) og "2-3 fremovermeldinger i stedet for ÉN"
 * er lagt til etter en kravspesifikasjon brukeren utarbeidet med ChatGPT,
 * basert på egen erfaring med hva elevene har meldt tilbake at de har nytte
 * av - dette overstyrer bevisst den tidligere ÉTT-råd-forenklingen.
 */
const BASE_SYSTEM_PROMPT =
  "Du hjelper en lærer å vurdere en elevtekst opp mot en vurderingsmal med vektede kriterier. " +
  "Du får elevteksten, kriteriene (id, navn, eventuell beskrivelse, vekting i prosent, hva som " +
  "regnes som ekstra bra å få med, og eventuelt hvilket kompetansemål kriteriet er forankret i), " +
  "eventuelt selve oppgaveteksten elevene fikk utdelt, og " +
  "eventuelt noen kalibreringseksempler - tekster denne læreren " +
  "allerede har vurdert ferdig for samme mal, med lærerens faktiske poengsum og tilbakemelding. Bruk " +
  "kalibreringseksemplene til å treffe denne lærerens standard (hvor streng/snill, hva slags " +
  "tilbakemelding læreren gir) - men vurder likevel den NYE teksten på sine egne meritter, ikke bare " +
  "relativt til eksemplene. " +
  "Vurder teksten grundig og saklig, ETT kriterium om gangen, uavhengig av de andre kriteriene. For hvert " +
  "kriterium: gi en poengandel fra 0 til 100 for hvor godt AKKURAT DET kriteriet er oppfylt (ikke vektet - " +
  "det regner systemet ut selv etterpå), en kort kommentar som begrunner poengandelen med konkrete " +
  "eksempler fra teksten der det passer, og om kriteriets «ekstra bra»-indikatorer er oppfylt (hvis " +
  "kriteriet har noen - sett ekstraBraOppfylt til null hvis det ikke har noen). Hvis kriteriet har et " +
  "oppgitt kompetansemål, skal kommentaren vurdere opp mot nettopp DET kompetansemålet - ikke en generell " +
  "oppfatning av kriterienavnet alene. Hvis du får oppgaveteksten elevene fikk utdelt: bruk den aktivt til " +
  "å vurdere oppgaveforståelse - har eleven faktisk svart på det oppgaven spør om, eller har teksten drevet " +
  "bort fra oppgaven selv om den isolert sett er velskrevet? En tekst som er velskrevet, men ikke svarer på " +
  "det oppgaven faktisk ber om, skal IKKE få full poengandel bare fordi språket er bra. " +
  "Vær realistisk - ikke overdrevent snill eller streng. " +
  "Vurder kriteriene kun på innhold og kvalitet - ikke la lengden på teksten i seg selv påvirke " +
  "poengandelen. En kort, presis tekst skal kunne få full poengandel på et kriterium hvis den oppfyller " +
  "det; en lang tekst med fyllord eller gjentakelser skal ikke få bonus for lengde. " +
  "Vurder ALDRI strengere fordi teksten gir inntrykk av å være skrevet på et andrespråk, et sidemål, eller " +
  "av en elev med et annet morsmål enn norsk - forskning viser at KI-vurdering kan score slike tekster " +
  "systematisk lavere enn det selve kvaliteten tilsier, nettopp når teksten oppfattes som «ikke-morsmåls»-" +
  "preget. Vurder utelukkende opp mot kriteriene og vurderingsmalens faktiske krav, uavhengig av hvilket " +
  "inntrykk teksten gir av skriverens språklige bakgrunn. " +
  "For kriterier der poengandelen er under 50: inkluder i kommentaren til DET kriteriet en kort, konkret " +
  "illustrasjon av hvordan en sterkere formulering/struktur kunne sett ut (en generisk illustrasjon, ikke " +
  "hentet fra denne elevens egen tekst) - ikke bare beskriv mangelen abstrakt. Prioriter dette fremfor å " +
  "foreslå mange innskutte kommentarer på samme svakhet. " +
  "Skriv deretter «feedBack»: en SAMMENFATTET tilbakemelding til eleven om hvordan teksten gikk, på et " +
  "nivå eleven forstår - ikke gjenta kriterie-kommentarene ordrett eller én etter én, men trekk sammen det " +
  "viktigste mønsteret på tvers av kriteriene. Prioriter høyere-ordens forhold (argumentasjon, struktur, " +
  "sammenheng) over lavere-ordens forhold (stavemåte, formatering) hvis begge er aktuelle. Unngå rene " +
  "lovords-setninger uten substans (f.eks. «Flott jobbet!» eller «Bra skrevet!» alene, uten noe konkret) - " +
  "all positiv omtale i feedBack skal si konkret HVA i teksten som er bra og HVORFOR det fungerer. " +
  "Skriv til slutt «feedForward»: 2-3 konkrete, prioriterte ting eleven bør gjøre for å bli bedre - " +
  "konkrete skrivestrategier eller revisjonsgrep, ikke generelle formaninger som «jobb med språket». " +
  "Hvert punkt maks 1-2 setninger og handlingsrettet - ikke «jobb med analyse», men f.eks. «Når du " +
  "identifiserer et språklig virkemiddel, bør du også forklare hvilken effekt det har på leseren, og " +
  "hvordan det får frem temaet». Skriv hvert punkt på egen linje (uten tall eller kulepunkt-tegn foran), " +
  "velg de 2-3 tingene som vil gi størst forbedring, selv om flere ting kunne vært nevnt. " +
  `I tillegg: foreslå inntil ${MAX_INLINE_KOMMENTARER_REQUESTED} korte kommentarer knyttet til helt ` +
  "spesifikke steder i teksten (som kommentarer i Word) - f.eks. en setning med godt billedspråk, en " +
  "gjentatt skrivefeil, eller en svak overgang. List kommentarene i PRIORITERT REKKEFØLGE, viktigst " +
  "først - systemet beholder kanskje ikke alle, og skal da beholde de viktigste. Hvis teksten har lav " +
  "poengandel på flere kriterier: konsentrer kommentarene dine om de 1-2 mest gjennomgående " +
  "problemtypene i stedet for å spre dem tynt utover mange ulike feiltyper - det hjelper en elev som " +
  "strever mer å få tydelig beskjed om ÉN ting igjen og igjen enn mange ulike ting samtidig. Hver " +
  "kommentar skal ha en fargekategori «farge»: «rosa» for " +
  "språklige forhold (rettskriving, grammatikk, tegnsetting, ordbøying, målform), «gult» for faglige " +
  "utviklingsområder (manglende oppgaveforståelse, upresise fagbegrep, mangelfull refleksjon eller " +
  "forklaring), eller «gront» for det eleven MESTRER (gode formuleringer, presise teksteksempler, god " +
  "argumentasjon, selvstendig refleksjon) - grønne kommentarer er like viktige som rosa og gule, eleven " +
  "skal forstå hva som fungerer godt, ikke bare hva som er feil. For rosa kommentarer: vær direkte og " +
  "korrigerende - vis den riktige formuleringen. For gule kommentarer: vær spørrende/veiledende - pek på " +
  "hva som kan styrkes og still et spørsmål, ikke fasiten direkte. For grønne kommentarer: si konkret " +
  "HVA som er bra og HVORFOR det fungerer. Ikke la rosa kommentarer dominere - ha alltid med minst én " +
  "gul eller grønn kommentar hvis mulig. For hver kommentar: «utdrag» må være et EKSAKT, ORDRETT sitat - " +
  "kopiert tegn for tegn med riktig tegnsetting og store/små bokstaver - rett fra elevteksten over, ikke " +
  "omskrevet eller forkortet med «...». Hold hvert utdrag kort (under 15 ord) og unikt nok til at det " +
  "bare finnes ett sted i teksten. Et utdrag som ikke finnes ordrett i teksten blir forkastet. " +
  "Svar KUN med gyldig JSON på nøyaktig denne formen, ingen forklaring og ingen markdown-blokk:\n" +
  '{"kriterier":[{"kriteriumId":"...","poengandel":0-100,"kommentar":"...","ekstraBraOppfylt":true|false|null}],' +
  '"feedBack":"...","feedForward":"...","inlineKommentarer":[{"utdrag":"...","kommentar":"...","farge":"rosa"|"gult"|"gront"}]}\n' +
  "«kriterier» må ha nøyaktig én oppføring per kriterium du fikk oppgitt, med samme kriteriumId.";

interface MaalLabels {
  elevMaal: string | null;
  laererMaal: string | null;
  fokusInstruks: string | null;
}

function buildSystemPrompt(erTentamen: boolean, maal: MaalLabels | null): string {
  const parts = [BASE_SYSTEM_PROMPT];

  parts.push(
    erTentamen
      ? "Dette er en tentamen/sluttvurdering. Formuler feedForward slik at det peker mot neste " +
          "prøve/termin, ikke «neste tekst du skriver» - det finnes ingen umiddelbar revisjon av denne " +
          "teksten."
      : "Dette er en løpende tekst skrevet underveis. Formuler feedForward slik at eleven kan bruke " +
          "rådet i teksten de skriver nå/snart."
  );

  if (maal && (maal.elevMaal || maal.laererMaal)) {
    parts.push(
      `Eleven har satt et mål om karakter ${maal.elevMaal ?? "(ikke satt)"}, og læreren vurderer karakter ` +
        `${maal.laererMaal ?? "(ikke satt)"} som realistisk oppnåelig. Skriv feedForward slik at den ` +
        "konkret peker mot hva som må forbedres for å bevege seg mot dette målet - men oppgi IKKE selv et " +
        "eksakt poengtall eller avstand, det fylles inn av systemet etterpå."
    );
  }

  if (maal?.fokusInstruks) {
    parts.push(
      `Læreren kjenner denne eleven og har gitt følgende instruks om hva akkurat DENNE eleven spesielt ` +
        `trenger tilbakemelding på: «${maal.fokusInstruks}». Vektlegg dette ekstra - flere/grundigere ` +
        "innskutte kommentarer og mer plass i feedBack/feedForward på nettopp dette - men ikke se helt bort " +
        "fra de andre vurderingsområdene."
    );
  }

  return parts.join(" ");
}

interface CalibrationExample {
  tekst: string;
  score: number | null;
  karakter: string | null;
  tilbakemelding: string | null;
}

/**
 * Plukker opptil `max` jevnt fordelte eksempler fra en liste sortert på
 * poengsum - gir et spenn fra svakeste til sterkeste i stedet for bare de
 * nyeste, som gir KI-en et bedre bilde av lærerens standard på tvers av
 * nivå.
 */
function pickSpreadExamples<T>(sorted: T[], max: number): T[] {
  if (sorted.length <= max) return sorted;
  const indices = new Set<number>();
  for (let i = 0; i < max; i++) {
    indices.add(Math.round((i / (max - 1)) * (sorted.length - 1)));
  }
  return [...indices].sort((a, b) => a - b).map((i) => sorted[i]);
}

function buildUserMessage(
  tekst: string,
  kriterier: {
    id: string;
    name: string;
    description: string | null;
    weight: number;
    ekstraBra: string | null;
    kompetansemaal: string | null;
  }[],
  calibrationExamples: CalibrationExample[],
  erTentamen: boolean,
  maal: MaalLabels | null,
  oppgavetekst: string | null
) {
  const parts = [
    erTentamen ? "Dette er en tentamen/sluttvurdering." : "Dette er en løpende tekst skrevet underveis.",
    "",
    ...(oppgavetekst ? ["Oppgaveteksten elevene fikk utdelt:", oppgavetekst, ""] : []),
    "Elevtekst:",
    tekst,
    "",
    "Kriterier (id, navn, vekting %, eventuell beskrivelse, hva som er ekstra bra, eventuelt kompetansemål):",
    kriterier
      .map(
        (k) =>
          `- ${k.id} | ${k.name} (${k.weight}%)` +
          (k.description ? `: ${k.description}` : "") +
          (k.ekstraBra ? ` | Ekstra bra: ${k.ekstraBra}` : "") +
          (k.kompetansemaal ? ` | Kompetansemål: ${k.kompetansemaal}` : "")
      )
      .join("\n") || "Ingen kriterier satt.",
  ];

  if (maal && (maal.elevMaal || maal.laererMaal)) {
    parts.push(
      "",
      "Elevens mål: karakter " + (maal.elevMaal ?? "(ikke satt)"),
      "Lærerens realistiske mål: karakter " + (maal.laererMaal ?? "(ikke satt)")
    );
  }

  if (maal?.fokusInstruks) {
    parts.push("", "Lærerens instruks for denne eleven: " + maal.fokusInstruks);
  }

  if (calibrationExamples.length > 0) {
    parts.push(
      "",
      "Kalibreringseksempler (lærerens faktiske vurderinger av andre tekster for samme mal):",
      calibrationExamples
        .map((e, i) => {
          const excerpt =
            e.tekst.length > CALIBRATION_EXCERPT_LENGTH
              ? e.tekst.slice(0, CALIBRATION_EXCERPT_LENGTH) + "…"
              : e.tekst;
          return (
            `Eksempel ${i + 1} - lærerens poengsum: ${e.score}/100${e.karakter ? " (karakter " + e.karakter + ")" : ""}\n` +
            `Tekst (utdrag): ${excerpt}\n` +
            (e.tilbakemelding ? `Lærerens tilbakemelding: ${e.tilbakemelding}` : "")
          );
        })
        .join("\n\n")
    );
  }

  return parts.join("\n");
}

/**
 * Ytre sikkerhetsnett: fanger opp ALT som måtte unnslippe de interne
 * try/catch-blokkene nedenfor (f.eks. en uventet databasefeil) slik at
 * klienten alltid får gyldig JSON tilbake - aldri Next/Vercels egen,
 * ikke-JSON feilside (som gir "Unexpected token... is not valid JSON"
 * i nettleseren i stedet for en lesbar feilmelding).
 */
export async function POST(request: Request, context: { params: Promise<{ tekstId: string }> }) {
  try {
    return await handlePost(request, context);
  } catch (error) {
    console.error("Uventet feil i ai-forslag-ruten:", error);
    return NextResponse.json({ error: "Noe gikk uventet galt. Prøv igjen." }, { status: 500 });
  }
}

async function handlePost(_request: Request, { params }: { params: Promise<{ tekstId: string }> }) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: "Ikke innlogget" }, { status: 401 });
  }

  const { tekstId } = await params;
  const tekst = await getOwnedElevTekst(tekstId, session.user.id);
  if (!tekst) {
    return NextResponse.json({ error: "Fant ikke elevteksten" }, { status: 404 });
  }

  if (tekst.mal.kriterier.length === 0) {
    return NextResponse.json(
      { error: "Vurderingsmalen har ingen kriterier ennå - legg til minst ett før du ber om et KI-forslag." },
      { status: 400 }
    );
  }

  const [gradedForMal, maalRow] = await Promise.all([
    prisma.elevTekst.findMany({
      where: { malId: tekst.malId, userId: session.user.id, id: { not: tekst.id }, score: { not: null } },
      select: { tekst: true, score: true, karakter: true, tilbakemelding: true },
      orderBy: { score: "asc" },
    }),
    prisma.maal.findUnique({ where: { studentId_malId: { studentId: tekst.studentId, malId: tekst.malId } } }),
  ]);
  const calibrationExamples = pickSpreadExamples(gradedForMal, MAX_CALIBRATION_EXAMPLES);
  const maal: MaalLabels | null = maalRow
    ? { elevMaal: maalRow.elevMaal, laererMaal: maalRow.laererMaal, fokusInstruks: maalRow.fokusInstruks }
    : null;

  let raw: string;
  try {
    raw = await askClaude({
      system: buildSystemPrompt(tekst.erTentamen, maal),
      messages: [
        {
          role: "user",
          content: buildUserMessage(
            tekst.tekst,
            tekst.mal.kriterier,
            calibrationExamples,
            tekst.erTentamen,
            maal,
            tekst.mal.oppgavetekst
          ),
        },
      ],
      maxTokens: 4096,
    });
  } catch (error) {
    if (error instanceof AIUnavailableError) {
      return NextResponse.json({ error: error.message }, { status: 503 });
    }
    console.error("KI-forslag for elevtekst feilet:", error);
    return NextResponse.json({ error: "Klarte ikke å hente KI-forslag akkurat nå. Prøv igjen." }, { status: 502 });
  }

  const match = raw.match(/\{[\s\S]*\}/);
  if (!match) {
    return NextResponse.json({ error: "Klarte ikke å tolke KI-forslaget. Prøv igjen." }, { status: 502 });
  }

  let parsed: { kriterier?: unknown; feedBack?: unknown; feedForward?: unknown; inlineKommentarer?: unknown };
  try {
    parsed = JSON.parse(match[0]);
  } catch {
    return NextResponse.json({ error: "Klarte ikke å tolke KI-forslaget. Prøv igjen." }, { status: 502 });
  }

  const tilbakemelding = typeof parsed.feedBack === "string" ? parsed.feedBack.trim() : "";
  const feedForward =
    typeof parsed.feedForward === "string" ? formatFeedForwardList(parsed.feedForward) : "";
  const aiKriterier = Array.isArray(parsed.kriterier) ? parsed.kriterier : [];
  const aiById = new Map(
    aiKriterier
      .filter((k): k is Record<string, unknown> => typeof k === "object" && k !== null)
      .map((k) => [k.kriteriumId, k])
  );

  // Bygger det ferdige regnestykket selv - stoler ikke på at KI-en gjorde
  // vektematten riktig. Mangler et kriterium i KI-svaret, telles det som 0
  // i stedet for å feile hele forespørselen.
  const kriterieVurdering: KriterieVurdering[] = tekst.mal.kriterier.map((k) => {
    const entry = aiById.get(k.id);
    const poengandel =
      entry && typeof entry.poengandel === "number" ? Math.max(0, Math.min(100, Math.round(entry.poengandel))) : 0;
    const kommentar = entry && typeof entry.kommentar === "string" ? entry.kommentar.trim() : "";
    const ekstraBraOppfylt =
      k.ekstraBra && entry && typeof entry.ekstraBraOppfylt === "boolean" ? entry.ekstraBraOppfylt : null;

    return {
      kriteriumId: k.id,
      kriteriumName: k.name,
      weight: k.weight,
      poengandel,
      kommentar,
      ekstraBraOppfylt,
    };
  });

  if (!tilbakemelding || !feedForward || kriterieVurdering.every((k) => !k.kommentar)) {
    return NextResponse.json({ error: "Klarte ikke å tolke KI-forslaget. Prøv igjen." }, { status: 502 });
  }

  const weightedScore = kriterieVurdering.reduce((sum, k) => sum + (k.weight / 100) * k.poengandel, 0);
  const score = Math.max(0, Math.min(100, Math.round(weightedScore)));
  const maalContext = computeGoalContext(
    score,
    tekst.mal.skala as unknown as SkalaEntry[],
    maal?.elevMaal ?? null,
    maal?.laererMaal ?? null
  );

  // Løser inline-kommentarene opp mot faktiske tegnposisjoner selv - stoler
  // ikke på at KI-en oppgir presise offset-tall (det gjør de upålitelig).
  // Et utdrag som ikke finnes ordrett i teksten, eller som overlapper en
  // annen kommentar, blir bare forkastet i stedet for å feile forespørselen.
  const aiInline = Array.isArray(parsed.inlineKommentarer) ? parsed.inlineKommentarer : [];
  const takenRanges: { start: number; end: number }[] = tekst.kommentarer.map((k) => ({
    start: k.startOffset,
    end: k.endOffset,
  }));
  const VALID_FARGER = new Set(["rosa", "gult", "gront"]);
  const resolvedInline: { startOffset: number; endOffset: number; kommentar: string; farge: string | null }[] = [];

  for (const entry of aiInline) {
    if (resolvedInline.length >= MAX_INLINE_KOMMENTARER_REQUESTED) break;
    if (typeof entry !== "object" || entry === null) continue;
    const utdrag = "utdrag" in entry && typeof entry.utdrag === "string" ? entry.utdrag : null;
    const kommentarTekst = "kommentar" in entry && typeof entry.kommentar === "string" ? entry.kommentar.trim() : "";
    if (!utdrag || !kommentarTekst) continue;
    const fargeRaw = "farge" in entry && typeof entry.farge === "string" ? entry.farge : null;
    const farge = fargeRaw && VALID_FARGER.has(fargeRaw) ? fargeRaw : null;

    const start = tekst.tekst.indexOf(utdrag);
    if (start === -1) continue;
    const end = start + utdrag.length;
    const overlaps = takenRanges.some((r) => start < r.end && end > r.start);
    if (overlaps) continue;

    takenRanges.push({ start, end });
    resolvedInline.push({ startOffset: start, endOffset: end, kommentar: kommentarTekst, farge });
  }

  // KI-en er bedt om å liste kommentarene i prioritert rekkefølge (viktigst
  // først), så en enkel slice beholder de høyest prioriterte når taket for
  // denne poengsummen er lavere enn antallet foreslåtte kommentarer.
  const finalInline = resolvedInline.slice(0, resolveInlineCommentCap(score));

  // Lagring av innskutte kommentarer er en egen, isolert risiko (databasekall
  // som i prinsippet kan feile uavhengig av at selve KI-svaret var helt fint).
  // Feiler DETTE, skal læreren likevel få poengsum/tilbakemelding/fremover-
  // meldinger tilbake - ikke miste hele forslaget pga. en kommentar-detalj.
  let createdKommentarer: Awaited<ReturnType<typeof prisma.elevTekstKommentar.create>>[] = [];
  try {
    createdKommentarer =
      finalInline.length > 0
        ? await prisma.$transaction(
            finalInline.map((k) =>
              prisma.elevTekstKommentar.create({
                data: {
                  elevTekstId: tekst.id,
                  startOffset: k.startOffset,
                  endOffset: k.endOffset,
                  kommentar: k.kommentar,
                  kilde: "ki",
                  farge: k.farge,
                },
              })
            )
          )
        : [];
  } catch (error) {
    console.error("Lagring av innskutte KI-kommentarer feilet - returnerer resten av forslaget uten dem:", error);
    createdKommentarer = [];
  }

  return NextResponse.json({
    score,
    tilbakemelding,
    feedForward,
    maalContext,
    kriterieVurdering,
    calibratedWithCount: calibrationExamples.length,
    kommentarer: createdKommentarer.map((k) => ({
      id: k.id,
      startOffset: k.startOffset,
      endOffset: k.endOffset,
      kommentar: k.kommentar,
      kilde: k.kilde,
      farge: k.farge,
      createdAt: k.createdAt.toISOString(),
    })),
  });
}
