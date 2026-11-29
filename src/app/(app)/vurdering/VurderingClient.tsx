"use client";

import { useEffect, useState } from "react";
import { Plus, Trash2, Upload } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { EmptyState } from "@/components/ui/EmptyState";
import { LoadingDots } from "@/components/ui/LoadingDots";
import { cn } from "@/lib/cn";
import type { Kriterium, SkalaEntry } from "@/lib/vurdering/types";
import type { MalDetail, MalSummary } from "./types";
import { ElevtekstEditor } from "./ElevtekstEditor";

async function fetchJson<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    ...init,
    headers: { "Content-Type": "application/json", ...(init?.headers ?? {}) },
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error ?? "Noe gikk feil");
  return data;
}

function newKriterium(): Kriterium {
  return { id: crypto.randomUUID(), name: "", description: "", weight: 0, ekstraBra: "", kompetansemaal: "" };
}

function MalerEditor() {
  const [maler, setMaler] = useState<MalSummary[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [mal, setMal] = useState<MalDetail | null>(null);
  const [loadingMaler, setLoadingMaler] = useState(true);
  const [loadingMal, setLoadingMal] = useState(false);
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [kriterierDraft, setKriterierDraft] = useState<Kriterium[]>([]);
  const [skalaDraft, setSkalaDraft] = useState<SkalaEntry[]>([]);
  const [savingKriterier, setSavingKriterier] = useState(false);
  const [uploadingKriterier, setUploadingKriterier] = useState(false);
  const [uploadSuccessCount, setUploadSuccessCount] = useState<number | null>(null);
  const [showPasteText, setShowPasteText] = useState(false);
  const [pasteText, setPasteText] = useState("");
  const [savingSkala, setSavingSkala] = useState(false);
  const [oppgavetekstDraft, setOppgavetekstDraft] = useState("");
  const [savingOppgavetekst, setSavingOppgavetekst] = useState(false);
  const [uploadingOppgavetekst, setUploadingOppgavetekst] = useState(false);
  const [oppgavetekstSaved, setOppgavetekstSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchJson<{ maler: MalSummary[] }>("/api/vurdering/maler")
      .then((data) => {
        setMaler(data.maler);
        if (data.maler.length > 0) setSelectedId(data.maler[0].id);
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoadingMaler(false));
  }, []);

  useEffect(() => {
    if (!selectedId) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- tilsiktet nullstilling når det ikke finnes en valgt mal
      setMal(null);
      return;
    }
    setLoadingMal(true);
    fetchJson<{ mal: MalDetail }>(`/api/vurdering/maler/${selectedId}`)
      .then((data) => {
        setMal(data.mal);
        setKriterierDraft(data.mal.kriterier.length > 0 ? data.mal.kriterier : []);
        setSkalaDraft(data.mal.skala);
        setOppgavetekstDraft(data.mal.oppgavetekst ?? "");
        setOppgavetekstSaved(false);
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoadingMal(false));
  }, [selectedId]);

  async function handleAddMal() {
    try {
      const data = await fetchJson<{ mal: MalSummary }>("/api/vurdering/maler", {
        method: "POST",
        body: JSON.stringify({ name: "Ny mal" }),
      });
      setMaler((prev) => [...prev, data.mal]);
      setSelectedId(data.mal.id);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Klarte ikke å lage malen");
    }
  }

  async function handleRenameMal(id: string, name: string) {
    setMaler((prev) => prev.map((m) => (m.id === id ? { ...m, name } : m)));
    if (mal?.id === id) setMal((prev) => (prev ? { ...prev, name } : prev));
    try {
      await fetchJson(`/api/vurdering/maler/${id}`, { method: "PATCH", body: JSON.stringify({ name }) });
    } catch (e) {
      setError(e instanceof Error ? e.message : "Klarte ikke å lagre navnet");
    }
  }

  async function handleDeleteMal(id: string) {
    if (!window.confirm("Slette denne vurderingsmalen? Dette fjerner alle kriteriene og skalaen.")) return;
    try {
      await fetchJson(`/api/vurdering/maler/${id}`, { method: "DELETE" });
      setMaler((prev) => {
        const next = prev.filter((m) => m.id !== id);
        if (selectedId === id) setSelectedId(next[0]?.id ?? null);
        return next;
      });
    } catch (e) {
      setError(e instanceof Error ? e.message : "Klarte ikke å slette malen");
    }
  }

  function addKriterium() {
    setKriterierDraft((prev) => [...prev, newKriterium()]);
  }

  function updateKriterium(id: string, patch: Partial<Kriterium>) {
    setKriterierDraft((prev) => prev.map((k) => (k.id === id ? { ...k, ...patch } : k)));
  }

  function removeKriterium(id: string) {
    setKriterierDraft((prev) => prev.filter((k) => k.id !== id));
  }

  async function saveOppgavetekst() {
    if (!mal) return;
    setSavingOppgavetekst(true);
    setOppgavetekstSaved(false);
    try {
      const data = await fetchJson<{ mal: { oppgavetekst: string | null } }>(`/api/vurdering/maler/${mal.id}`, {
        method: "PATCH",
        body: JSON.stringify({ oppgavetekst: oppgavetekstDraft.trim() || null }),
      });
      setMal((prev) => (prev ? { ...prev, oppgavetekst: data.mal.oppgavetekst } : prev));
      setOppgavetekstSaved(true);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Klarte ikke å lagre oppgaveteksten");
    } finally {
      setSavingOppgavetekst(false);
    }
  }

  async function handleOppgavetekstFileUpload(file: File) {
    if (!mal) return;
    setUploadingOppgavetekst(true);
    setError(null);
    try {
      const formData = new FormData();
      formData.set("file", file);
      const res = await fetch(`/api/vurdering/maler/${mal.id}/oppgavetekst/fra-fil`, {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Klarte ikke å lese filen");
      setOppgavetekstDraft(data.tekst);
      setOppgavetekstSaved(false);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Klarte ikke å lese filen");
    } finally {
      setUploadingOppgavetekst(false);
    }
  }

  const weightSum = kriterierDraft.reduce((sum, k) => sum + (k.weight || 0), 0);
  const weightOk = kriterierDraft.length === 0 || weightSum === 100;
  const kriterierNamesOk = kriterierDraft.every((k) => k.name.trim().length > 0);

  async function saveKriterier() {
    if (!mal) return;
    setSavingKriterier(true);
    try {
      const data = await fetchJson<{ kriterier: Kriterium[] }>(`/api/vurdering/maler/${mal.id}/kriterier`, {
        method: "PUT",
        body: JSON.stringify({ kriterier: kriterierDraft }),
      });
      setMal((prev) => (prev ? { ...prev, kriterier: data.kriterier } : prev));
      setKriterierDraft(data.kriterier);
      setMaler((prev) => prev.map((m) => (m.id === mal.id ? { ...m, kriterieCount: data.kriterier.length } : m)));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Klarte ikke å lagre kriteriene");
    } finally {
      setSavingKriterier(false);
    }
  }

  async function handleKriterierFileUpload(input: File | string) {
    if (!mal) return;
    setUploadingKriterier(true);
    setUploadSuccessCount(null);
    setError(null);
    try {
      const formData = new FormData();
      if (typeof input === "string") {
        formData.set("text", input);
      } else {
        formData.set("file", input);
      }
      const res = await fetch(`/api/vurdering/maler/${mal.id}/kriterier/fra-fil`, {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Klarte ikke å tolke teksten");
      const extracted: Kriterium[] = data.kriterier.map((k: Omit<Kriterium, "id">) => ({
        ...k,
        id: crypto.randomUUID(),
      }));
      setKriterierDraft(extracted);
      setUploadSuccessCount(extracted.length);
      if (typeof input === "string") {
        setPasteText("");
        setShowPasteText(false);
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Klarte ikke å tolke teksten");
    } finally {
      setUploadingKriterier(false);
    }
  }

  function addSkalaEntry() {
    setSkalaDraft((prev) => [...prev, { label: "", minScore: 0 }]);
  }

  function updateSkalaEntry(index: number, patch: Partial<SkalaEntry>) {
    setSkalaDraft((prev) => prev.map((s, i) => (i === index ? { ...s, ...patch } : s)));
  }

  function removeSkalaEntry(index: number) {
    setSkalaDraft((prev) => prev.filter((_, i) => i !== index));
  }

  const skalaSorted = [...skalaDraft].sort((a, b) => a.minScore - b.minScore);
  const skalaAscendingOk = skalaSorted.every((s, i) => i === 0 || s.minScore > skalaSorted[i - 1].minScore);
  const skalaLabelsOk = skalaDraft.every((s) => s.label.trim().length > 0);

  async function saveSkala() {
    if (!mal) return;
    setSavingSkala(true);
    try {
      const sorted = [...skalaDraft].sort((a, b) => a.minScore - b.minScore);
      const data = await fetchJson<{ skala: SkalaEntry[] }>(`/api/vurdering/maler/${mal.id}/skala`, {
        method: "PUT",
        body: JSON.stringify({ skala: sorted }),
      });
      setMal((prev) => (prev ? { ...prev, skala: data.skala } : prev));
      setSkalaDraft(data.skala);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Klarte ikke å lagre skalaen");
    } finally {
      setSavingSkala(false);
    }
  }

  if (loadingMaler) {
    return (
      <div className="flex justify-center py-12">
        <LoadingDots />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      {error && (
        <div className="flex items-center justify-between rounded-button border border-error/30 bg-error/10 px-3 py-2 text-sm text-error">
          {error}
          <button type="button" onClick={() => setError(null)}>
            ×
          </button>
        </div>
      )}

      <div className="flex flex-wrap items-center gap-2">
        {maler.map((m) => (
          <div
            key={m.id}
            className={cn(
              "flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-sm",
              selectedId === m.id ? "border-primary bg-primary/10 text-primary" : "border-line text-foreground/70"
            )}
          >
            {renamingId === m.id ? (
              <input
                autoFocus
                defaultValue={m.name}
                className="w-28 bg-transparent outline-none"
                onBlur={(e) => {
                  setRenamingId(null);
                  const next = e.currentTarget.value.trim();
                  if (next && next !== m.name) handleRenameMal(m.id, next);
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter") e.currentTarget.blur();
                }}
              />
            ) : (
              <button type="button" onClick={() => setSelectedId(m.id)} onDoubleClick={() => setRenamingId(m.id)}>
                {m.name} <span className="text-foreground/40">({m.kriterieCount})</span>
              </button>
            )}
            <button
              type="button"
              aria-label={"Slett " + m.name}
              onClick={() => handleDeleteMal(m.id)}
              className="text-foreground/30 hover:text-error"
            >
              <Trash2 size={13} />
            </button>
          </div>
        ))}
        <button
          type="button"
          onClick={handleAddMal}
          className="flex items-center gap-1 rounded-full border border-dashed border-line px-3 py-1.5 text-sm text-foreground/60 hover:border-primary hover:text-primary"
        >
          <Plus size={14} /> Ny mal
        </button>
      </div>

      {maler.length === 0 && (
        <EmptyState
          title="Ingen vurderingsmaler ennå"
          description="Lag din første mal for å komme i gang med kriterier og karakterskala."
          actionLabel="Ny mal"
          onAction={handleAddMal}
        />
      )}

      {selectedId && (loadingMal || !mal ? (
        <div className="flex justify-center py-12">
          <LoadingDots />
        </div>
      ) : (
        <>
          <Card
            header={<h2 className="font-semibold text-foreground">Oppgavetekst</h2>}
          >
            <div className="flex flex-col gap-3">
              <p className="text-sm text-foreground/60">
                Lim inn eller last opp oppgaveteksten elevene fikk utdelt (valgfritt). KI-en bruker den til å
                vurdere om eleven faktisk har svart på det oppgaven ber om, ikke bare om teksten er velskrevet.
              </p>
              <textarea
                value={oppgavetekstDraft}
                onChange={(e) => {
                  setOppgavetekstDraft(e.target.value);
                  setOppgavetekstSaved(false);
                }}
                rows={5}
                disabled={uploadingOppgavetekst}
                placeholder="Lim inn oppgaveteksten her..."
                className="rounded-button border border-line bg-background px-3 py-2 text-sm text-foreground placeholder:text-foreground/40 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
              />
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 rounded-button border border-dashed border-line px-2 py-1 text-sm text-foreground/60">
                  <Upload size={14} className="shrink-0" />
                  <input
                    type="file"
                    accept=".docx,.pdf,.txt"
                    disabled={uploadingOppgavetekst}
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      e.target.value = "";
                      if (f) handleOppgavetekstFileUpload(f);
                    }}
                    className="text-xs file:mr-2 file:rounded-button file:border-0 file:bg-primary/10 file:px-2 file:py-1 file:text-xs file:font-medium file:text-primary"
                  />
                </div>
                <Button type="button" size="sm" onClick={saveOppgavetekst} loading={savingOppgavetekst}>
                  Lagre oppgavetekst
                </Button>
              </div>
              {oppgavetekstSaved && <p className="text-sm text-success">Lagret.</p>}
            </div>
          </Card>

          <Card
            header={
              <div className="flex items-center justify-between">
                <h2 className="font-semibold text-foreground">Kriterier</h2>
                <span className={cn("text-sm font-medium", weightOk ? "text-success" : "text-error")}>
                  Sum vekting: {weightSum} % {weightOk ? "" : "(må bli 100 %)"}
                </span>
              </div>
            }
          >
            <div className="flex flex-col gap-3">
              {kriterierDraft.length === 0 && (
                <p className="text-sm text-foreground/50">Ingen kriterier lagt til ennå.</p>
              )}
              {kriterierDraft.map((k) => (
                <div key={k.id} className="flex flex-col gap-2 rounded-button border border-line p-3">
                  <div className="flex items-start gap-2">
                    <div className="flex-1">
                      <Input
                        placeholder="Navn på kriteriet, f.eks. «Språklige virkemidler»"
                        value={k.name}
                        onChange={(e) => updateKriterium(k.id, { name: e.target.value })}
                      />
                    </div>
                    <div className="w-24">
                      <Input
                        type="number"
                        min={0}
                        max={100}
                        aria-label={"Vekting for " + (k.name || "kriteriet")}
                        value={k.weight}
                        onChange={(e) => updateKriterium(k.id, { weight: Number(e.target.value) || 0 })}
                      />
                    </div>
                    <span className="mt-2 text-sm text-foreground/50">%</span>
                    <button
                      type="button"
                      aria-label={"Fjern " + (k.name || "kriteriet")}
                      onClick={() => removeKriterium(k.id)}
                      className="mt-2 text-foreground/30 hover:text-error"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                  <textarea
                    placeholder="Beskrivelse av kriteriet (valgfritt)"
                    value={k.description ?? ""}
                    onChange={(e) => updateKriterium(k.id, { description: e.target.value })}
                    rows={2}
                    className="rounded-button border border-line bg-background px-3 py-2 text-sm text-foreground placeholder:text-foreground/40 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                  />
                  <textarea
                    placeholder="Hva er ekstra bra under dette kriteriet? F.eks. «Nevner kontrast, besjeling, sammenligning og personifikasjon OG bruker dette korrekt»"
                    value={k.ekstraBra ?? ""}
                    onChange={(e) => updateKriterium(k.id, { ekstraBra: e.target.value })}
                    rows={2}
                    className="rounded-button border border-line bg-background px-3 py-2 text-sm text-foreground placeholder:text-foreground/40 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                  />
                  <Input
                    placeholder="Kompetansemål kriteriet måler, LK20 (valgfritt), f.eks. «NOR01-03: ... reflektere over hvordan språk...»"
                    value={k.kompetansemaal ?? ""}
                    onChange={(e) => updateKriterium(k.id, { kompetansemaal: e.target.value })}
                  />
                </div>
              ))}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <Button type="button" variant="secondary" size="sm" onClick={addKriterium}>
                    <Plus size={14} /> Nytt kriterium
                  </Button>
                  <div className="flex items-center gap-2 rounded-button border border-dashed border-line px-2 py-1 text-sm text-foreground/60">
                    <Upload size={14} className="shrink-0" />
                    <input
                      type="file"
                      accept=".docx,.pdf,.txt"
                      disabled={uploadingKriterier}
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        e.target.value = "";
                        if (f) handleKriterierFileUpload(f);
                      }}
                      className="text-xs file:mr-2 file:rounded-button file:border-0 file:bg-primary/10 file:px-2 file:py-1 file:text-xs file:font-medium file:text-primary"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowPasteText((prev) => !prev)}
                    className="text-sm text-foreground/60 underline-offset-2 hover:text-primary hover:underline"
                  >
                    {showPasteText ? "Lukk" : "Lim inn tekst i stedet"}
                  </button>
                </div>
                <Button
                  type="button"
                  size="sm"
                  onClick={saveKriterier}
                  loading={savingKriterier}
                  disabled={!weightOk || !kriterierNamesOk}
                >
                  Lagre kriterier
                </Button>
              </div>
              {showPasteText && (
                <div className="flex flex-col gap-2 rounded-button border border-dashed border-line p-3">
                  <textarea
                    autoFocus
                    value={pasteText}
                    onChange={(e) => setPasteText(e.target.value)}
                    rows={6}
                    disabled={uploadingKriterier}
                    placeholder="Lim inn vurderingskriteriene her..."
                    className="rounded-button border border-line bg-background px-3 py-2 text-sm text-foreground placeholder:text-foreground/40 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                  />
                  <div>
                    <Button
                      type="button"
                      variant="secondary"
                      size="sm"
                      onClick={() => handleKriterierFileUpload(pasteText)}
                      loading={uploadingKriterier}
                      disabled={pasteText.trim().length === 0}
                    >
                      Tolk tekst
                    </Button>
                  </div>
                </div>
              )}
              {uploadSuccessCount !== null && (
                <p className="text-sm text-success">
                  Hentet {uploadSuccessCount} kriterier. Se gjennom og juster før du lagrer.
                </p>
              )}
              {!kriterierNamesOk && (
                <p className="text-sm text-error">Alle kriteriene må ha et navn før du kan lagre.</p>
              )}
            </div>
          </Card>

          <Card
            header={
              <div className="flex items-center justify-between">
                <h2 className="font-semibold text-foreground">Karakterskala</h2>
                <span className="text-sm text-foreground/50">Du bestemmer selv poenggrensene</span>
              </div>
            }
          >
            <div className="flex flex-col gap-3">
              <p className="text-sm text-foreground/60">
                Sett minste poengsum (0-100) for hver karakter. Samme poengsum kan bety ulik karakter på ulike
                trinn - lag gjerne én mal per trinn.
              </p>
              {skalaDraft.length === 0 && (
                <p className="text-sm text-foreground/50">Ingen karaktergrenser lagt til ennå.</p>
              )}
              {skalaDraft.map((s, i) => (
                <div key={i} className="flex items-center gap-2">
                  <div className="w-28">
                    <Input
                      placeholder="Karakter, f.eks. 3"
                      value={s.label}
                      onChange={(e) => updateSkalaEntry(i, { label: e.target.value })}
                    />
                  </div>
                  <span className="text-sm text-foreground/50">fra</span>
                  <div className="w-24">
                    <Input
                      type="number"
                      min={0}
                      max={100}
                      aria-label={"Minste poengsum for " + (s.label || "karakteren")}
                      value={s.minScore}
                      onChange={(e) => updateSkalaEntry(i, { minScore: Number(e.target.value) || 0 })}
                    />
                  </div>
                  <span className="text-sm text-foreground/50">poeng</span>
                  <button
                    type="button"
                    aria-label={"Fjern karaktergrensen " + (s.label || "")}
                    onClick={() => removeSkalaEntry(i)}
                    className="text-foreground/30 hover:text-error"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              ))}
              <div className="flex items-center justify-between">
                <Button type="button" variant="secondary" size="sm" onClick={addSkalaEntry}>
                  <Plus size={14} /> Ny karaktergrense
                </Button>
                <Button
                  type="button"
                  size="sm"
                  onClick={saveSkala}
                  loading={savingSkala}
                  disabled={!skalaAscendingOk || !skalaLabelsOk}
                >
                  Lagre skala
                </Button>
              </div>
              {!skalaLabelsOk && <p className="text-sm text-error">Alle karaktergrensene må ha et navn.</p>}
              {skalaLabelsOk && !skalaAscendingOk && (
                <p className="text-sm text-error">To karaktergrenser kan ikke ha samme poengsum.</p>
              )}
            </div>
          </Card>
        </>
      ))}
    </div>
  );
}

const SECTIONS = [
  { key: "maler", label: "Maler" },
  { key: "elevtekster", label: "Elevtekster" },
] as const;

type SectionKey = (typeof SECTIONS)[number]["key"];

export function VurderingClient() {
  const [section, setSection] = useState<SectionKey>("maler");

  return (
    <div className="flex flex-col gap-4">
      <div className="flex gap-1 border-b border-line">
        {SECTIONS.map((s) => (
          <button
            key={s.key}
            type="button"
            onClick={() => setSection(s.key)}
            className={cn(
              "px-3 py-2 text-sm font-medium",
              section === s.key ? "border-b-2 border-primary text-primary" : "text-foreground/60"
            )}
          >
            {s.label}
          </button>
        ))}
      </div>
      {section === "maler" ? <MalerEditor /> : <ElevtekstEditor />}
    </div>
  );
}
