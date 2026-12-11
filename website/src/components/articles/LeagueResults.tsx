import type { ReactNode } from "react";
import Link from "next/link";
import type { ScheduledMatch, ScheduleTeam, ScheduleWeek } from "@/lib/leagueSchedule";
import { formatDate } from "@/lib/formatting/date";
import styles from "./LeagueResults.module.css";

export interface LeagueResultTeam extends ScheduleTeam {
  href: string | null;
  logo?: ReactNode;
}

export interface LeagueSeriesScore {
  homeKey: string;
  awayKey: string;
  date: string;
  homeGames: number;
  awayGames: number;
  matchHref?: string;
}

export interface LeagueResultsNote {
  provenance: "narrated-canon" | "author-authorized-simulation";
  note: string;
}

interface Row { team: LeagueResultTeam; order: number; sW: number; sL: number; gW: number; gL: number; form: boolean[] }

const pct = (w: number, l: number) => (w + l === 0 ? null : `${Math.round((w / (w + l)) * 100)}%`);

const dayLabel = (iso: string, weekday: string) => {
  const date = new Date(`${iso}T00:00:00Z`);
  return `${weekday} ${date.getUTCDate()} ${date.toLocaleString("en-GB", { month: "short", timeZone: "UTC" })}`;
};

function TeamName({ team, small = false }: { team: LeagueResultTeam; small?: boolean }) {
  const logo = <span className={`${styles.logo}${small ? ` ${styles.logoSmall}` : ""}`}>{team.logo ?? <span className={styles.mono}>{team.name.slice(0, 2)}</span>}</span>;
  return <span className={styles.teamCell}>{logo}{team.href ? <Link href={team.href}>{team.name}</Link> : <span className="name">{team.name}</span>}</span>;
}

