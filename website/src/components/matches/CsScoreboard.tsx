"use client";

import Link from "next/link";
import { useState, type ReactNode } from "react";

import styles from "./CsScoreboard.module.css";

export type CsBoardRow = {
  key: string;
  nickname: string;
  firstName: string | null;
  lastName: string | null;
  href: string | null;
  flag: { src: string; country: string } | null;
  kills: number;
  deaths: number;
  assists: number;
  adr: number;
  rating: number;
};

export type CsBoardView = {
  key: string;
  label: string;
  summary: string;
  teams: CsBoardRow[][];
};

export type CsBoardTeam = { name: string; href: string | null; logo: ReactNode };

function tone(value: number, high: number, low: number) {
  return value >= high ? styles.good : value < low ? styles.bad : styles.even;
}

export function CsScoreboard({ teams, views, note }: { teams: CsBoardTeam[]; views: CsBoardView[]; note?: string }) {
  const [selected, setSelected] = useState(views[0]!.key);
  const view = views.find((entry) => entry.key === selected) ?? views[0]!;

  return (
    <section className="contentSection" id="scoreboard">
      <h2 className="sectionKicker">Scoreboard</h2>
      <div className={styles.board}>
        <div className={styles.tabs} role="group" aria-label="Map">
          {views.map((entry) => (
            <button key={entry.key} type="button" className={styles.tab} aria-pressed={entry.key === view.key} onClick={() => setSelected(entry.key)}>
              {entry.label}
            </button>
          ))}
        </div>
        <p className={styles.summary} aria-live="polite">{view.summary}</p>
        {teams.map((team, index) => (
          <table className={styles.table} key={team.name}>
            <caption className="srOnly">{team.name} statistics, {view.label}</caption>
            <thead>
              <tr>
                <th scope="col" className={styles.team}>
                  <span className={styles.logo}>{team.logo}</span>
                  {team.href ? <Link href={team.href}>{team.name}</Link> : team.name}
                </th>
                <th scope="col">K-D</th>
                <th scope="col">A</th>
                <th scope="col">+/-</th>
                <th scope="col">ADR</th>
                <th scope="col">Rating<small>3.0</small></th>
              </tr>
            </thead>
            <tbody>
              {view.teams[index]!.map((row) => {
                const difference = row.kills - row.deaths;
                const name = (
                  <>
                    {row.firstName && <span className={styles.legal}>{row.firstName} </span>}
                    <strong>{row.firstName || row.lastName ? `'${row.nickname}'` : row.nickname}</strong>
                    {row.lastName && <span className={styles.legal}> {row.lastName}</span>}
                  </>
                );
                return (
                  <tr key={row.key}>
                    <th scope="row">
                      <span className={styles.player}>
                        {row.flag
                          // eslint-disable-next-line @next/next/no-img-element
                          ? <img className={styles.flag} src={row.flag.src} alt={row.flag.country} title={row.flag.country} width={20} height={15} />
                          : <span className={styles.flag} />}
                        {row.href ? <Link href={row.href}>{name}</Link> : <span>{name}</span>}
                      </span>
                    </th>
                    <td>{row.kills}-{row.deaths}</td>
                    <td>{row.assists}</td>
                    <td className={tone(difference, 1, 0)}>{difference > 0 ? `+${difference}` : difference}</td>
                    <td>{row.adr.toFixed(1)}</td>
                    <td className={`${styles.rating} ${tone(row.rating, 1.05, 0.95)}`}>{row.rating.toFixed(2)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        ))}
      </div>
      {note && <p className="muted">{note}</p>}
    </section>
  );
}
