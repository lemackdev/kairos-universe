import { notFound } from "next/navigation";
import { orgEmblem } from "@/components/OrgLogo";
import { formatDate } from "@/lib/formatting/date";
import { doubleRoundRobinRounds } from "@/lib/leagueSchedule";
import { OPEN_CIRCUIT_SERIES, roundWeekends } from "@/lib/openCircuit";
import { TournamentArticle } from "@/components/articles/TournamentArticle";
import { getCatalog } from "@/lib/canon/server";
import { csExternalTeams, csOrganizationSlugOf, csRankingRows, csRoleOf, fieldCaptionFor, findTier2Team, groupStageFor, groupStandings, playoffsFor, nationalitiesOf, regionCodeOfLeague, regionalCompetitionSlugs, leagueResultsFor, regionalFieldFor, rosterLeague, rosterSets } from "@/lib/external/worldState2027";
import { buildLeagueSchedule } from "@/lib/leagueSchedule";
import { buildTbdPattern, buildTbdSwissPattern, patternTeamCounts, prizeSlotTeams, quarterFinalSeedPairs, seedAdvancingTeams } from "@/lib/tournamentPattern";
import { externalLogoPath } from "@/lib/externalLogos";
import { BrandLogo } from "@/components/UniformPanel";
import { competitionLogo } from "@/lib/competitionLogos";
import { tier2LogoOrgSlug } from "@/lib/tier2Logos";
import { flagCountryFor } from "@/lib/nationalities";
import type { CompetitionParticipant, CompetitionRosterPlayer } from "@/components/articles/CompetitionParticipants";

function orgLogo(organizationSlug: string, teamName: string) {
  const path = externalLogoPath(organizationSlug);
  return path ? <img src={path} alt={`${teamName} logo`} style={{ maxWidth: "100%", maxHeight: "100%", objectFit: "contain" }} /> : undefined;
}

