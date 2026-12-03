import { orgEmblem } from "@/components/OrgLogo";
import { BrandLogo } from "@/components/UniformPanel";
import { CsScoreboard, type CsBoardRow, type CsBoardView } from "@/components/matches/CsScoreboard";
import { csExternalPlayers, csExternalTeams, csOrganizationSlugOf } from "@/lib/external/worldState2027";
import { csMapLines, csSeriesLines, type CsScoreGame, type CsStatLine, type CsTotalLine } from "@/lib/matches/csStats";
import { splitName } from "@/lib/matches/names";
import { flagCountryFor, flagPath } from "@/lib/nationalities";
import type { KairospediaCatalog, MatchView } from "@/types/catalog";

function toRow(catalog: KairospediaCatalog, line: CsTotalLine): CsBoardRow {
  const canon = catalog.players.find((player) => player.id === line.playerId);
  const external = canon ? undefined : csExternalPlayers(catalog.worldState2027).find((player) => player.playerId === line.playerId);
  const nickname = canon?.nickname ?? external?.nickname ?? line.displayName;
  const nationality = canon?.nationality ?? external?.nationality;
  const flag = nationality ? flagCountryFor(nationality) : null;
  const slug = canon?.slug ?? external?.slug;
  return {
    key: line.playerId === "TBD" ? line.displayName : line.playerId,
    nickname,
    ...splitName(canon?.realName ?? external?.legalName, nickname),
    href: slug ? `/wiki/players/${slug}` : null,
    flag: flag ? { src: flagPath(flag.code), country: flag.country } : null,
    kills: line.kills,
    deaths: line.deaths,
    assists: line.assists,
    adr: line.adr,
    rating: line.rating,
  };
}

function toTeam(catalog: KairospediaCatalog, teamId: string, name: string) {
  const canon = catalog.teams.find((team) => team.id === teamId);
  if (canon) return { name, href: `/wiki/teams/${canon.slug}`, logo: <BrandLogo organizationId={canon.organizationId} teamId={canon.id} width={28} /> };
  const external = csExternalTeams(catalog.worldState2027).find((team) => team.teamId === teamId);
  if (!external || !catalog.worldState2027) return { name, href: null, logo: null };
  return { name, href: `/wiki/teams/${external.slug}`, logo: orgEmblem(csOrganizationSlugOf(catalog.worldState2027, external), name, 28) ?? null };
}

export function CsMatchStats({ catalog, match, games }: { catalog: KairospediaCatalog; match: MatchView; games: CsScoreGame[] }) {
  const sides = [
    { id: match.teamAId, name: match.teamAName },
    { id: match.teamBId, name: match.teamBName },
  ];
  const recorded = (match.result?.seriesAggregate as CsStatLine[] | undefined) ?? [];
  const score = (game: CsScoreGame) => `${sides[0]!.name} ${game.kairosRounds ?? game.mainRounds}–${game.opponentRounds ?? game.academyRounds} ${sides[1]!.name}`;
  const pick = (game: CsScoreGame) => !game.pickedBy || game.pickedBy === "TBD" ? null : game.pickedBy === "decider" ? "Deciding map" : `${game.pickedBy} pick`;
  const views: CsBoardView[] = [
    {
      key: "all",
      label: "All maps",
      summary: `${games.length} maps, ${games.reduce((sum, game) => sum + game.roundsPlayed, 0)} rounds`,
      teams: sides.map((side) => csSeriesLines(games, side.id, recorded).map((line) => toRow(catalog, line))),
    },
    ...games.map((game) => ({
      key: `map-${game.number}`,
      label: game.map,
      summary: [`Map ${game.number}`, score(game), game.overtime ? "overtime" : null, pick(game)].filter(Boolean).join(" · "),
      teams: sides.map((side) => csMapLines(game, side.id).map((line) => toRow(catalog, line))),
    })),
  ];
  return <CsScoreboard teams={sides.map((side) => toTeam(catalog, side.id, side.name))} views={views} note={match.result?.opponentStatsNote as string | undefined} />;
}
