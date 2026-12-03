import { formatDate } from "@/lib/formatting/date";
import type { CSSProperties, ReactNode } from "react";
import Link from "next/link";
import { MatchCard, type MatchCardMap } from "./MatchCard";
import styles from "./PlayoffBracket.module.css";

export interface BracketTeam {
  key: string;
  name: string;
  href: string | null;
  logo?: ReactNode;
  rank?: number | null;
}

export interface BracketRound {
  name: string;
  matchFormat?: string;
  matches: Array<{ teamA: BracketTeam | null; teamB: BracketTeam | null; seedA?: number; seedB?: number; mapsA?: number | null; mapsB?: number | null; maps?: MatchCardMap[]; date?: string | null }>;
}

function Slot({ team, seed, score, lost }: { team: BracketTeam | null; seed?: number; score?: number | null; lost?: boolean }) {
  if (!team) return <div className={`${styles.slot} ${styles.tbd}`}><span className={styles.mark}>?</span><span>{seed ? `Seed ${seed}` : "TBD"}</span></div>;
  return <div className={`${styles.slot}${lost ? ` ${styles.lost}` : ""}`}>
    <span className={styles.logo}>{team.logo ?? <span className={styles.mono}>{team.name.slice(0, 2)}</span>}</span>
    {team.href ? <Link href={team.href}>{team.name}</Link> : <span>{team.name}</span>}
    {typeof score === "number" && <strong className={styles.score}>{score}</strong>}
  </div>;
}

export function PlayoffBracket({ title, rounds }: { title: string; rounds: BracketRound[] }) {
  const base = rounds[0]?.matches.length ?? 0;
  return <details className={styles.section} open>
    <summary className={styles.head}><span>{title}</span><span className={styles.chevron} aria-hidden="true" /></summary>
    <div className={styles.scroll}>
      <div className={styles.bracket}>
        {rounds.map((round, r) => {
          const span = 2 ** (r + 1);
          const last = r === rounds.length - 1;
          return <details className={styles.round} key={round.name} open>
            <summary className={styles.roundName}>{round.name}{round.matchFormat && <span className={styles.bo}>{round.matchFormat}</span>}</summary>
            <div className={styles.column} style={{ gridTemplateRows: `repeat(${base * 2}, var(--unit))` }}>
              {round.matches.map((match, i) => <div
                key={i}
                className={`${styles.match} ${r > 0 ? styles.hasIn : ""} ${last ? "" : i % 2 === 0 ? styles.up : styles.down}`}
                style={{ gridRow: `${i * span + 1} / span ${span}`, "--half": 2 ** r } as CSSProperties}
              >
                <div className={styles.box}><Slot team={match.teamA} seed={match.seedA} score={match.mapsA} lost={(match.mapsA ?? 0) < (match.mapsB ?? 0)} /><Slot team={match.teamB} seed={match.seedB} score={match.mapsB} lost={(match.mapsB ?? 0) < (match.mapsA ?? 0)} />
                  {match.teamA && match.teamB && typeof match.mapsA === "number" && typeof match.mapsB === "number" && <MatchCard
                    id={`match-card-${r}-${i}`} heading={`${round.name}${match.date ? ` \u00b7 ${formatDate(match.date)}` : ""}`}
                    teamA={match.teamA} teamB={match.teamB} mapsA={match.mapsA} mapsB={match.mapsB} maps={match.maps ?? []} />}
                </div>
              </div>)}
            </div>
          </details>;
        })}
      </div>
    </div>
  </details>;
}
