import { orgEmblem } from "@/components/OrgLogo";
import { RoleIcon } from "@/components/RoleIcon";
import { BrandLogo } from "@/components/UniformPanel";
import { LolScoreboard, type LolBoardRow, type LolBoardView } from "@/components/matches/LolScoreboard";
import { ProvenanceBadge } from "@/components/matches/ProvenanceBadge";
import styles from "@/components/matches/CsScoreboard.module.css";
import { championIconSrc } from "@/lib/champions";
import { legalNameOf, listAllTier2Teams, nationalitiesOf, rosterLeague, rosterSets } from "@/lib/external/worldState2027";
import { splitName } from "@/lib/matches/names";
import { flagCountryFor, flagPath } from "@/lib/nationalities";
import { tier2LogoOrgSlug } from "@/lib/tier2Logos";
import type { KairospediaCatalog, MatchView } from "@/types/catalog";

type SidePlayer = { playerId: string | null; displayName: string; role: string; champion: string; kills: number; deaths: number; assists?: number; cs: number; gold?: number };
type Side = { teamId: string; teamName: string; kills: number; deaths: number; gold: number; towers: number; dragons: number; barons: number; heralds: number; bans: string[]; players: SidePlayer[] };
type ScrimLine = { playerId: string; displayName: string; champion: string; kills: number; deaths: number; assists: number; cs: number; damageThousands: number };
type ScrimTotal = { playerId: string; displayName: string; kda: string; damageThousands: number };
export type LolGame = {
  number: number;
  winnerTeamId: string;
  durationMinutes?: number | null;
  provenance: string;
  provenanceNote?: string;
  narrative?: string;
  mvpNickname?: string;
  knownEvents?: string[];
  sides?: Side[];
  playerLines?: ScrimLine[];
  /** Opponent box score on a scrim sheet, where the source gives one. */
  opponentLines?: (Omit<ScrimLine, "playerId"> & { playerId: string | null })[];
  kairosKills?: number;
  opponentKills?: number;
  picks?: Record<string, string>;
  opponentPicks?: Record<string, string>;
};

type Identity = Pick<LolBoardRow, "key" | "nickname" | "firstName" | "lastName" | "href" | "flag" | "role">;
type Stats = Pick<LolBoardRow, "champions" | "kills" | "deaths" | "assists" | "cs" | "amount">;

const noStats: Stats = { champions: [], kills: null, deaths: null, assists: null, cs: null, amount: null };

function champions(names: string[]) {
  return [...new Set(names.filter(Boolean))].map((name) => ({ name, src: championIconSrc(name) }));
}

function sum(values: (number | null | undefined)[]) {
  return values.some((value) => value === null || value === undefined) ? null : (values as number[]).reduce((total, value) => total + value, 0);
}

function flagFor(nationality: string | null | undefined) {
  const flag = nationality ? flagCountryFor(nationality) : null;
  return flag ? { src: flagPath(flag.code), country: flag.country } : null;
}

function roleNode(role: string | null | undefined) {
  return role ? <RoleIcon role={role} /> : null;
}

/** Resolves a recorded player by id or nickname; unknown opponents keep the recorded name only. */
function identity(catalog: KairospediaCatalog, playerId: string | null, displayName: string, role?: string): Identity {
  const nick = displayName.toLowerCase();
  const canon = [...catalog.players, ...catalog.openCircuit.players].find((player) => player.id === playerId || player.nickname.toLowerCase() === nick);
  if (canon) {
    return { key: canon.id, nickname: canon.nickname, ...splitName(canon.realName, canon.nickname), href: `/wiki/players/${canon.slug}`, flag: flagFor(canon.nationality), role: roleNode(role ?? canon.role) };
  }
  const worldState = catalog.worldState2027;
  const sets = rosterSets(worldState);
  const scene = catalog.externalScene?.players.find((player) => player.nickname.toLowerCase() === nick);
  const added = sets.flatMap((set) => set.addedPlayers).find((player) => player.nickname.toLowerCase() === nick);
  const id = scene?.id ?? added?.playerId;
  const set = sets.find((entry) => entry.teams.some((team) => team.starters.some((starter) => starter.playerId === id)));
  const starter = set?.teams.flatMap((team) => team.starters).find((entry) => entry.playerId === id);
  const nationality = id ? nationalitiesOf(worldState, id, set ? rosterLeague(set) : "", added?.nationality)[0] : null;
  const slug = added?.slug ?? scene?.slug;
  const nickname = added?.nickname ?? scene?.nickname ?? displayName;
  return { key: id ?? displayName, nickname, ...splitName(id ? legalNameOf(worldState, id) : null, nickname), href: slug ? `/wiki/players/${slug}` : null, flag: flagFor(nationality), role: roleNode(role ?? starter?.role) };
}

