import type { ReactNode } from "react";
import Link from "next/link";
import styles from "./PrizeCards.module.css";

export interface PrizeCard {
  place: string;
  prize: string | null;
  teamName: string | null;
}

export interface PrizeTeam {
  name: string;
  href: string | null;
  logo?: ReactNode;
}

// One card per team slot: the winner and runner-up are larger, every other placement shares a four-column grid.
export function PrizeCards({ prizes, teams }: { prizes: PrizeCard[]; teams?: Array<PrizeTeam | null> }) {
  const countOf = (place: string) => prizes.filter((prize) => prize.place === place).length;
  // Four columns: the first two cards take half a row each; a placement shared by two teams splits the row in half, and larger groups use one column per card so no row is left partly empty.
  const spanOf = (place: string, index: number) => (index < 2 ? 2 : countOf(place) === 2 ? 2 : 1);
  return <div className={styles.grid}>
    {prizes.map((prize, index) => {
      const team = teams?.[index];
      // A recorded recipient already shown in its computed slot is not repeated in another card.
      const recorded = prize.teamName && !teams?.some((entry) => entry?.name === prize.teamName) ? prize.teamName : null;
      const name = team?.name ?? recorded;
      return <div key={index} className={`${styles.card} ${index < 2 ? styles.top : ""}`} style={{ gridColumn: `span ${spanOf(prize.place, index)}` }}>
      <div className={styles.team}>
        {team?.logo ? <span className={styles.logo}>{team.logo}</span> : !name && <span className={styles.mark} aria-hidden="true">?</span>}
        <strong className={name ? undefined : styles.tbd}>{team?.href ? <Link href={team.href}>{team.name}</Link> : name ?? "TBD"}</strong>
      </div>
      <div className={styles.place}>{prize.place}</div>
      <div className={styles.prize}>{prize.prize ?? "TBD"}</div>
    </div>;
    })}
  </div>;
}