export function generateStaticParams() {
  return getCatalog().competitions.map((competition) => ({ slug: competition.slug }));
}
export default async function TournamentPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const catalog = getCatalog();
  const tournament = catalog.competitions.find((entry) => entry.slug === slug);
  if (!tournament) notFound();
  const worldState = catalog.worldState2027;
  const lineups = rosterSets(worldState);
  const addedPlayers = new Map(lineups.flatMap((set) => set.addedPlayers).map((player) => [player.playerId, player]));
  const scenePlayers = new Map((catalog.externalScene?.players ?? []).map((player) => [player.id, player]));
  const csTeams = csExternalTeams(worldState);
  const csPlayers = new Map((worldState?.csExternalRosters.players ?? []).map((player) => [player.playerId, player]));
  const rosterFor = (teamId: string): CompetitionRosterPlayer[] => {
    const csTeam = csTeams.find((team) => team.teamId === teamId);
    if (csTeam && worldState) return csTeam.starters.map((starter) => {
      const csPlayer = csPlayers.get(starter.playerId);
      const canonPlayer = catalog.players.find((player) => player.id === starter.playerId);
      const nationality = csPlayer?.nationality ?? canonPlayer?.nationality ?? nationalitiesOf(worldState, starter.playerId, "")[0] ?? null;
      const flag = nationality ? flagCountryFor(nationality) : undefined;
      return { name: starter.nickname, href: csPlayer ? `/wiki/players/${csPlayer.slug}` : canonPlayer ? `/wiki/players/${canonPlayer.slug}` : null, nationality, flagCode: flag?.code ?? null, role: csRoleOf(worldState, starter.playerId) };
    });

    const lineupSet = lineups.find((set) => set.teams.some((team) => team.teamId === teamId));
    const lineup = lineupSet?.teams.find((team) => team.teamId === teamId);
    if (lineup && lineupSet && worldState) return lineup.starters.map((starter) => {
      const added = addedPlayers.get(starter.playerId);
      const scenePlayer = scenePlayers.get(starter.playerId);
      const canonPlayer = catalog.players.find((player) => player.id === starter.playerId);
      const nationalities = nationalitiesOf(worldState, starter.playerId, rosterLeague(lineupSet), added?.nationality);
      const nationality = nationalities[0] ?? canonPlayer?.nationality ?? null;
      const flag = nationality ? flagCountryFor(nationality) : undefined;
      const playerSlug = added?.slug ?? scenePlayer?.slug ?? canonPlayer?.slug;
      return { name: starter.nickname, href: playerSlug ? `/wiki/players/${playerSlug}` : null, nationality, flagCode: flag?.code ?? null, role: starter.role };
    });

    const canonTeam = [...catalog.teams, ...catalog.openCircuit.teams].find((team) => team.id === teamId);
    if (canonTeam) return canonTeam.roster.filter((player) => player.rosterStatus === "active").map((player) => {
      const nationality = player.nationality ?? player.nationalities?.[0] ?? null;
      const flag = nationality ? flagCountryFor(nationality) : undefined;
      const role = player.role.toLowerCase();
      if (canonTeam.gameName === "Counter-Strike") {
        const csRole = role.includes("awp") ? (role.includes("igl") ? "IGL / AWPer" : "AWPer") : role.includes("igl") ? "IGL / Rifler" : "Rifler";
        return { name: player.nickname, href: `/wiki/players/${player.slug}`, nationality, flagCode: flag?.code ?? null, role: csRole };
      }
      const roleIcon = role.includes("top") ? "top" : role.includes("jungle") ? "jungle" : role.includes("mid") ? "mid" : role.includes("bot") || role.includes("adc") ? "bot" : role.includes("support") ? "support" : null;
      return { name: player.nickname, href: `/wiki/players/${player.slug}`, nationality, flagCode: flag?.code ?? null, role: roleIcon };
    });
    return [];
  };
  const field = regionalFieldFor(catalog.worldState2027, slug);
  const regionalField2027: CompetitionParticipant[] | undefined = field?.map((team, index) => {
    const canonTeam = catalog.teams.find((entry) => entry.id === team.teamId);
    const externalTeam = catalog.externalScene?.teams.find((entry) => entry.id === team.teamId);
    const tier2Team = findTier2Team(catalog.worldState2027, team.teamId);
    const tier2Slug = tier2Team ? tier2LogoOrgSlug(catalog.externalScene, tier2Team) : null;
    const csTeam = csExternalTeams(catalog.worldState2027).find((entry) => entry.teamId === team.teamId);
    const href = canonTeam ? `/wiki/teams/${canonTeam.slug}` : externalTeam ? `/wiki/teams/${externalTeam.slug}` : csTeam ? `/wiki/teams/${csTeam.slug}` : team.teamId.startsWith("tier2-") ? `/wiki/teams/${team.teamId}` : null;
    const logo = canonTeam ? <BrandLogo organizationId={canonTeam.organizationId} teamId={canonTeam.id} width={56} />
      : externalTeam ? (() => {
        const org = catalog.externalScene?.organizations.find((entry) => entry.id === externalTeam.organizationId);
        return org ? orgLogo(org.slug, team.name) : undefined;
      })() : tier2Slug ? orgLogo(tier2Slug, team.name)
      : csTeam && catalog.worldState2027 ? (() => {
        return orgLogo(csOrganizationSlugOf(catalog.worldState2027!, csTeam), team.name);
      })() : undefined;
    const regionalExternalLogo = team.teamId === "external-lol-team-leviatan" || team.teamId === "external-lol-team-los"
      ? orgLogo(team.teamId === "external-lol-team-leviatan" ? "external-leviatan" : "external-los", team.name)
      : undefined;
    const logoTone = ["external-fluxo-w7m", "external-furia", "external-team-liquid", "external-galions", "external-solary"].includes(externalTeam?.slug ?? tier2Slug ?? "")
      ? "dark" as const
      : undefined;
    return { key: `${team.teamId}-${index}`, name: team.name, href, logo: logo ?? regionalExternalLogo, logoTone, roster: rosterFor(team.teamId) };
  });
  const participantRosters = Object.fromEntries(tournament.participants.map((team) => [team.id, rosterFor(team.id)]));
  // The Open Circuit uses the regional-league layout; its field comes from canon participants and nothing is dated yet.
  if (tournament.seriesId === OPEN_CIRCUIT_SERIES) {
    const circuitField: CompetitionParticipant[] = tournament.participants.map((team) => {
      const kairos = catalog.teams.find((entry) => entry.id === team.id);
      return { key: team.id, name: team.name, href: `/wiki/teams/${team.slug}`, roster: rosterFor(team.id),
        logo: kairos ? <BrandLogo organizationId={kairos.organizationId} teamId={kairos.id} width={56} />
          : orgEmblem(catalog.openCircuit.teams.find((entry) => entry.id === team.id)!.organizationId, team.name) };
    });
    const teams = circuitField.map((team) => ({ key: team.key, name: team.name, href: team.href, logo: team.logo }));
    return <TournamentArticle tournament={tournament} regionalField2027={circuitField} fieldCaption="Participants (2027)"
      leagueResults={{ teams, weeks: [], undatedRounds: doubleRoundRobinRounds(teams.map(({ key, name }) => ({ key, name }))), roundLabels: roundWeekends(tournament).flatMap((weekend) => [formatDate(weekend.start)!, formatDate(weekend.end)!]) }}
      logo={competitionLogo(slug, tournament.name)} />;
  }
  const isLeague = slug in regionalCompetitionSlugs;
  const leagueResults = isLeague && regionalField2027?.length && tournament.startDate && tournament.endDate ? (() => {
    const blackouts = catalog.competitions
      .filter((entry) => entry.gameName === "League of Legends" && !(entry.slug in regionalCompetitionSlugs) && entry.tier !== "tier-3" && entry.startDate && entry.endDate)
      .map((entry) => ({ start: entry.startDate!, end: entry.endDate! }));
    const teams = regionalField2027.map((team) => ({ key: team.key, name: team.name, href: team.href, logo: team.logo }));
    const keyOf = (teamId: string) => regionalField2027[(field ?? []).findIndex((entry) => entry.teamId === teamId)]?.key;
    const recorded = leagueResultsFor(worldState, slug);
    const results = (recorded?.series ?? []).flatMap((series) => {
      const homeKey = keyOf(series.homeTeamId), awayKey = keyOf(series.awayTeamId);
      return homeKey && awayKey ? [{ homeKey, awayKey, date: series.date, homeGames: series.homeGames, awayGames: series.awayGames, matchHref: series.matchId ? `/wiki/matches/${series.matchId}` : undefined }] : [];
    });
    return { teams, weeks: buildLeagueSchedule(teams, tournament.startDate, tournament.endDate, blackouts), results, resultsNote: recorded ? { provenance: recorded.provenance, note: recorded.note } : undefined };
  })() : undefined;
  const drawn = groupStageFor(worldState, slug);
  const groupStage = drawn && regionalField2027 ? (() => {
    const teamOf = (teamId: string) => {
      const team = regionalField2027[(field ?? []).findIndex((entry) => entry.teamId === teamId)]!;
      return { key: team.key, name: team.name, href: team.href, logo: team.logo };
    };
    return {
      format: drawn.format, advancing: drawn.advancing,
      groups: drawn.groups.map((group) => ({
        name: group.name,
        teams: groupStandings(group, (teamId) => teamOf(teamId).name).map((row) => ({ ...teamOf(row.teamId), wins: row.wins, losses: row.losses, maps: row.maps, roundsWon: row.roundsWon, roundsLost: row.roundsLost, roundDiff: row.roundDiff, roundsKnown: row.roundsKnown })),
        matches: (group.matches ?? []).map((match) => ({ round: match.round, key: `${match.teamAId}-${match.teamBId}`, teamA: teamOf(match.teamAId), teamB: teamOf(match.teamBId), format: match.format, mapsA: match.mapsA, mapsB: match.mapsB, date: match.date ?? null, maps: match.maps })),
      })),
    };
  })() : undefined;
  const bracket = playoffsFor(worldState, slug);
  const worldRank = new Map(tournament.gameName === "Counter-Strike" ? csRankingRows(worldState).map((row) => [row.teamId, row.position]) : []);
  const nameOf = (teamId: string) => regionalField2027?.[(field ?? []).findIndex((entry) => entry.teamId === teamId)]?.name ?? teamId;
  // 16-team rule: once every group match is played, the eight advancing teams are seeded from the group results and the quarter-finals are 1-8, 4-5, 2-7, 3-6.
  const sixteenTeamStage = drawn !== null && drawn.groups.length === 4;
  const groupsComplete = drawn !== null && drawn.groups.every((group) => (group.matches?.length ?? 0) > 0 && group.matches!.every((match) => match.mapsA !== null && match.mapsB !== null));
  const seedOrder = drawn && groupsComplete
    ? seedAdvancingTeams(drawn.groups.map((group) => ({ complete: true, rows: groupStandings(group, nameOf).map((row) => ({ teamId: row.teamId, name: nameOf(row.teamId), wins: row.wins, roundDiff: row.roundDiff })) })), drawn.advancing)
    : null;
  const playoffs = bracket && regionalField2027 ? {
    title: bracket.name,
    rounds: bracket.rounds.map((round, roundIndex) => ({ name: round.name, matchFormat: round.matchFormat, matches: round.matches.map((match, matchIndex) => {
      const slot = (teamId: string | null) => {
        if (!teamId) return null;
        const team = regionalField2027[(field ?? []).findIndex((entry) => entry.teamId === teamId)]!;
        return { key: team.key, name: team.name, href: team.href, logo: team.logo, rank: worldRank.get(teamId) ?? null };
      };
      const score = { mapsA: match.mapsA ?? null, mapsB: match.mapsB ?? null, maps: match.maps, date: match.date ?? null };
      // A narrated pairing overrides the seeding rule: the other slots then stay TBD instead of being seeded.
      if (roundIndex === 0 && sixteenTeamStage && !round.matches.some((entry) => entry.teamAId || entry.teamBId)) {
        const [seedA, seedB] = quarterFinalSeedPairs[matchIndex]!;
        return { teamA: slot(match.teamAId ?? seedOrder?.[seedA - 1] ?? null), teamB: slot(match.teamBId ?? seedOrder?.[seedB - 1] ?? null), seedA, seedB, ...score };
      }
      return { teamA: slot(match.teamAId), teamB: slot(match.teamBId), ...score };
    }) })),
  } : undefined;
  const prizeTeams = drawn && regionalField2027 && tournament.prizes.length > 0 ? prizeSlotTeams(
    tournament.prizes.length,
    groupsComplete ? drawn.groups.map((group) => groupStandings(group, nameOf).slice(drawn.advancing).map((row) => row.teamId)) : [],
    bracket?.rounds.map((round) => round.matches) ?? [],
  ).map((teamId) => {
    const team = teamId ? regionalField2027[(field ?? []).findIndex((entry) => entry.teamId === teamId)] : undefined;
    return team ? { name: team.name, href: team.href, logo: team.logo } : null;
  }) : undefined;
  // Majors have two 16-team Swiss stages ("Stage 1:" / "Stage 2:" lines); other Swiss events have one of 8 or 16.
  const twoStage = tournament.format.some((line) => line.startsWith("Stage 2:"));
  const swissSize = twoStage ? 16 : tournament.teamsCount === 8 || tournament.teamsCount === 16 ? tournament.teamsCount : null;
  const swiss = !drawn && swissSize && (twoStage || tournament.format.some((line) => line.startsWith("Swiss stage:") || line.includes("(Swiss Stage)"))) ? buildTbdSwissPattern(swissSize) : null;
  const swissStages = swiss ? (twoStage ? ["Stage 1", "Stage 2"] : ["Swiss stage"]).map((title) => ({ title, ...swiss.swissStage })) : undefined;
  const tbdPattern = !swiss && !drawn && tournament.gameName === "Counter-Strike" && tournament.teamsCount !== null && (patternTeamCounts as readonly number[]).includes(tournament.teamsCount) ? buildTbdPattern(tournament.teamsCount) : null;
  return <TournamentArticle prizeTeams={prizeTeams} playoffs={playoffs ?? swiss?.playoffs ?? tbdPattern?.playoffs} swissStages={swissStages} groupStage={groupStage ?? tbdPattern?.groupStage} leagueResults={leagueResults} tournament={tournament} regionalField2027={regionalField2027} participantRosters={participantRosters} fieldCaption={fieldCaptionFor(worldState, slug)} logo={competitionLogo(slug, tournament.name)} />;
}


