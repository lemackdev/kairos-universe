import type { ReactNode } from "react";
import Link from "next/link";
import type { CompetitionView } from "@/types/catalog";
import { SourceList } from "@/components/SourceList";
import { ArticleInfobox, ArticleLink, ArticleSection, Facts, WikiArticle, WikiTable } from "./WikiArticle";
import { CompetitionParticipants, type CompetitionParticipant, type CompetitionRosterPlayer } from "./CompetitionParticipants";
import { formatDate } from "@/lib/formatting/date";
import { LeagueResults, type LeagueResultTeam, type LeagueResultsNote, type LeagueSeriesScore } from "./LeagueResults";
import type { ScheduledMatch, ScheduleWeek } from "@/lib/leagueSchedule";
import { MapPool } from "./MapPool";
import { formatWindow, OPEN_CIRCUIT_SERIES, stageSummary } from "@/lib/openCircuit";
import { PrizeCards, type PrizeTeam } from "./PrizeCards";
import { PlayoffBracket, type BracketRound } from "./PlayoffBracket";
import { GroupMatches, GroupStage, type GroupStageMatch, type GroupStageTeam } from "./GroupStage";
import { SwissStage } from "./SwissStage";
import type { SwissPattern } from "@/lib/tournamentPattern";

const sections = [
  { id: "overview", title: "Overview" },
  { id: "prize-pool", title: "Prize Pool" }, { id: "participants", title: "Participants" },
  { id: "results", title: "Results" }, { id: "mvps", title: "MVPs" },
  { id: "game-rules", title: "Game-Specific Rules" }, { id: "related-events", title: "Related Events" },
  { id: "event-data", title: "Event Data" }, { id: "sources", title: "Sources" },
];

const tierLabels: Record<string, string> = {
  premier: "Premier", major: "Major", "tier-2": "Tier 2", "tier-3": "Tier 3",
  "tier-1-international": "Tier 1 International", "tier-2-international": "Tier 2 International",
  "world-championship": "World Championship", "tier-2-world-championship": "Tier 2 World Championship",
  "regional-tier-1": "Regional Tier 1", "regional-tier-2": "Regional Tier 2",
  "postseason-international": "Postseason International",
};

// A format line indented by two spaces is a sub-item of the line above it.
function FormatList({ rules }: { rules: string[] }) {
  const items: Array<{ text: string; children: string[] }> = [];
  for (const rule of rules) {
    const parent = items.at(-1);
    if (rule.startsWith("  ") && parent) parent.children.push(rule.trim());
    else items.push({ text: rule, children: [] });
  }
  return <ul>{items.map((item) => <li key={item.text}>{item.text}
    {item.children.length > 0 && <ul>{item.children.map((child) => <li key={child}>{child}</li>)}</ul>}
  </li>)}</ul>;
}