function team(catalog: KairospediaCatalog, teamId: string, name: string) {
  const canon = catalog.teams.find((entry) => entry.id === teamId);
  if (canon) return { name, href: `/wiki/teams/${canon.slug}`, logo: <BrandLogo organizationId={canon.organizationId} teamId={canon.id} width={28} /> };
  const circuit = catalog.openCircuit.teams.find((entry) => entry.id === teamId);
  if (circuit) {
    const organization = catalog.openCircuit.organizations.find((entry) => entry.id === circuit.organizationId);
    return { name, href: `/wiki/teams/${circuit.slug}`, logo: organization ? orgEmblem(organization.slug, name, 28) ?? null : null };
  }
  const scene = catalog.externalScene?.teams.find((entry) => entry.name === name && entry.gameId.includes("league"))
    ?? catalog.externalScene?.teams.find((entry) => entry.name === name);
  if (scene) {
    const organization = catalog.externalScene!.organizations.find((entry) => entry.id === scene.organizationId);
    return { name, href: `/wiki/teams/${scene.slug}`, logo: organization ? orgEmblem(organization.slug, name, 28) ?? null : null };
  }
  const tier2 = listAllTier2Teams(catalog.worldState2027).find((entry) => entry.name === name);
  const slug = tier2 ? tier2LogoOrgSlug(catalog.externalScene, tier2) : null;
  return { name, href: tier2 ? `/wiki/teams/${tier2.teamId}` : null, logo: slug ? orgEmblem(slug, name, 28) ?? null : null };
}

function Bans({ side }: { side: Side }) {
  if (!side.bans?.length) return null;
  return (
    <p className={styles.bans}>
      <span>{side.teamName} bans:</span>
      {side.bans.map((ban) => {
        const src = championIconSrc(ban);
        // eslint-disable-next-line @next/next/no-img-element
        return src ? <img key={ban} src={src} alt={ban} title={ban} width={22} height={22} loading="lazy" /> : <span key={ban}>{ban}</span>;
      })}
    </p>
  );
}

/** Full two-sided box scores (gold recorded, damage not). */
function sideViews(catalog: KairospediaCatalog, ids: string[], names: string[], games: LolGame[]): LolBoardView[] {
  const sideOf = (game: LolGame, teamId: string) => game.sides?.find((side) => side.teamId === teamId);
  const gold = (value: number | null) => value === null ? null : value.toLocaleString("en-US");
  const row = (lines: SidePlayer[]): LolBoardRow => {
    const first = lines[0]!;
    return {
      ...identity(catalog, first.playerId, first.displayName, first.role),
      champions: champions(lines.map((line) => line.champion)),
      kills: sum(lines.map((line) => line.kills)),
      deaths: sum(lines.map((line) => line.deaths)),
      assists: sum(lines.map((line) => line.assists)),
      cs: sum(lines.map((line) => line.cs)),
      amount: gold(sum(lines.map((line) => line.gold))),
    };
  };
  const series = ids.map((teamId) => {
    const players = new Map<string, SidePlayer[]>();
    for (const line of games.flatMap((game) => sideOf(game, teamId)?.players ?? [])) {
      const key = line.playerId ?? line.displayName;
      players.set(key, [...(players.get(key) ?? []), line]);
    }
    return [...players.values()].map(row);
  });
  const objectives = (side: Side) => `${side.teamName}: ${side.kills} kills, ${side.towers} towers, ${side.dragons} dragons, ${side.barons} barons${side.heralds ? `, ${side.heralds} heralds` : ""}, ${side.gold.toLocaleString("en-US")} gold`;
  return [
    { key: "all", label: "All games", summary: `${games.length} games`, details: null, teams: series },
    ...games.map((game) => {
      const winner = names[ids.indexOf(game.winnerTeamId)];
      const sides = ids.map((teamId) => sideOf(game, teamId));
      return {
        key: `game-${game.number}`,
        label: `Game ${game.number}`,
        summary: [`Game ${game.number}`, winner ? `${winner} win` : null, game.durationMinutes ? `${game.durationMinutes} min` : null, game.mvpNickname ? `MVP ${game.mvpNickname}` : null].filter(Boolean).join(" · "),
        details: (
          <>
            <p><ProvenanceBadge provenance={game.provenance} /></p>
            {sides.map((side) => side && <p key={side.teamId}>{objectives(side)}</p>)}
            {sides.map((side) => side && <Bans key={side.teamId} side={side} />)}
            {game.narrative && <p>{game.narrative}</p>}
            {game.knownEvents && game.knownEvents.length > 0 && <ul>{game.knownEvents.map((event) => <li key={event}>{event}</li>)}</ul>}
            {game.provenanceNote && <p className="muted">{game.provenanceNote}</p>}
          </>
        ),
        teams: sides.map((side) => (side?.players ?? []).map((line) => row([line]))),
      };
    }),
  ];
}

