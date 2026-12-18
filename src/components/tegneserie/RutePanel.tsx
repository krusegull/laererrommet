import { RUTE_MAL, type Rute } from "@/lib/tegneserie/motor";
import { finnMotiver, finnSjanger, motivIkon, type SjangerId } from "@/lib/tegneserie/stil";
import styles from "./RutePanel.module.css";

const MOTIV_POSISJONER = [
  { top: "9%", left: "8%" },
  { top: "11%", right: "9%" },
  { bottom: "15%", left: "10%" },
];

function erLys(hex: string): boolean {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return (0.299 * r + 0.587 * g + 0.114 * b) / 255 > 0.6;
}

type RutePanelProps = {
  rute: Rute;
  ruteIndeks: number;
  sjangerId: SjangerId | string | null;
  /** Stemningsfargen eleven har valgt for denne ruta - lagt som en lett fargetone over sjangerstilen. */
  stemningFarge?: string;
  visEtikett?: boolean;
  kompakt?: boolean;
};

export default function RutePanel({
  rute,
  ruteIndeks,
  sjangerId,
  stemningFarge,
  visEtikett = false,
  kompakt = false,
}: RutePanelProps) {
  const sjanger = finnSjanger(typeof sjangerId === "string" ? sjangerId : null);
  const mal = RUTE_MAL[ruteIndeks];
  const motiver = finnMotiver(rute.bildeinstruks, sjanger.id);
  const tekstFarge = erLys(sjanger.bg) ? "#2B2420" : "#F5EFE2";

  return (
    <div
      className={`${styles.panel} ${sjanger.effekt === "noir" ? styles.noirBakgrunn : ""}`}
      style={{ background: sjanger.bg, color: tekstFarge, aspectRatio: "4 / 3" }}
    >
      {stemningFarge && (
        <div
          style={{ position: "absolute", inset: 0, background: stemningFarge, opacity: 0.22, mixBlendMode: "multiply" }}
          aria-hidden="true"
        />
      )}
      <div className={`${styles.effekt} ${styles[sjanger.effekt]}`} aria-hidden="true" />

      {motiver.map((id, i) => {
        const Ikon = motivIkon(id);
        const pos = MOTIV_POSISJONER[i] ?? MOTIV_POSISJONER[0];
        return (
          <Ikon
            key={id}
            size={kompakt ? 16 : 26}
            color={sjanger.aksent}
            style={{ position: "absolute", opacity: 0.6, ...pos }}
            aria-hidden="true"
          />
        );
      })}

      {visEtikett && mal && (
        <div
          style={{
            position: "absolute",
            top: "6px",
            left: "6px",
            fontSize: "0.65rem",
            fontWeight: 600,
            padding: "2px 7px",
            borderRadius: "999px",
            background: "rgba(0,0,0,0.35)",
            color: "#fff",
          }}
        >
          {ruteIndeks + 1}. {mal.tittel}
          {mal.pakrevd ? " · påkrevd" : ""}
        </div>
      )}

      <div
        style={{
          position: "absolute",
          inset: 0,
          display: "flex",
          flexDirection: "column",
          justifyContent: "flex-end",
          gap: "6px",
          padding: kompakt ? "6px" : "10px",
        }}
      >
        {rute.virkemiddel && (
          <span
            style={{
              alignSelf: "flex-start",
              fontSize: "0.65rem",
              fontWeight: 600,
              padding: "2px 8px",
              borderRadius: "999px",
              background: sjanger.aksent,
              color: erLys(sjanger.aksent) ? "#2B2420" : "#fff",
            }}
          >
            {rute.virkemiddel}
          </span>
        )}
        {rute.tekst && (
          <div
            style={{
              background: "rgba(255,255,255,0.9)",
              color: "#2B2420",
              borderRadius: "0.6rem",
              padding: kompakt ? "4px 7px" : "7px 10px",
              fontSize: kompakt ? "0.65rem" : "0.85rem",
              lineHeight: 1.3,
              overflow: "hidden",
              display: "-webkit-box",
              WebkitLineClamp: kompakt ? 2 : 4,
              WebkitBoxOrient: "vertical",
            }}
          >
            {rute.tekst}
          </div>
        )}
      </div>
    </div>
  );
}