export function TournamentArticle({ prizeTeams, tournament, regionalField2027, participantRosters, fieldCaption = "Participants (2027)", logo, leagueResults, groupStage, swissStages, playoffs }: { swissStages?: Array<SwissPattern & { title: string }>; prizeTeams?: Array<PrizeTeam | null>; playoffs?: { title: string; rounds: BracketRound[] }; groupStage?: { format: string; advancing: number; groups: Array<{ name: string; teams: GroupStageTeam[]; matches: GroupStageMatch[] }> }; leagueResults?: { teams: LeagueResultTeam[]; weeks: ScheduleWeek[]; undatedRounds?: ScheduledMatch[][]; roundLabels?: string[]; results?: LeagueSeriesScore[]; resultsNote?: LeagueResultsNote }; tournament: CompetitionView; regionalField2027?: CompetitionParticipant[]; participantRosters?: Record<string, CompetitionRosterPlayer[]>; fieldCaption?: string; logo?: ReactNode }) {
  const tierLabel = tournament.tier ? tierLabels[tournament.tier] ?? tournament.tier : null;
  const openCircuit = tournament.seriesId === OPEN_CIRCUIT_SERIES;
  const information = [
    { label: "Game", value: tournament.gameName },
    { label: "Organizer", value: tournament.organizerName ?? tournament.organizer },
    ...(tournament.seriesName && !openCircuit ? [{ label: "Series", value: tournament.seriesName }] : []),
    { label: "Tier", value: tierLabel },
    { label: "Region", value: tournament.region },
    { label: "Location", value: openCircuit ? stageSummary(tournament).playoffCity : tournament.location }, { label: "LAN / Online", value: tournament.eventType },
    { label: "Start date", value: formatDate(tournament.startDate) },
    { label: "End date", value: formatDate(tournament.endDate) },
    { label: "Teams", value: tournament.teamsCount != null ? String(tournament.teamsCount) : null },
  ];
  return <WikiArticle title={tournament.name} kind="Tournaments" game={tournament.gameName} sections={sections}
    infobox={<ArticleInfobox title={tournament.name} monogram={tournament.name.slice(0, 1)} image={logo} groups={[
      { title: "Tournament Information", rows: information },
      { title: "Prize Pool", rows: [{ label: "Total", value: tournament.prizePool }] },
      ...(tournament.sponsors.length ? [{ title: "Sponsors", rows: tournament.sponsors.map((sponsor) => ({ label: sponsor.role, value: sponsor.name })) }] : []),
    ]} />}>
    <ArticleSection {...sections[0]!}>
      {tournament.kairosParticipating && <p><strong>KAIROS PARTICIPATING</strong></p>}
      <p>{tournament.overview ?? "The tournament overview is not yet recorded."}</p>
      <h3>Format</h3>
      {tournament.format.length ? <FormatList rules={tournament.format} /> : <p>Format TBD.</p>}
    </ArticleSection>
    <ArticleSection {...sections[1]!}>
      <p>Total prize pool: <strong>{tournament.prizePool ?? "TBD"}</strong></p>
      {tournament.prizes.length > 0 && (tournament.gameName === "Counter-Strike" || tournament.prizes.every((prize) => prize.teamName === null))
        ? <PrizeCards prizes={tournament.prizes} teams={prizeTeams} />
        : <WikiTable caption="Prize distribution" columns={["Place", "Prize", "Team"]} empty="No confirmed prize distribution recorded."
          rows={tournament.prizes.map((prize, index) => ({ key: String(index), cells: [prize.place, prize.prize, prize.teamName] }))} />}
    </ArticleSection>
    <ArticleSection {...sections[2]!}>
      <CompetitionParticipants caption={regionalField2027 ? fieldCaption : "Participants"} empty={regionalField2027 ? "No active teams recorded." : "No confirmed participants recorded."}
        teams={regionalField2027 ?? tournament.participants.map((team) => ({
          key: team.id, name: team.name, href: `/wiki/teams/${team.slug}`, roster: participantRosters?.[team.id] ?? [],
        }))} />
      {groupStage && <><h3>Group stage</h3><GroupStage groups={groupStage.groups} format={groupStage.format} advancing={groupStage.advancing} /></>}
      {swissStages?.map(({ title, ...stage }) => <div key={title}><h3>{title}</h3><SwissStage {...stage} /></div>)}
    </ArticleSection>
    <ArticleSection {...sections[3]!}>
      {groupStage && <GroupMatches title="Group stage matches" groups={groupStage.groups} />}
      {playoffs && <PlayoffBracket title={playoffs.title} rounds={playoffs.rounds} />}
      {leagueResults && <LeagueResults teams={leagueResults.teams} weeks={leagueResults.weeks} undatedRounds={leagueResults.undatedRounds} roundLabels={leagueResults.roundLabels} results={leagueResults.results} resultsNote={leagueResults.resultsNote} />}
      {openCircuit && <p>Not started: one round each weekend, {formatWindow(stageSummary(tournament).regular)}; the matchup order is not confirmed. The top six advance to an offline LAN in {stageSummary(tournament).playoffCity}, {formatWindow(stageSummary(tournament).playoffs)}; bracket, seeding, elimination format and venue are TBD.</p>}
      {(tournament.results.length > 0 || !(groupStage || swissStages || playoffs || leagueResults)) && <WikiTable caption="Tournament results" columns={["Place", "Team", "Date"]} empty="No confirmed results recorded."
        rows={tournament.results.map((result) => ({ key: result.id, cells: [result.place,
          <ArticleLink key="team" href={result.teamSlug ? `/wiki/teams/${result.teamSlug}` : null}>{result.teamName}</ArticleLink>, formatDate(result.date)] }))} />}
    </ArticleSection>
    <ArticleSection {...sections[4]!}>
      <WikiTable caption="MVPs and individual awards" columns={["Award", "Recipient"]} empty="No MVPs or individual awards recorded."
        rows={tournament.awards.map((award) => ({ key: award.id, cells: [award.name,
          <ArticleLink key="recipient" href={award.recipientHref}>{award.recipientName}</ArticleLink>] }))} />
    </ArticleSection>
    <ArticleSection {...sections[5]!}>
      {tournament.gameName === "Counter-Strike"
        ? (tournament.mapPool.length
          ? <><h3>Map pool</h3><p>Global, permanent and non-rotating.</p><MapPool maps={tournament.mapPool} /></>
          : <p>Map pool not yet recorded.</p>)
        : openCircuit
          ? <p>All series are best of three with Fearless Draft. Patch, side selection and further ruleset details are TBD.</p>
          : <p>Patch: TBD. Fearless draft, side selection, and ruleset details are not yet recorded.</p>}
    </ArticleSection>
    <ArticleSection {...sections[6]!}>
      {tournament.relatedEvents.length
        ? <ul>{tournament.relatedEvents.map((event) => <li key={event.slug}>
            <Link href={`/wiki/competitions/${event.slug}`}>{event.name}</Link></li>)}</ul>
        : <p>No related events recorded.</p>}
    </ArticleSection>
    <ArticleSection {...sections[7]!}>
      <Facts rows={[
        { label: "Invite date", value: formatDate(tournament.inviteDate) },
        { label: "Ranking date", value: formatDate(tournament.rankingDate) },
      ]} />
    </ArticleSection>
    <ArticleSection {...sections[8]!}><details><summary>Sources ({tournament.sources.length})</summary><SourceList sources={tournament.sources} /></details></ArticleSection>
  </WikiArticle>;
}