/** Scrim sheets: Kairos box score with damage; opponents carry statistics only where recorded, otherwise just their draft. */
function scrimViews(catalog: KairospediaCatalog, match: MatchView, games: LolGame[]): LolBoardView[] {
  const draft = (match.result?.opponentDraft as Record<string, string> | undefined) ?? {};
  const totals = match.result?.seriesTotals as ScrimTotal[] | undefined;
  const detailed = games.filter((game) => game.playerLines);
  const damage = (value: number | null) => value === null ? null : `${value.toFixed(1)}k`;
  const opponents = (picks: Record<string, string>) => Object.entries(picks).map(([name, champion]) => ({ ...identity(catalog, null, name), ...noStats, champions: champions([champion]) }));
  const playedBy = (playerId: string, displayName: string) => games.flatMap((game) => [
    ...(game.playerLines?.filter((line) => line.playerId === playerId).map((line) => line.champion) ?? []),
    ...(game.playerLines ? [] : [game.picks?.[displayName] ?? ""]),
  ]);
  const opponentRow = (line: NonNullable<LolGame["opponentLines"]>[number]): LolBoardRow => ({ ...identity(catalog, line.playerId, line.displayName), champions: champions([line.champion]), kills: line.kills, deaths: line.deaths, assists: line.assists, cs: line.cs, amount: damage(line.damageThousands) });
  const theirGames = games.filter((game) => game.opponentLines);
  const theirSeries: LolBoardRow[] = (theirGames[0]?.opponentLines ?? []).map((entry) => {
    const lines = theirGames.flatMap((game) => game.opponentLines!.filter((line) => line.displayName === entry.displayName));
    return {
      ...identity(catalog, entry.playerId, entry.displayName),
      champions: champions(lines.map((line) => line.champion)),
      kills: sum(lines.map((line) => line.kills)),
      deaths: sum(lines.map((line) => line.deaths)),
      assists: sum(lines.map((line) => line.assists)),
      cs: sum(lines.map((line) => line.cs)),
      amount: damage(sum(lines.map((line) => line.damageThousands))),
    };
  });
  const roster = totals ?? detailed[0]?.playerLines ?? [];
  const series: LolBoardRow[] = roster.map((entry) => {
    const lines = detailed.flatMap((game) => game.playerLines!.filter((line) => line.playerId === entry.playerId));
    const recorded = totals?.find((total) => total.playerId === entry.playerId);
    const [kills, deaths, assists] = recorded ? recorded.kda.split("/").map(Number) : [sum(lines.map((line) => line.kills)), sum(lines.map((line) => line.deaths)), sum(lines.map((line) => line.assists))];
    return {
      ...identity(catalog, entry.playerId, entry.displayName),
      champions: champions(playedBy(entry.playerId, entry.displayName)),
      kills: kills ?? null,
      deaths: deaths ?? null,
      assists: assists ?? null,
      cs: detailed.length === games.length ? sum(lines.map((line) => line.cs)) : null,
      amount: damage(recorded?.damageThousands ?? sum(lines.map((line) => line.damageThousands))),
    };
  });
  const allSummary = totals ? `Recorded series totals, ${games.length} games` : `Totals cover the recorded box score only (${detailed.map((game) => `Game ${game.number}`).join(", ")})`;
  return [
    { key: "all", label: "All games", summary: allSummary, details: null, teams: [series, theirSeries.length ? theirSeries : opponents(draft)] },
    ...games.map((game) => {
      const won = game.winnerTeamId === match.teamAId ? match.teamAName : match.teamBName;
      const score = typeof game.kairosKills === "number" ? `Kills ${game.kairosKills}–${game.opponentKills}` : null;
      const kairos = game.playerLines
        ? game.playerLines.map((line) => ({ ...identity(catalog, line.playerId, line.displayName), champions: champions([line.champion]), kills: line.kills, deaths: line.deaths, assists: line.assists, cs: line.cs, amount: damage(line.damageThousands) }))
        : Object.entries(game.picks ?? {}).map(([name, champion]) => ({ ...identity(catalog, null, name), ...noStats, champions: champions([champion]) }));
      const theirs = game.opponentLines ? game.opponentLines.map(opponentRow) : opponents(game.opponentPicks ?? (game.playerLines ? draft : {}));
      const nothing = !game.playerLines && !kairos.length && !theirs.length;
      return {
        key: `game-${game.number}`,
        label: `Game ${game.number}`,
        summary: [`Game ${game.number}`, `${won} win`, score, game.durationMinutes ? `${game.durationMinutes} min` : null, nothing ? "no player statistics recorded" : null].filter(Boolean).join(" · "),
        details: null,
        teams: [kairos, theirs],
      };
    }),
  ];
}

export function LolMatchStats({ catalog, match, games }: { catalog: KairospediaCatalog; match: MatchView; games: LolGame[] }) {
  const ids = [match.teamAId, match.teamBId];
  const names = [match.teamAName, match.teamBName];
  const twoSided = games.some((game) => game.sides);
  const note = twoSided || games.some((game) => game.opponentLines) ? undefined : "Opponent statistics are not recorded; only their champion picks are shown.";
  return (
    <LolScoreboard
      teams={ids.map((id, index) => team(catalog, id, names[index]!))}
      views={twoSided ? sideViews(catalog, ids, names, games) : scrimViews(catalog, match, games)}
      amountLabel={twoSided ? "Gold" : "Damage"}
      note={note}
    />
  );
}
