"use client";

import { useEffect, useState } from "react";
import { Download, Plus, Sparkles, Trash2, Upload } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { EmptyState } from "@/components/ui/EmptyState";
import { LoadingDots } from "@/components/ui/LoadingDots";
import { cn } from "@/lib/cn";
import { resolveKarakter } from "@/lib/vurdering/karakter";
import { resolveKarakterKvalifikator } from "@/lib/vurdering/karakterKvalifikator";
import type { ElevTekstKommentar, KommentarFarge, KriterieVurdering } from "@/lib/vurdering/types";
import type { MalSummary, ElevTekstDetail, ElevTekstSummary } from "./types";
import { AnnotatedText } from "./AnnotatedText";

interface ClassSummaryLite {
  id: string;
  name: string;
}

interface ClassStudentLite {
  id: string;
  name: string;
}

async function fetchJson<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    ...init,
    headers: { "Content-Type": "application/json", ...(init?.headers ?? {}) },
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error ?? "Noe gikk feil");
  return data;
}

function todayIso() {
  return new Date().toISOString().slice(0, 10);
}

export function ElevtekstEditor() {
  const [tekster, setTekster] = useState<ElevTekstSummary[]>([]);
  const [loadingTekster, setLoadingTekster] = useState(true);
  const [classes, setClasses] = useState<ClassSummaryLite[]>([]);
  const [maler, setMaler] = useState<MalSummary[]>([]);

  const [formOpen, setFormOpen] = useState(false);
  const [formClassId, setFormClassId] = useState("");
  const [classRoster, setClassRoster] = useState<ClassStudentLite[]>([]);
  const [formClassStudentId, setFormClassStudentId] = useState("");
  const [formMalId, setFormMalId] = useState("");
  const [formTittel, setFormTittel] = useState("");
  const [formTekst, setFormTekst] = useState("");
  const [formDato, setFormDato] = useState(todayIso());
  const [formErTentamen, setFormErTentamen] = useState(false);
  const [creating, setCreating] = useState(false);

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [selected, setSelected] = useState<ElevTekstDetail | null>(null);
  const [loadingSelected, setLoadingSelected] = useState(false);
  const [scoreDraft, setScoreDraft] = useState<string>("");
  const [feedbackDraft, setFeedbackDraft] = useState("");
  const [feedForwardDraft, setFeedForwardDraft] = useState("");
  const [maalContext, setMaalContext] = useState<ElevTekstDetail["maalContext"]>(null);
  const [fokusInstruksDraft, setFokusInstruksDraft] = useState("");
  const [savingFokusInstruks, setSavingFokusInstruks] = useState(false);
  const [kriterieVurderingDraft, setKriterieVurderingDraft] = useState<KriterieVurdering[] | null>(null);
  const [savingVurdering, setSavingVurdering] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const [calibratedWithCount, setCalibratedWithCount] = useState<number | null>(null);
  const [kommentarer, setKommentarer] = useState<ElevTekstKommentar[]>([]);

  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([
      fetchJson<{ tekster: ElevTekstSummary[] }>("/api/vurdering/elevtekster"),
      fetchJson<{ classes: ClassSummaryLite[] }>("/api/klassekart"),
      fetchJson<{ maler: MalSummary[] }>("/api/vurdering/maler"),
    ])
      .then(([tekstData, classData, malData]) => {
        setTekster(tekstData.tekster);
        setClasses(classData.classes);
        setMaler(malData.maler);
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoadingTekster(false));
  }, []);

  useEffect(() => {
    if (!formClassId) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- tilsiktet nullstilling når det ikke finnes en valgt klasse
      setClassRoster([]);
      return;
    }
    fetchJson<{ class: { students: ClassStudentLite[] } }>(`/api/klassekart/${formClassId}`)
      .then((data) => setClassRoster(data.class.students))
      .catch((e) => setError(e.message));
  }, [formClassId]);

  useEffect(() => {
    if (!selectedId) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- tilsiktet nullstilling når det ikke finnes en valgt elevtekst
      setSelected(null);
      return;
    }
    setLoadingSelected(true);
    fetchJson<{ tekst: ElevTekstDetail }>(`/api/vurdering/elevtekster/${selectedId}`)
      .then((data) => {
        setSelected(data.tekst);
        setScoreDraft(data.tekst.score != null ? String(data.tekst.score) : "");
        setFeedbackDraft(data.tekst.tilbakemelding ?? "");
        setFeedForwardDraft(data.tekst.feedForward ?? "");
        setMaalContext(data.tekst.maalContext);
        setKriterieVurderingDraft(data.tekst.kriterieVurdering);
        setCalibratedWithCount(null);
        setKommentarer(data.tekst.kommentarer);
        setFokusInstruksDraft("");
        fetchJson<{ maal: { fokusInstruks: string | null } | null }>(
          `/api/vurdering/maal?studentId=${data.tekst.studentId}&malId=${data.tekst.malId}`
        )
          .then((maalData) => setFokusInstruksDraft(maalData.maal?.fokusInstruks ?? ""))
          .catch(() => {});
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoadingSelected(false));
  }, [selectedId]);

  async function handleSaveFokusInstruks() {
    if (!selected) return;
    setSavingFokusInstruks(true);
    try {
      await fetchJson("/api/vurdering/maal", {
        method: "POST",
        body: JSON.stringify({
          studentId: selected.studentId,
          malId: selected.malId,
          fokusInstruks: fokusInstruksDraft.trim() || null,
        }),
      });
    } catch (e) {
      setError(e instanceof Error ? e.message : "Klarte ikke å lagre fokus-instruksen");
    } finally {
      setSavingFokusInstruks(false);
    }
  }

  async function handleCreate() {
    if (!formClassId || !formClassStudentId || !formMalId || !formTittel.trim() || !formTekst.trim()) return;
    setCreating(true);
    try {
      const data = await fetchJson<{ tekst: ElevTekstDetail }>("/api/vurdering/elevtekster", {
        method: "POST",
        body: JSON.stringify({
          classId: formClassId,
          classStudentId: formClassStudentId,
          malId: formMalId,
          tittel: formTittel.trim(),
          tekst: formTekst,
          dato: formDato,
          erTentamen: formErTentamen,
        }),
      });
      setTekster((prev) => [
        {
          id: data.tekst.id,
          studentId: data.tekst.studentId,
          studentName: data.tekst.studentName,
          malId: data.tekst.malId,
          malName: data.tekst.malName,
          tittel: data.tekst.tittel,
          score: data.tekst.score,
          karakter: data.tekst.karakter,
          dato: data.tekst.dato,
          updatedAt: data.tekst.updatedAt,
        },
        ...prev,
      ]);
      setFormOpen(false);
      setFormClassId("");
      setFormClassStudentId("");
      setFormMalId("");
      setFormTittel("");
      setFormTekst("");
      setFormDato(todayIso());
      setFormErTentamen(false);
      setSelectedId(data.tekst.id);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Klarte ikke å lagre elevteksten");
    } finally {
      setCreating(false);
    }
  }

  async function handleFileUpload(file: File) {
    if (!file.type.startsWith("text/") && !file.name.endsWith(".txt")) {
      setError("Bare vanlige tekstfiler (.txt) kan lastes opp ennå - lim inn teksten for andre filtyper.");
      return;
    }
    const content = await file.text();
    setFormTekst(content);
    if (!formTittel.trim()) setFormTittel(file.name.replace(/\.txt$/i, ""));
  }

  async function saveVurdering() {
    if (!selected) return;
    setSavingVurdering(true);
    try {
      const score = scoreDraft.trim() === "" ? null : Number(scoreDraft);
      const data = await fetchJson<{ tekst: ElevTekstDetail }>(`/api/vurdering/elevtekster/${selected.id}`, {
        method: "PATCH",
        body: JSON.stringify({
          score,
          tilbakemelding: feedbackDraft,
          feedForward: feedForwardDraft,
          kriterieVurdering: kriterieVurderingDraft,
        }),
      });
      setSelected(data.tekst);
      setKriterieVurderingDraft(data.tekst.kriterieVurdering);
      setMaalContext(data.tekst.maalContext);
      setTekster((prev) =>
        prev.map((t) => (t.id === data.tekst.id ? { ...t, score: data.tekst.score, karakter: data.tekst.karakter } : t))
      );
    } catch (e) {
      setError(e instanceof Error ? e.message : "Klarte ikke å lagre vurderingen");
    } finally {
      setSavingVurdering(false);
    }
  }

  async function requestAiForslag() {
    if (!selected) return;
    setAiLoading(true);
    try {
      const data = await fetchJson<{
        score: number;
        tilbakemelding: string;
        feedForward: string;
        maalContext: ElevTekstDetail["maalContext"];
        kriterieVurdering: KriterieVurdering[];
        calibratedWithCount: number;
        kommentarer: ElevTekstKommentar[];
      }>(`/api/vurdering/elevtekster/${selected.id}/ai-forslag`, { method: "POST" });
      setScoreDraft(String(data.score));
      setFeedbackDraft(data.tilbakemelding);
      setFeedForwardDraft(data.feedForward);
      setMaalContext(data.maalContext);
      setKriterieVurderingDraft(data.kriterieVurdering);
      setCalibratedWithCount(data.calibratedWithCount);
      setKommentarer((prev) => [...prev, ...data.kommentarer]);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Klarte ikke å hente KI-forslag");
    } finally {
      setAiLoading(false);
    }
  }

  async function handleAddComment(
    startOffset: number,
    endOffset: number,
    kommentarTekst: string,
    farge: KommentarFarge | null
  ) {
    if (!selected) return;
    try {
      const data = await fetchJson<{ kommentar: ElevTekstKommentar }>(
        `/api/vurdering/elevtekster/${selected.id}/kommentarer`,
        { method: "POST", body: JSON.stringify({ startOffset, endOffset, kommentar: kommentarTekst, farge }) }
      );
      setKommentarer((prev) => [...prev, data.kommentar]);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Klarte ikke å lagre kommentaren");
    }
  }

  async function handleDeleteComment(kommentarId: string) {
    if (!selected) return;
    const previous = kommentarer;
    setKommentarer((prev) => prev.filter((k) => k.id !== kommentarId));
    try {
      await fetchJson(`/api/vurdering/elevtekster/${selected.id}/kommentarer/${kommentarId}`, { method: "DELETE" });
    } catch (e) {
      setKommentarer(previous);
      setError(e instanceof Error ? e.message : "Klarte ikke å slette kommentaren");
    }
  }

  async function handleUpdateFarge(kommentarId: string, farge: KommentarFarge | null) {
    if (!selected) return;
    const previous = kommentarer;
    const target = kommentarer.find((k) => k.id === kommentarId);
    if (!target) return;
    setKommentarer((prev) => prev.map((k) => (k.id === kommentarId ? { ...k, farge } : k)));
    try {
      await fetchJson(`/api/vurdering/elevtekster/${selected.id}/kommentarer/${kommentarId}`, {
        method: "PATCH",
        body: JSON.stringify({ kommentar: target.kommentar, farge }),
      });
    } catch (e) {
      setKommentarer(previous);
      setError(e instanceof Error ? e.message : "Klarte ikke å oppdatere fargen");
    }
  }

  function handleManualScoreChange(value: string) {
    setScoreDraft(value);
    // Et manuelt tastet poeng gjør ikke lenger KI-regnestykket gyldig - det
    // ville vist en nedbryting som ikke lenger summerer til tallet som vises.
    setKriterieVurderingDraft(null);
    setCalibratedWithCount(null);
  }

  async function handleDelete(id: string) {
    if (!window.confirm("Slette denne elevteksten og vurderingen av den?")) return;
    try {
      await fetchJson(`/api/vurdering/elevtekster/${id}`, { method: "DELETE" });
      setTekster((prev) => prev.filter((t) => t.id !== id));
      if (selectedId === id) setSelectedId(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Klarte ikke å slette elevteksten");
    }
  }

  const livePreviewKarakter = selected
    ? resolveKarakter(scoreDraft.trim() === "" ? null : Number(scoreDraft), selected.skala)
    : null;
  const livePreviewKvalifikator =
    selected && scoreDraft.trim() !== ""
      ? resolveKarakterKvalifikator(Number(scoreDraft), selected.skala)
      : null;

  if (loadingTekster) {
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

      {maler.length === 0 ? (
        <EmptyState
          title="Ingen vurderingsmaler ennå"
          description="Lag en vurderingsmal under «Maler»-fanen først, så kan du laste opp elevtekster og vurdere dem mot den."
        />
      ) : classes.length === 0 ? (
        <EmptyState
          title="Ingen klasser ennå"
          description="Legg til en klasse med elevliste under Klassekart først, så kan du matche elevtekster til riktig elev."
        />
      ) : (
        <>
          <div className="flex justify-end">
            <Button type="button" size="sm" onClick={() => setFormOpen((v) => !v)}>
              <Plus size={14} /> {formOpen ? "Avbryt" : "Ny elevtekst"}
            </Button>
          </div>

          {formOpen && (
            <Card>
              <div className="flex flex-col gap-3">
                <div className="grid gap-3 sm:grid-cols-3">
                  <label className="flex flex-col gap-1.5 text-sm">
                    <span className="font-medium text-foreground">Klasse</span>
                    <select
                      value={formClassId}
                      onChange={(e) => {
                        setFormClassId(e.target.value);
                        setFormClassStudentId("");
                      }}
                      className="rounded-button border border-line bg-background px-3 py-2 text-sm text-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                    >
                      <option value="">Velg klasse...</option>
                      {classes.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="flex flex-col gap-1.5 text-sm">
                    <span className="font-medium text-foreground">Elev</span>
                    <select
                      value={formClassStudentId}
                      onChange={(e) => setFormClassStudentId(e.target.value)}
                      disabled={!formClassId}
                      className="rounded-button border border-line bg-background px-3 py-2 text-sm text-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 disabled:opacity-50"
                    >
                      <option value="">Velg elev...</option>
                      {classRoster.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.name}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="flex flex-col gap-1.5 text-sm">
                    <span className="font-medium text-foreground">Vurderingsmal</span>
                    <select
                      value={formMalId}
                      onChange={(e) => setFormMalId(e.target.value)}
                      className="rounded-button border border-line bg-background px-3 py-2 text-sm text-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                    >
                      <option value="">Velg mal...</option>
                      {maler.map((m) => (
                        <option key={m.id} value={m.id}>
                          {m.name}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>

                <div className="grid gap-3 sm:grid-cols-[2fr_1fr]">
                  <Input
                    label="Tittel"
                    placeholder="F.eks. «Novelle - høstinnlevering»"
                    value={formTittel}
                    onChange={(e) => setFormTittel(e.target.value)}
                  />
                  <Input
                    label="Dato"
                    type="date"
                    value={formDato}
                    onChange={(e) => setFormDato(e.target.value)}
                  />
                </div>

                <label className="flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={formErTentamen}
                    onChange={(e) => setFormErTentamen(e.target.checked)}
                    className="rounded border-line"
                  />
                  <span className="text-foreground">
                    Dette er en tentamen/sluttvurdering (ikke en løpende tekst skrevet underveis)
                  </span>
                </label>

                <label className="flex flex-col gap-1.5 text-sm">
                  <div className="flex items-center justify-between">
                    <span className="font-medium text-foreground">Tekst</span>
                    <label className="flex cursor-pointer items-center gap-1 text-xs text-primary hover:underline">
                      <Upload size={13} /> Last opp .txt-fil
                      <input
                        type="file"
                        accept=".txt,text/plain"
                        className="hidden"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) handleFileUpload(file);
                          e.target.value = "";
                        }}
                      />
                    </label>
                  </div>
                  <textarea
                    placeholder="Lim inn elevteksten her..."
                    value={formTekst}
                    onChange={(e) => setFormTekst(e.target.value)}
                    rows={8}
                    className="rounded-button border border-line bg-background px-3 py-2 text-sm text-foreground placeholder:text-foreground/40 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                  />
                </label>

                <Button
                  type="button"
                  onClick={handleCreate}
                  loading={creating}
                  disabled={!formClassId || !formClassStudentId || !formMalId || !formTittel.trim() || !formTekst.trim()}
                  className="self-start"
                >
                  Lagre elevtekst
                </Button>
                <p className="text-xs text-foreground/50">
                  Du kan vurdere teksten (poengsum og tilbakemelding) nå eller senere.
                </p>
              </div>
            </Card>
          )}

          {tekster.length === 0 ? (
            <EmptyState
              title="Ingen elevtekster lastet opp ennå"
              description="Last opp den første elevteksten for å komme i gang."
            />
          ) : (
            <Card>
              <div className="flex flex-col divide-y divide-line">
                {tekster.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setSelectedId(t.id)}
                    className={cn(
                      "flex items-center justify-between gap-3 py-2.5 text-left text-sm first:pt-0 last:pb-0",
                      selectedId === t.id && "text-primary"
                    )}
                  >
                    <div className="flex flex-col">
                      <span className="font-medium text-foreground">{t.tittel}</span>
                      <span className="text-foreground/50">
                        {t.studentName} · {t.malName} · {new Date(t.dato).toLocaleDateString("nb-NO")}
                      </span>
                    </div>
                    {t.karakter ? (
                      <span className="rounded-full bg-success/10 px-2.5 py-1 text-xs font-medium text-success">
                        {t.karakter} ({t.score} p)
                      </span>
                    ) : (
                      <span className="rounded-full bg-background-subtle px-2.5 py-1 text-xs text-foreground/50">
                        Ikke vurdert
                      </span>
                    )}
                  </button>
                ))}
              </div>
            </Card>
          )}

          {selectedId &&
            (loadingSelected || !selected ? (
              <div className="flex justify-center py-8">
                <LoadingDots />
              </div>
            ) : (
              <Card
                header={
                  <div className="flex items-center justify-between">
                    <div>
                      <h2 className="font-semibold text-foreground">{selected.tittel}</h2>
                      <p className="text-sm text-foreground/50">
                        {selected.studentName} · {selected.malName} ·{" "}
                        {new Date(selected.dato).toLocaleDateString("nb-NO")}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      {selected.karakter ? (
                        <a
                          href={`/api/vurdering/elevtekster/${selected.id}/eksport`}
                          download
                          aria-label={"Eksporter " + selected.tittel + " til Word"}
                          className="text-foreground/30 hover:text-primary"
                        >
                          <Download size={16} />
                        </a>
                      ) : (
                        <span
                          title="Sett en karakter før du eksporterer"
                          aria-label="Eksport krever karakter"
                          className="text-foreground/15"
                        >
                          <Download size={16} />
                        </span>
                      )}
                      <button
                        type="button"
                        aria-label={"Slett " + selected.tittel}
                        onClick={() => handleDelete(selected.id)}
                        className="text-foreground/30 hover:text-error"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                }
              >
                <div className="flex flex-col gap-4">
                  <AnnotatedText
                    text={selected.tekst}
                    comments={kommentarer}
                    onAddComment={handleAddComment}
                    onDeleteComment={handleDeleteComment}
                    onUpdateFarge={handleUpdateFarge}
                  />

                  <div className="grid gap-3 sm:grid-cols-[160px_1fr]">
                    <div className="flex flex-col gap-1.5">
                      <label className="text-sm font-medium text-foreground" htmlFor="score-input">
                        Poengsum (0-100)
                      </label>
                      <input
                        id="score-input"
                        type="number"
                        min={0}
                        max={100}
                        value={scoreDraft}
                        onChange={(e) => handleManualScoreChange(e.target.value)}
                        className="rounded-button border border-line bg-background px-3 py-2 text-sm text-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                      />
                      {livePreviewKarakter && (
                        <span className="text-sm font-medium text-success">
                          → Karakter {livePreviewKarakter}
                          {livePreviewKvalifikator?.paaGrensenTil
                            ? ` (på grensen til ${livePreviewKvalifikator.paaGrensenTil})`
                            : livePreviewKvalifikator?.kvalifikator
                              ? ` (${livePreviewKvalifikator.kvalifikator})`
                              : ""}
                        </span>
                      )}
                      {selected.skala.length === 0 && (
                        <span className="text-xs text-foreground/40">
                          Malen har ingen karakterskala ennå - kun poengsum lagres.
                        </span>
                      )}
                    </div>
                    <label className="flex flex-col gap-1.5 text-sm">
                      <span className="font-medium text-foreground">Tilbakemelding (hvordan gikk det)</span>
                      <textarea
                        value={feedbackDraft}
                        onChange={(e) => setFeedbackDraft(e.target.value)}
                        rows={4}
                        placeholder="Skriv en samlet tilbakemelding eleven kan forstå og bruke videre..."
                        className="rounded-button border border-line bg-background px-3 py-2 text-sm text-foreground placeholder:text-foreground/40 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                      />
                    </label>
                  </div>

                  <label className="flex flex-col gap-1.5 text-sm">
                    <div className="flex items-center justify-between">
                      <span className="font-medium text-foreground">Dette bør du jobbe videre med (2-3 korte punkter)</span>
                      {maalContext && (
                        <span className="text-xs text-foreground/50">
                          {maalContext.distance <= 0
                            ? `Allerede på/over karakter ${maalContext.label}`
                            : `${maalContext.distance} p igjen til karakter ${maalContext.label}`}
                        </span>
                      )}
                    </div>
                    <textarea
                      value={feedForwardDraft}
                      onChange={(e) => setFeedForwardDraft(e.target.value)}
                      rows={3}
                      placeholder={
                        selected.erTentamen
                          ? "2-3 konkrete råd til neste prøve/termin, ett per linje..."
                          : "2-3 konkrete neste skritt eleven kan gjøre i teksten de skriver nå, ett per linje..."
                      }
                      className="rounded-button border border-primary/40 bg-primary/5 px-3 py-2 text-sm text-foreground placeholder:text-foreground/40 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                    />
                  </label>

                  {kriterieVurderingDraft && kriterieVurderingDraft.length > 0 && (
                    <div className="flex flex-col gap-2 rounded-button border border-line p-3">
                      <p className="text-sm font-medium text-foreground">Regnestykke fra KI-forslaget</p>
                      {kriterieVurderingDraft.map((k) => (
                        <div key={k.kriteriumId} className="flex flex-col gap-0.5 border-b border-line pb-2 last:border-0 last:pb-0">
                          <div className="flex items-center justify-between text-sm">
                            <span className="font-medium text-foreground">
                              {k.kriteriumName} ({k.weight}%)
                            </span>
                            <span className="text-foreground/60">
                              {k.poengandel} p → bidrag {Math.round((k.weight / 100) * k.poengandel)} p
                            </span>
                          </div>
                          {k.ekstraBraOppfylt !== null && (
                            <span className={cn("text-xs", k.ekstraBraOppfylt ? "text-success" : "text-foreground/40")}>
                              {k.ekstraBraOppfylt ? "✓ Ekstra bra-kriteriene oppfylt" : "Ekstra bra-kriteriene ikke oppfylt"}
                            </span>
                          )}
                          {k.kommentar && <p className="text-sm text-foreground/70">{k.kommentar}</p>}
                        </div>
                      ))}
                    </div>
                  )}

                  <label className="flex flex-col gap-1.5 text-sm">
                    <span className="font-medium text-foreground">
                      Fokus for KI-tilbakemelding til denne eleven (valgfritt)
                    </span>
                    <div className="flex items-start gap-2">
                      <textarea
                        value={fokusInstruksDraft}
                        onChange={(e) => setFokusInstruksDraft(e.target.value)}
                        onBlur={handleSaveFokusInstruks}
                        rows={1}
                        placeholder="F.eks. «Mer på grammatikk» eller «Mer på innhold og refleksjon, mindre på språk»"
                        className="flex-1 rounded-button border border-line bg-background px-3 py-2 text-sm text-foreground placeholder:text-foreground/40 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                      />
                      {savingFokusInstruks && <span className="pt-2 text-xs text-foreground/40">Lagrer…</span>}
                    </div>
                    <span className="text-xs text-foreground/40">
                      Gjelder for denne eleven på denne malen - brukes automatisk neste gang du ber om et
                      KI-forslag, også for andre tekster.
                    </span>
                  </label>

                  <div className="flex items-center gap-2">
                    <Button
                      type="button"
                      variant="secondary"
                      size="sm"
                      onClick={requestAiForslag}
                      loading={aiLoading}
                    >
                      <Sparkles size={14} /> Foreslå med KI
                    </Button>
                    <Button type="button" size="sm" onClick={saveVurdering} loading={savingVurdering}>
                      Lagre vurdering
                    </Button>
                  </div>
                  <p className="text-xs text-foreground/50">
                    KI-forslaget fyller ut poengsum, tilbakemelding og 2-3 prioriterte punkter under, og
                    legger inn fargekodede kommentarer direkte i teksten over (rosa = språk, gult = faglig
                    utviklingsområde, grønt = mestring) - antallet kommentarer tilpasses poengsummen (færre,
                    mer konsentrerte ved lav poengsum). Se gjennom og rediger/slett før du lagrer.
                    Elevteksten sendes til Claude (Anthropic) sin API for å lage forslaget.
                  </p>
                  {calibratedWithCount !== null && (
                    <p className="text-xs text-foreground/50">
                      {calibratedWithCount > 0
                        ? `Kalibrert mot ${calibratedWithCount} tidligere vurdering${calibratedWithCount === 1 ? "" : "er"} du har gjort for denne malen.`
                        : "Ingen tidligere vurderinger å kalibrere mot for denne malen ennå - jo flere du vurderer, jo bedre treffer forslagene din standard."}
                    </p>
                  )}
                </div>
              </Card>
            ))}
        </>
      )}
    </div>
  );
}
