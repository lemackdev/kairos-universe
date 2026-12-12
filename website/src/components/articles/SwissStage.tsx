import type { SwissPattern } from "@/lib/tournamentPattern";
import styles from "./SwissStage.module.css";

// Fixed-coordinate drawing of a Swiss stage: one column per round, a box per record, green/red exits.
// Every slot is TBD until a field is drawn.

interface Bucket { record: string; x: number; y: number; matches: number }
interface Exit { x: number; y: number; width: number; height: number; kind: "advance" | "eliminate"; records: Array<{ record: string; teams: number }> }
/** [from x, from y, to x, to y, winners?] */
type Arrow = [number, number, number, number, boolean];
interface Layout { width: number; height: number; buckets: Bucket[]; exits: Exit[]; arrows: Arrow[] }

const BUCKET = 70, ROW = 34, SLOT = 37;

const layouts: Record<number, Layout> = {
  3: {
    width: 580, height: 484,
    buckets: [
      { record: "0:0", x: 4, y: 76, matches: 8 },
      { record: "1:0", x: 118, y: 48, matches: 4 }, { record: "0:1", x: 118, y: 260, matches: 4 },
      { record: "2:0", x: 232, y: 34, matches: 2 }, { record: "1:1", x: 232, y: 160, matches: 4 }, { record: "0:2", x: 232, y: 358, matches: 2 },
      { record: "2:1", x: 346, y: 108, matches: 3 }, { record: "1:2", x: 346, y: 258, matches: 3 },
      { record: "2:2", x: 460, y: 180, matches: 3 },
    ],
    exits: [
      { x: 346, y: 4, width: 108, height: 72, kind: "advance", records: [{ record: "3:0", teams: 2 }] },
      { x: 460, y: 4, width: 108, height: 154, kind: "advance", records: [{ record: "3:1", teams: 3 }, { record: "3:2", teams: 3 }] },
      { x: 460, y: 322, width: 108, height: 154, kind: "eliminate", records: [{ record: "1:3", teams: 3 }, { record: "2:3", teams: 3 }] },
      { x: 346, y: 404, width: 108, height: 72, kind: "eliminate", records: [{ record: "0:3", teams: 2 }] },
    ],
    arrows: [
      [78, 100, 114, 78, true], [78, 372, 114, 394, false],
      [192, 76, 228, 58, true], [192, 190, 228, 214, false], [192, 286, 228, 268, true], [192, 402, 228, 418, false],
      [306, 56, 342, 40, true], [306, 112, 342, 136, false], [306, 208, 342, 184, true], [306, 298, 342, 320, false], [306, 384, 342, 366, true], [306, 432, 342, 446, false],
      [420, 140, 456, 112, true], [420, 222, 456, 240, false], [420, 290, 456, 272, true], [420, 376, 456, 396, false],
      [514, 180, 514, 162, true], [514, 302, 514, 320, false],
    ],
  },
  2: {
    width: 466, height: 244,
    buckets: [
      { record: "0:0", x: 4, y: 50, matches: 4 },
      { record: "1:0", x: 118, y: 24, matches: 2 }, { record: "0:1", x: 118, y: 138, matches: 2 },
      { record: "1:1", x: 232, y: 90, matches: 2 },
    ],
    exits: [
      { x: 232, y: 4, width: 108, height: 72, kind: "advance", records: [{ record: "2:0", teams: 2 }] },
      { x: 232, y: 168, width: 108, height: 72, kind: "eliminate", records: [{ record: "0:2", teams: 2 }] },
      { x: 346, y: 60, width: 108, height: 72, kind: "advance", records: [{ record: "2:1", teams: 2 }] },
      { x: 346, y: 142, width: 108, height: 72, kind: "eliminate", records: [{ record: "1:2", teams: 2 }] },
    ],
    arrows: [
      [78, 72, 114, 56, true], [78, 178, 114, 194, false],
      [192, 46, 228, 36, true], [192, 84, 228, 108, false], [192, 164, 228, 146, true], [192, 202, 228, 214, false],
      [306, 108, 342, 96, true], [306, 158, 342, 176, false],
    ],
  },
};

function Slot({ cx, cy }: { cx: number; cy: number }) {
  return <g>
    <circle cx={cx} cy={cy} r={13} className={styles.slot} />
    <text x={cx} y={cy + 4} className={styles.unknown}>?</text>
  </g>;
}

function Chevrons({ arrow: [x1, y1, x2, y2, winners] }: { arrow: Arrow }) {
  const length = Math.hypot(x2 - x1, y2 - y1);
  const angle = Math.atan2(y2 - y1, x2 - x1) * 180 / Math.PI;
  const count = Math.max(2, Math.floor(length / 8));
  return <g transform={`translate(${x1} ${y1}) rotate(${angle.toFixed(1)})`} className={winners ? styles.won : styles.lost}>
    {Array.from({ length: count }, (_, index) => <path key={index} d={`M${index * (length / count)} -3.5l4 3.5l-4 3.5`} />)}
  </g>;
}

export function SwissStage({ wins }: SwissPattern) {
  const layout = layouts[wins]!;
  return <div className={styles.scroll}>
    <svg className={styles.canvas} style={{ maxWidth: layout.width * 1.4, minWidth: layout.width * 0.9 }} viewBox={`0 0 ${layout.width} ${layout.height}`} role="img"
      aria-label={`Swiss stage: ${wins} wins advance, ${wins} losses eliminate. All teams TBD.`}>
      <rect width={layout.width} height={layout.height} rx={4} className={styles.board} />
      {layout.arrows.map((arrow) => <Chevrons key={arrow.join("-")} arrow={arrow} />)}
      {layout.buckets.map((bucket) => <g key={bucket.record}>
        <text x={bucket.x} y={bucket.y - 6} className={styles.record}>{bucket.record}</text>
        {Array.from({ length: bucket.matches }, (_, index) => {
          const y = bucket.y + index * SLOT, mid = y + ROW / 2;
          return <g key={index}>
            <rect x={bucket.x} y={y} width={BUCKET} height={ROW} rx={3} className={styles.row} />
            <Slot cx={bucket.x + 16} cy={mid} />
            <text x={bucket.x + BUCKET / 2} y={mid + 3} className={styles.versus}>vs</text>
            <Slot cx={bucket.x + BUCKET - 16} cy={mid} />
          </g>;
        })}
      </g>)}
      {layout.exits.map((exit) => <g key={exit.records[0]!.record}>
        <rect x={exit.x} y={exit.y} width={exit.width} height={exit.height} rx={4} className={exit.kind === "advance" ? styles.advance : styles.eliminate} />
        {exit.records.map((entry, column) => {
          // One record: its teams sit side by side. Two records: one column each, stacked.
          const single = exit.records.length === 1;
          const center = exit.x + (exit.width / exit.records.length) * (column + 0.5);
          return <g key={entry.record}>
            <text x={center} y={exit.y + 16} className={styles.exitRecord}>{entry.record}</text>
            {Array.from({ length: entry.teams }, (_, index) => <Slot key={index}
              cx={single ? center + (index - (entry.teams - 1) / 2) * 38 : center}
              cy={single ? exit.y + 44 : exit.y + 46 + index * 40} />)}
          </g>;
        })}
      </g>)}
    </svg>
  </div>;
}
