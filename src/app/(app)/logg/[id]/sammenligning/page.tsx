import Link from "next/link";
import { notFound } from "next/navigation";
import { getServerSession } from "next-auth";
import { ArrowLeft, ArrowRight, TrendingUp, TrendingDown, Minus, Sparkles } from "lucide-react";
import { authOptions } from "@/lib/auth";
import { getOwnedStudent } from "@/lib/getOwnedStudent";
import { getStudentOversikt } from "@/lib/vurdering/getStudentOversikt";
import { buildHalvarssammenligning, type HalvarBucket } from "@/lib/vurdering/halvarssammenligning";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { EmptyState } from "@/components/ui/EmptyState";

function BucketCard({ bucket, title }: { bucket: HalvarBucket; title: string }) {
  return (
    <Card className="flex h-full flex-col gap-4">
      <div>
        <Badge variant="neutral">{title}</Badge>
        <h2 className="mt-2 text-xl font-bold text-foreground">{bucket.label}</h2>
      </div>

      <div className="flex gap-4 text-sm">
        <div>
          <p className="text-2xl font-bold text-foreground">{bucket.logCount}</p>
          <p className="text-foreground/60">{bucket.logCount === 1 ? "logg" : "logger"}</p>
        </div>
        <div>
          <p className="text-2xl font-bold text-success">{bucket.positiveCount}</p>
          <p className="text-foreground/60">med fremgang</p>
        </div>
        <div>
          <p className="text-2xl font-bold text-error">{bucket.negativeCount}</p>
          <p className="text-foreground/60">trengte oppfølging</p>
        </div>
      </div>

      {bucket.malSnitt.length > 0 && (
        <div>
          <p className="text-sm font-semibold text-foreground">Snitt per vurderingsmal</p>
          <ul className="mt-2 flex flex-col gap-1.5">
            {bucket.malSnitt.map((m) => (
              <li key={m.malId} className="flex items-center justify-between text-sm">
                <span className="text-foreground/70">{m.malName}</span>
                <span className="font-semibold text-foreground">{m.avgScore} p</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {bucket.forsteLogg && (
        <div className="rounded-button bg-background-subtle p-3">
          <p className="text-xs font-semibold uppercase tracking-wide text-foreground/50">
            Første tilbakemelding i perioden
          </p>
          <p className="mt-1 text-sm text-foreground/70">
            <span className="font-medium text-foreground">{bucket.forsteLogg.task}:</span> {bucket.forsteLogg.positive}
          </p>
        </div>
      )}
      {bucket.sisteLogg && bucket.sisteLogg !== bucket.forsteLogg && (
        <div className="rounded-button bg-background-subtle p-3">
          <p className="text-xs font-semibold uppercase tracking-wide text-foreground/50">
            Siste tilbakemelding i perioden
          </p>
          <p className="mt-1 text-sm text-foreground/70">
            <span className="font-medium text-foreground">{bucket.sisteLogg.task}:</span> {bucket.sisteLogg.positive}
          </p>
        </div>
      )}
    </Card>
  );
}

export default async function HalvarssammenligningPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const session = await getServerSession(authOptions);
  const student = await getOwnedStudent(id, session!.user.id);
  if (!student) notFound();

  const oversikt = await getStudentOversikt(student.id, session!.user.id);
  const { tidligere, naavaerende } = buildHalvarssammenligning(student.logs, oversikt);

  const malDelta = naavaerende && tidligere
    ? naavaerende.malSnitt
        .map((m) => {
          const forr = tidligere.malSnitt.find((x) => x.malId === m.malId);
          return forr ? { malName: m.malName, fra: forr.avgScore, til: m.avgScore, delta: Math.round((m.avgScore - forr.avgScore) * 10) / 10 } : null;
        })
        .filter((x): x is { malName: string; fra: number; til: number; delta: number } => x !== null)
    : [];

  return (
    <div className="mx-auto flex max-w-4xl flex-col gap-6">
      <div>
        <Link
          href={`/logg/${student.id}`}
          className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline"
        >
          <ArrowLeft size={14} /> {student.label}
        </Link>
        <h1 className="mt-2 text-2xl font-bold text-foreground">Halvårlig tilbakeblikk</h1>
        <p className="mt-1 text-foreground/60">
          Hvordan sto {student.label} i starten av perioden - og hvor står hen nå? Et lengre
          tidsperspektiv enn den løpende utviklingsgrafen.
        </p>
      </div>

      {!tidligere && !naavaerende && (
        <EmptyState
          icon={<Sparkles size={28} />}
          title="Ikke nok data ennå"
          description="Så snart det finnes tilbakemeldinger eller vurderinger fra minst ett halvår, vises sammenligningen her automatisk."
        />
      )}

      {!tidligere && naavaerende && (
        <>
          <Card className="border-primary/30 bg-primary/5">
            <p className="text-sm text-foreground/70">
              Foreløpig er det bare data fra <b>{naavaerende.label}</b>. Sammenligningen vises
              automatisk så snart det finnes data fra et tidligere halvår også.
            </p>
          </Card>
          <BucketCard bucket={naavaerende} title="Dette halvåret" />
        </>
      )}

      {tidligere && naavaerende && (
        <>
          <div className="grid gap-5 sm:grid-cols-2">
            <BucketCard bucket={tidligere} title="Da" />
            <BucketCard bucket={naavaerende} title="Nå" />
          </div>

          {malDelta.length > 0 && (
            <Card>
              <h2 className="font-semibold text-foreground">Utvikling fra {tidligere.label} til {naavaerende.label}</h2>
              <ul className="mt-3 flex flex-col gap-3">
                {malDelta.map((m) => {
                  const Icon = m.delta > 0 ? TrendingUp : m.delta < 0 ? TrendingDown : Minus;
                  const cls = m.delta > 0 ? "text-success" : m.delta < 0 ? "text-error" : "text-foreground/50";
                  return (
                    <li key={m.malName} className="flex items-center justify-between">
                      <span className="text-sm font-medium text-foreground">{m.malName}</span>
                      <span className={`flex items-center gap-2 text-sm font-semibold ${cls}`}>
                        {m.fra} p <ArrowRight size={14} /> {m.til} p
                        <Icon size={16} />
                      </span>
                    </li>
                  );
                })}
              </ul>
            </Card>
          )}
        </>
      )}
    </div>
  );
}
