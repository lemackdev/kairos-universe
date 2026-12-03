"use client";

import Link from "next/link";
import { useState, type ReactNode } from "react";

import type { CsBoardTeam } from "./CsScoreboard";
import styles from "./CsScoreboard.module.css";

export type LolBoardRow = {
  key: string;
  nickname: string;
  firstName: string | null;
  lastName: string | null;
  href: string | null;
  flag: { src: string; country: string } | null;
  role: ReactNode;
  champions: { name: string; src: string | null }[];
  kills: number | null;
  deaths: number | null;
  assists: number | null;
  cs: number | null;
  amount: string | null;
};

export type LolBoardView = {
  key: string;
  label: string;
  summary: string;
  details: ReactNode;
  /** One list per team; every list empty means nothing is recorded for this game. */
  teams: LolBoardRow[][];
};

const blank = "—";

export function LolScoreboard({ teams, views, amountLabel, note }: { teams: CsBoardTeam[]; views: LolBoardView[]; amountLabel: string; note?: string }) {
  const [selected, setSelected] = useState(views[0]!.key);
  const view = views.find((entry) => entry.key === selected) ?? views[0]!;

  return (
    <section className="contentSection" id="scoreboard">
      <h2 className="sectionKicker">Scoreboard</h2>
      <div className={styles.board}>
        <div className={styles.tabs} role="group" aria-label="Game">
          {views.map((entry) => (
            <button key={entry.key} type="button" className={styles.tab} aria-pressed={entry.key === view.key} onClick={() => setSelected(entry.key)}>
              {entry.label}
            </button>
          ))}
        </div>
        <p className={styles.summary} aria-live="polite">{view.summary}</p>
        {view.teams.some((rows) => rows.length > 0) && teams.map((team, index) => view.teams[index]!.length > 0 && (
          <table className={`${styles.table} ${styles.lol}`} key={team.name}>
            <caption className="srOnly">{team.name} statistics, {view.label}</caption>
            <thead>
              <tr>
                <th scope="col" className={styles.team}>
                  <span className={styles.logo}>{team.logo}</span>
                  {team.href ? <Link href={team.href}>{team.name}</Link> : team.name}
                </th>
                <th scope="col">Champ</th>
                <th scope="col">K/D/A</th>
                <th scope="col">+/-</th>
                <th scope="col">CS</th>
                <th scope="col">{amountLabel}</th>
              </tr>
            </thead>
            <tbody>
              {view.teams[index]!.map((row) => {
                const difference = row.kills === null || row.deaths === null ? null : row.kills - row.deaths;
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
                        {row.role}
                        {row.href ? <Link href={row.href}>{name}</Link> : <span>{name}</span>}
                      </span>
                    </th>
                    <td className={styles.champions}>
                      <span className={styles.championList}>
                        {row.champions.length === 0 ? blank : row.champions.map((champion) => champion.src
                          // eslint-disable-next-line @next/next/no-img-element
                          ? <img key={champion.name} className={styles.champion} src={champion.src} alt={champion.name} title={champion.name} width={28} height={28} loading="lazy" />
                          : <span key={champion.name}>{champion.name}</span>)}
                      </span>
                    </td>
                    <td>{row.kills === null ? blank : `${row.kills}/${row.deaths}/${row.assists ?? blank}`}</td>
                    <td className={difference === null ? styles.even : difference > 0 ? styles.good : difference < 0 ? styles.bad : styles.even}>
                      {difference === null ? blank : difference > 0 ? `+${difference}` : difference}
                    </td>
                    <td>{row.cs ?? blank}</td>
                    <td>{row.amount ?? blank}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        ))}
        {view.details && <div className={styles.details}>{view.details}</div>}
      </div>
      {note && <p className="muted">{note}</p>}
    </section>
  );
}
