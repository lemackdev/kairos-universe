import type { SwissPattern } from "@/lib/tournamentPattern";
import styles from "./SwissStage.module.css";

export function SwissStage({ rounds, advanced, eliminated }: SwissPattern) {
  return <>
    <div className={styles.rounds}>
      {rounds.map((round) => <section key={round.name} className={styles.round}>
        <h4>{round.name}</h4>
        {round.buckets.map((bucket) => <div key={bucket.record} className={styles.bucket}>
          <strong>{bucket.record}</strong>
          <ul>{Array.from({ length: bucket.matches }, (_, index) => <li key={index}><span>TBD</span><em>Bo3</em><span>TBD</span></li>)}</ul>
        </div>)}
      </section>)}
    </div>
    <dl className={styles.outcomes}>
      <div className={styles.advanced}><dt>Advance</dt><dd>{advanced.map((entry) => `${entry.record}: ${entry.teams} teams`).join(" · ")}</dd></div>
      <div className={styles.eliminated}><dt>Eliminated</dt><dd>{eliminated.map((entry) => `${entry.record}: ${entry.teams} teams`).join(" · ")}</dd></div>
    </dl>
  </>;
}