// Standings, head-to-head grid and weekly schedule, computed from the series results passed in (none = every record 0-0).
export function LeagueResults({ teams, weeks, undatedRounds, roundLabels, advancing = 6, results = [], resultsNote }: { teams: LeagueResultTeam[]; weeks: ScheduleWeek[]; undatedRounds?: ScheduledMatch[][]; roundLabels?: string[]; advancing?: number; results?: LeagueSeriesScore[]; resultsNote?: LeagueResultsNote }) {
  const byKey = new Map(teams.map((team) => [team.key, team]));
  const scoreOf = new Map(results.map((series) => [`${series.homeKey}|${series.awayKey}|${series.date}`, series]));
  const rows = new Map<string, Row>(teams.map((team, order) => [team.key, { team, order, sW: 0, sL: 0, gW: 0, gL: 0, form: [] }]));
  const h2h = new Map<string, number>();
  for (const series of [...results].sort((a, b) => a.date.localeCompare(b.date))) {
    const home = rows.get(series.homeKey), away = rows.get(series.awayKey);
    if (!home || !away) continue;
    const homeWon = series.homeGames > series.awayGames;
    home.gW += series.homeGames; home.gL += series.awayGames; away.gW += series.awayGames; away.gL += series.homeGames;
    if (homeWon) { home.sW++; away.sL++; } else { away.sW++; home.sL++; }
    home.form.push(homeWon); away.form.push(!homeWon);
    const winner = homeWon ? series.homeKey : series.awayKey, loser = homeWon ? series.awayKey : series.homeKey;
    h2h.set(`${winner}>${loser}`, (h2h.get(`${winner}>${loser}`) ?? 0) + 1);
  }
  const ranked = [...rows.values()].sort((a, b) => b.sW - a.sW || (b.gW - b.gL) - (a.gW - a.gL) || b.gW - a.gW || a.order - b.order);
  const tied = (a: Row, b: Row) => a.sW === b.sW && a.sL === b.sL && a.gW === b.gW && a.gL === b.gL;
  const rankOf = ranked.map((row, index) => (index > 0 && tied(row, ranked[index - 1]!) ? -1 : index + 1));
  for (let i = 0; i < rankOf.length; i++) if (rankOf[i] === -1) rankOf[i] = rankOf[i - 1]!;
  const streak = (form: boolean[]) => {
    if (!form.length) return null;
    const last = form[form.length - 1]!;
    let n = 0;
    for (let i = form.length - 1; i >= 0 && form[i] === last; i--) n++;
    return `${last ? "W" : "L"}${n}`;
  };
  const matchRow = (match: ScheduledMatch, date?: string) => {
    const home = byKey.get(match.home.key) ?? { ...match.home, href: null };
    const away = byKey.get(match.away.key) ?? { ...match.away, href: null };
    const result = date ? scoreOf.get(`${home.key}|${away.key}|${date}`) : undefined;
    const homeWon = result ? result.homeGames > result.awayGames : false;
    const score = result
      ? <span className={`${styles.score} ${styles.played}`}>{result.matchHref ? <Link href={result.matchHref}>{result.homeGames} - {result.awayGames}</Link> : `${result.homeGames} - ${result.awayGames}`}</span>
      : <span className={styles.score}>Bo3</span>;
    return <div className={styles.match} key={`${home.key}-${away.key}`}>
      <span className={`${styles.side}${result && homeWon ? ` ${styles.winner}` : ""}${result && !homeWon ? ` ${styles.loser}` : ""}`}><TeamName team={home} small /></span>
      {score}
      <span className={`${styles.side} ${styles.right}${result && !homeWon ? ` ${styles.winner}` : ""}${result && homeWon ? ` ${styles.loser}` : ""}`}><TeamName team={away} small /></span>
    </div>;
  };
  return <div className={styles.wrap}>
    {resultsNote && results.length > 0 ? <p className={styles.note}>{resultsNote.provenance === "narrated-canon" ? "Results: narrated canon." : "Results: simulated on the author's authorization, not narrated in an episode."} {resultsNote.note}</p> : null}
    <div className={styles.top}>
      <div className={styles.panel}>
        <table className={styles.table}>
          <caption>Regular season standings</caption>
          <thead><tr><th>#</th><th>Team</th><th>Series</th><th>%</th><th>Games</th><th>%</th><th>+/-</th><th>Str</th></tr></thead>
          <tbody>{ranked.map((row, index) => {
            const diff = row.gW - row.gL, series = pct(row.sW, row.sL), games = pct(row.gW, row.gL), str = streak(row.form);
            return <tr key={row.team.key} className={index < advancing ? styles.cut : undefined}>
              <td className={styles.rank}>{rankOf[index]}</td>
              <td className={styles.team}><TeamName team={row.team} /></td>
              <td>{row.sW} - {row.sL}</td><td className={styles.muted}>{series ?? "—"}</td><td>{row.gW} - {row.gL}</td><td className={styles.muted}>{games ?? "—"}</td><td>{diff > 0 ? `+${diff}` : diff}</td><td className={styles.muted}>{str ?? "—"}</td>
            </tr>;
          })}</tbody>
        </table>
      </div>
      <div className={styles.panel}>
        <table className={styles.table}>
          <caption>Head to head</caption>
          <thead><tr><th />{ranked.map(({ team }) => <th key={team.key} title={team.name}><span className={`${styles.logo} ${styles.logoSmall}`}>{team.logo ?? <span className={styles.mono}>{team.name.slice(0, 2)}</span>}</span></th>)}<th>Total</th><th>WR %</th></tr></thead>
          <tbody>{ranked.map((row) => <tr key={row.team.key}>
            <th scope="row" title={row.team.name}><span className={`${styles.logo} ${styles.logoSmall}`}>{row.team.logo ?? <span className={styles.mono}>{row.team.name.slice(0, 2)}</span>}</span></th>
            {ranked.map((column) => {
              if (row.team.key === column.team.key) return <td key={column.team.key} className={styles.diag} />;
              const w = h2h.get(`${row.team.key}>${column.team.key}`) ?? 0, l = h2h.get(`${column.team.key}>${row.team.key}`) ?? 0;
              return <td key={column.team.key} className={w + l === 0 ? styles.muted : w > l ? styles.win : l > w ? styles.loss : undefined}>{w} - {l}</td>;
            })}
            <td>{row.sW} - {row.sL}</td><td className={styles.muted}>{pct(row.sW, row.sL) ?? "—"}</td>
          </tr>)}</tbody>
        </table>
      </div>
    </div>
    <div className={styles.heading}>Match schedule</div>
    <div className={styles.weeks}>{undatedRounds ? undatedRounds.map((matches, index) => <div className={styles.week} key={index}>
      <div className={styles.weekHead}><strong>Round {index + 1}</strong><span>{roundLabels?.[index] ?? "Date TBD"}</span></div>
      {matches.map((match) => matchRow(match))}
    </div>) : weeks.map((week) => <div className={styles.week} key={week.number}>
      <div className={styles.weekHead}><strong>Week {week.number}</strong><span>{dayLabel(week.start, week.days[0]!.weekday)} – {dayLabel(week.end, week.days.at(-1)!.weekday)}</span></div>
      {week.days.map((day) => <div key={day.date}>
        <div className={styles.day} title={formatDate(day.date) ?? undefined}>{dayLabel(day.date, day.weekday)}</div>
        {day.matches.map((match) => matchRow(match, day.date))}
      </div>)}
    </div>)}</div>
  </div>;
}
