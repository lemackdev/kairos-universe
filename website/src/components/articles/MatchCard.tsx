import type { BracketTeam } from "./PlayoffBracket";
import styles from "./MatchCard.module.css";

export interface MatchCardMap { map: string; scoreA: number | null; scoreB: number | null }

const won = (mine: number | null, theirs: number | null) => mine !== null && theirs !== null && mine > theirs;

function Side({ team, right }: { team: BracketTeam; right?: boolean }) {
  return <div className={`${styles.side}${right ? ` ${styles.right}` : ""}`}>
    <span className={styles.name}>
      {team.href ? <a href={team.href}>{team.name}</a> : <span>{team.name}</span>}
      {team.rank ? <small title="Counter-Strike world ranking">#{team.rank}</small> : null}
    </span>
    <span className={styles.logo}>{team.logo}</span>
  </div>;
}

// Native popover: the invisible button covers the bracket box, so no client-side script is needed.
export function MatchCard({ id, heading, teamA, teamB, mapsA, mapsB, maps }: {
  id: string; heading: string; teamA: BracketTeam; teamB: BracketTeam; mapsA: number; mapsB: number; maps: MatchCardMap[];
}) {
  const summary = maps.map(({ map, scoreA, scoreB }) => `${map} ${scoreA ?? "?"}-${scoreB ?? "?"}`).join(", ");
  return <>
    <button type="button" className={styles.open} popoverTarget={id} title={summary || undefined}
      aria-label={`Show match details: ${teamA.name} ${mapsA}, ${teamB.name} ${mapsB}`} />
    <div id={id} popover="auto" className={styles.card} role="dialog" aria-label={`${teamA.name} versus ${teamB.name}`}>
      <button type="button" className={styles.close} popoverTarget={id} popoverTargetAction="hide" aria-label="Close">&times;</button>
      <p className={styles.heading}>{heading}</p>
      <div className={styles.header}>
        <Side team={teamA} />
        <strong className={styles.score}>
          <span className={mapsA > mapsB ? styles.win : styles.loss}>{mapsA}</span> : <span className={mapsB > mapsA ? styles.win : styles.loss}>{mapsB}</span>
        </strong>
        <Side team={teamB} right />
      </div>
      <h4>Maps</h4>
      {maps.length ? <ol>
        {maps.map(({ map, scoreA, scoreB }, index) => <li key={index}>
          <span className={won(scoreA, scoreB) ? styles.win : undefined}>{scoreA ?? "\u2013"}</span>
          <b>{map}</b>
          <span className={won(scoreB, scoreA) ? styles.win : undefined}>{scoreB ?? "\u2013"}</span>
        </li>)}
      </ol> : <p className={styles.empty}>Map scores not recorded.</p>}
    </div>
  </>;
}
