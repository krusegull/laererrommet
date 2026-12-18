"use client";

import { useEffect, useRef, useState } from "react";
import { Play, Pause, SkipForward } from "lucide-react";
import { Button } from "@/components/ui/Button";
import RutePanel from "./RutePanel";
import type { Rute } from "@/lib/tegneserie/motor";

const VARIGHET_UTEN_TALE_MS = 4200;

/** Null-kostnads avspilling: Web Speech API (SpeechSynthesis) leser rutetekst høyt og
 * bytter rute automatisk. Faller tilbake til en tidsstyrt visning hvis nettleseren ikke
 * støtter tale - ingen eksterne API-kall uansett. */
export default function Avspilling({ ruter, sjangerId }: { ruter: Rute[]; sjangerId: string | null }) {
  const [spiller, setSpiller] = useState(false);
  const [indeks, setIndeks] = useState(0);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const taleStøttes = typeof window !== "undefined" && "speechSynthesis" in window;

  useEffect(() => {
    if (!spiller) {
      if (timerRef.current) clearTimeout(timerRef.current);
      if (taleStøttes) window.speechSynthesis.cancel();
      return;
    }

    function nesteEllerStopp() {
      setIndeks((i) => {
        if (i < ruter.length - 1) return i + 1;
        setSpiller(false);
        return 0;
      });
    }

    const rute = ruter[indeks];
    if (taleStøttes && rute.tekst.trim()) {
      const utt = new SpeechSynthesisUtterance(rute.tekst);
      utt.lang = "nb-NO";
      utt.onend = nesteEllerStopp;
      utt.onerror = nesteEllerStopp;
      window.speechSynthesis.cancel();
      window.speechSynthesis.speak(utt);
    } else {
      timerRef.current = setTimeout(nesteEllerStopp, VARIGHET_UTEN_TALE_MS);
    }

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
      if (taleStøttes) window.speechSynthesis.cancel();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [spiller, indeks]);

  if (ruter.every((r) => !r.tekst.trim())) return null;

  return (
    <div className="mb-5 overflow-hidden rounded-2xl border border-line">
      <RutePanel rute={ruter[indeks]} ruteIndeks={indeks} sjangerId={sjangerId} visEtikett />
      <div className="flex items-center justify-between gap-2 bg-background-subtle px-3 py-2">
        <Button
          variant="secondary"
          onClick={() => setSpiller((v) => !v)}
          aria-label={spiller ? "Pause avspilling" : "Spill av tegneserien med opplesning"}
        >
          {spiller ? <Pause className="h-4 w-4" aria-hidden="true" /> : <Play className="h-4 w-4" aria-hidden="true" />}
          {spiller ? "Pause" : taleStøttes ? "Spill av med opplesning" : "Spill av"}
        </Button>
        <button
          type="button"
          onClick={() => {
            setSpiller(false);
            setIndeks((i) => (i + 1) % ruter.length);
          }}
          className="flex items-center gap-1 text-xs font-medium opacity-70 hover:opacity-100"
        >
          <SkipForward className="h-3.5 w-3.5" aria-hidden="true" /> Rute {indeks + 1} av {ruter.length}
        </button>
      </div>
    </div>
  );
}
