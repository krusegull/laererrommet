"use client";

import { useState } from "react";
import { AlertTriangle, Eye, Printer, RefreshCw, Sparkles, Users } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import type { LockEntry, Pod, PodSeats, RoomObject, StudentLite } from "@/lib/klassekart/types";
import { RoomCanvas } from "./RoomCanvas";
import { PrintableSeatingChart } from "./PrintableSeatingChart";
import styles from "./klassekart.module.css";

interface PendingSwap {
  p1: number;
  s1: number;
  p2: number;
  s2: number;
  names: string[];
}

export function SeatingView({
  className,
  chartLabel,
  roomObjects,
  podLayout,
  pods,
  locks,
  students,
  updatedAt,
  onGenerate,
  onToggleLock,
  onSwap,
  onOpenPresent,
  onOpenShare,
}: {
  className: string;
  chartLabel: string;
  roomObjects: RoomObject[];
  podLayout: Pod[];
  pods: PodSeats;
  locks: LockEntry[];
  students: StudentLite[];
  updatedAt: string | null;
  onGenerate: (instruks?: string) => Promise<{ aiFallback?: boolean }>;
  onToggleLock: (podIndex: number, seatIndex: number) => Promise<void>;
  onSwap: (p1: number, s1: number, p2: number, s2: number, force?: boolean) => Promise<
    { ok: true } | { ok: false; locked: { id: string; name: string }[] }
  >;
  onOpenPresent: () => void;
  onOpenShare: () => void;
}) {
  const [selected, setSelected] = useState<{ pod: number; seat: number } | null>(null);
  const [pendingSwap, setPendingSwap] = useState<PendingSwap | null>(null);
  const [generating, setGenerating] = useState(false);
  const [instruksOpen, setInstruksOpen] = useState(false);
  const [instruks, setInstruks] = useState("");
  const [aiFallbackMsg, setAiFallbackMsg] = useState(false);

  const hasSeating = pods.some((seats) => seats.some((id) => id));

  async function handleGenerate() {
    setGenerating(true);
    setAiFallbackMsg(false);
    try {
      await onGenerate();
    } finally {
      setGenerating(false);
    }
  }

  async function handleGenerateWithInstruction() {
    if (!instruks.trim()) return;
    setGenerating(true);
    setAiFallbackMsg(false);
    try {
      const result = await onGenerate(instruks.trim());
      if (result.aiFallback) setAiFallbackMsg(true);
    } finally {
      setGenerating(false);
    }
  }

  async function handleSeatClick(podIndex: number, seatIndex: number) {
    if (!selected) {
      setSelected({ pod: podIndex, seat: seatIndex });
      return;
    }
    if (selected.pod === podIndex && selected.seat === seatIndex) {
      setSelected(null);
      return;
    }
    const { pod: p1, seat: s1 } = selected;
    setSelected(null);
    const result = await onSwap(p1, s1, podIndex, seatIndex);
    if (!result.ok) {
      setPendingSwap({ p1, s1, p2: podIndex, s2: seatIndex, names: result.locked.map((l) => l.name) });
    }
  }

  async function confirmForcedSwap() {
    if (!pendingSwap) return;
    await onSwap(pendingSwap.p1, pendingSwap.s1, pendingSwap.p2, pendingSwap.s2, true);
    setPendingSwap(null);
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm text-foreground/60">
          {updatedAt ? "Sist generert: " + new Date(updatedAt).toLocaleString("nb-NO") : "Ikke generert ennå"}
        </p>
        <div className="flex flex-wrap gap-2">
          <Button type="button" size="sm" onClick={handleGenerate} loading={generating}>
            <RefreshCw size={14} /> Generer nytt kart
          </Button>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={() => setInstruksOpen((v) => !v)}
          >
            <Sparkles size={14} /> Gi instruks
          </Button>
          <Button type="button" variant="ghost" size="sm" onClick={onOpenPresent} disabled={!hasSeating}>
            <Eye size={14} /> Vis til elevene
          </Button>
          <Button type="button" variant="ghost" size="sm" onClick={onOpenShare} disabled={!hasSeating}>
            <Users size={14} /> Del med én elev
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => window.print()}
            disabled={!hasSeating}
          >
            <Printer size={14} /> Skriv ut
          </Button>
        </div>
      </div>

      {instruksOpen && (
        <div className="flex flex-col gap-2 rounded-button border border-line p-3">
          <label className="flex flex-col gap-1.5 text-sm">
            <span className="font-medium text-foreground">Instruks til KI-en</span>
            <textarea
              value={instruks}
              onChange={(e) => setInstruks(e.target.value)}
              rows={3}
              placeholder='F.eks. «Emma skal sitte foran, og Noah og Lucas skal ikke sitte sammen»'
              className="rounded-button border border-line bg-background px-3 py-2 text-sm text-foreground placeholder:text-foreground/40 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
            />
          </label>
          <Button
            type="button"
            size="sm"
            onClick={handleGenerateWithInstruction}
            loading={generating}
            disabled={!instruks.trim()}
            className="self-start"
          >
            <Sparkles size={14} /> Generer med instruks
          </Button>
          <p className="text-xs text-foreground/50">
            Låste seter respekteres uansett. Der instruksen ikke sier noe spesifikt, fordeler KI-en resten
            noenlunde jevnt mellom gutter og jenter.
          </p>
          {aiFallbackMsg && (
            <p className="text-sm text-foreground/60">
              KI-en var ikke tilgjengelig akkurat nå, så kartet ble generert med vanlig randomisering i stedet.
            </p>
          )}
        </div>
      )}

      {pendingSwap && (
        <div className={styles.lockWarning}>
          <AlertTriangle size={16} />
          <span>{pendingSwap.names.join(" og ")} er låst til sin plass. Flytte likevel?</span>
          <div className="ml-auto flex gap-2">
            <Button type="button" variant="ghost" size="sm" onClick={() => setPendingSwap(null)}>
              Avbryt
            </Button>
            <Button type="button" size="sm" onClick={confirmForcedSwap}>
              Flytt likevel
            </Button>
          </div>
        </div>
      )}

      <Card>
        <RoomCanvas
          roomObjects={roomObjects}
          podLayout={podLayout}
          seatedPods={pods}
          students={students}
          seatsClickable
          locksEnabled
          locks={locks}
          selectedSeat={selected}
          onSeatClick={(podIndex, seatIndex) => handleSeatClick(podIndex, seatIndex)}
          onToggleLock={(podIndex, seatIndex) => onToggleLock(podIndex, seatIndex)}
        />
      </Card>
      <div className={styles.legend}>
        <span>
          <span className={styles.legendDot} style={{ background: "#2f6fb3" }} /> Gutt
        </span>
        <span>
          <span className={styles.legendDot} style={{ background: "#c23e78" }} /> Jente
        </span>
        <span>Klikk to pulter for å bytte plass manuelt</span>
        <span>Klikk hengelås-ikonet for å låse en elev fast til plassen (f.eks. ved behov for syn/hørsel)</span>
      </div>
      <div className="print-area">
        <PrintableSeatingChart
          className={className}
          chartLabel={chartLabel}
          roomObjects={roomObjects}
          podLayout={podLayout}
          pods={pods}
          students={students}
        />
      </div>
    </div>
  );
}
