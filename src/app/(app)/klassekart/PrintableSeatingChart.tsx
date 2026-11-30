import type { Pod, PodSeats, RoomObject, StudentLite } from "@/lib/klassekart/types";
import { RoomCanvas } from "./RoomCanvas";
import styles from "./klassekart.module.css";

export function PrintableSeatingChart({
  className,
  chartLabel,
  roomObjects,
  podLayout,
  pods,
  students,
}: {
  className: string;
  chartLabel: string;
  roomObjects: RoomObject[];
  podLayout: Pod[];
  pods: PodSeats;
  students: StudentLite[];
}) {
  return (
    <div className={styles.printSheet}>
      <div className={styles.printHeader}>
        <h1>{className}</h1>
        <p>
          Klassekart - {chartLabel} - skrevet ut {new Date().toLocaleDateString("nb-NO")}
        </p>
      </div>
      <RoomCanvas roomObjects={roomObjects} podLayout={podLayout} seatedPods={pods} students={students} />
      <div className={styles.legend}>
        <span>
          <span className={styles.legendDot} style={{ background: "#2f6fb3" }} /> Gutt
        </span>
        <span>
          <span className={styles.legendDot} style={{ background: "#c23e78" }} /> Jente
        </span>
      </div>
    </div>
  );
}
