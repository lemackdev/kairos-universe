import Link from "next/link";

import { LocationValue } from "@/components/LocationValue";
import { orgEmblem } from "@/components/OrgLogo";
import { SourceList } from "@/components/SourceList";
import { formatWindow, openCircuitSplits, OPEN_CIRCUIT_NAME, roundRobinPairings, stageSummary } from "@/lib/openCircuit";
import type { KairospediaCatalog, OrganizationView, TeamView } from "@/types/catalog";
import { TeamArticle } from "./TeamArticle";
import { ArticleInfobox, ArticleLink, ArticleSection, WikiArticle, WikiTable } from "./WikiArticle";

const headquartersOf = (organization: OrganizationView) => organization.headquarters
  ? [organization.headquarters.city, organization.headquarters.region, organization.headquarters.country].join(", ")
  : "TBD";

/** Both splits with the team's seven opponents, two series each; the matchup order within each window is not confirmed. */
export function OpenCircuitSchedule({ catalog, teamId }: { catalog: KairospediaCatalog; teamId: string }) {
  const splits = openCircuitSplits(catalog).filter((split) => split.participants.some((team) => team.id === teamId));
  if (!splits.length) return null;
  return <>
    <h3>{OPEN_CIRCUIT_NAME}</h3>
    {splits.map((split) => {
      const opponents = roundRobinPairings(split.participants)
        .flatMap(([a, b]) => a.id === teamId ? [b] : b.id === teamId ? [a] : []);
      return <WikiTable key={split.id} caption={`Split ${split.splitNumber}: planned regular season, not started (playoffs in ${stageSummary(split).playoffCity})`}
        columns={["Opponent", "Format", "Window"]} empty="No planned series." rows={opponents.map((opponent) => ({ key: opponent.id, cells: [
          <ArticleLink key="team" href={`/wiki/teams/${opponent.slug}`}>{opponent.name}</ArticleLink>, "2 × Bo3, online", formatWindow(stageSummary(split).regular),
        ] }))} />;
    })}
    <p>{splits.map((split) => <span key={split.id}><Link href={`/wiki/competitions/${split.slug}`}>{split.name}</Link>{" "}</span>)}</p>
  </>;
}

export function OpenCircuitTeamArticle({ team, organization, catalog }: { team: TeamView; organization: OrganizationView; catalog: KairospediaCatalog }) {
  return <TeamArticle external team={team} organization={organization}
    logo={orgEmblem(organization.slug, team.name)}
    extraFacts={[
      { label: "Headquarters", value: headquartersOf(organization) },
      { label: "Tier", value: "Tier 3" },
      { label: "Competition", value: <Link href="/wiki/world#2027-tier-3">{OPEN_CIRCUIT_NAME}</Link> },
    ]}
    overview={<>
      <p><strong>{team.name}</strong> is the League of Legends team of <Link href={`/wiki/organizations/${organization.slug}`}>{organization.name}</Link> and one of eight teams in the 2027 {OPEN_CIRCUIT_NAME} (North America, Tier 3). The competition has not started.</p>
      {organization.description && <p>{organization.description}</p>}
    </>}
    schedule={<OpenCircuitSchedule catalog={catalog} teamId={team.id} />} />;
}

export function OpenCircuitOrganizationArticle({ organization, catalog }: { organization: OrganizationView; catalog: KairospediaCatalog }) {
  const teams = catalog.openCircuit.teams.filter((team) => organization.teamIds.includes(team.id));
  const sections = ["Overview", "Teams", "Lineup", "Competitions", "Sources"].map((title) => ({ title, id: title.toLowerCase() }));
  return <WikiArticle title={organization.name} kind="Organizations" game="League of Legends" sections={sections}
    infobox={<ArticleInfobox title={organization.name} monogram={organization.shortName.slice(0, 2)} image={orgEmblem(organization.slug, organization.name)} groups={[
      { title: "Organization Information", rows: [
        { label: "Headquarters", value: headquartersOf(organization) },
        { label: "Country", value: organization.headquarters ? <LocationValue country={organization.headquarters.country} /> : "TBD" },
        { label: "Division", value: "League of Legends" },
        { label: "Tier", value: "Tier 3" },
        { label: "Owner", value: "TBD" },
        { label: "Founded", value: "TBD" },
      ] },
    ]} />}>
    <ArticleSection {...sections[0]!}>
      <p><strong>{organization.name}</strong> is a fictional independent esports organization. {organization.description}</p>
      <p>Founders, owners, coaches, sponsors, budgets and facilities are TBD.</p>
    </ArticleSection>
    <ArticleSection {...sections[1]!}>
      <WikiTable caption="League of Legends teams" columns={["Team", "Tier"]} empty="No teams published."
        rows={teams.map((team) => ({ key: team.id, cells: [<Link key="team" href={`/wiki/teams/${team.slug}`}>{team.name}</Link>, "Tier 3"] }))} />
    </ArticleSection>
    <ArticleSection {...sections[2]!}>
      {teams.map((team) => <WikiTable key={team.id} caption={`${team.name} starting lineup`} columns={["Role", "Player", "Name"]} empty="No players recorded."
        rows={team.roster.map((player) => ({ key: player.playerId, cells: [player.role,
          <Link key="player" href={`/wiki/players/${player.slug}`}>{player.nickname}</Link>, player.realName] }))} />)}
    </ArticleSection>
    <ArticleSection {...sections[3]!}>
      <ul>{openCircuitSplits(catalog).map((split) => <li key={split.id}><Link href={`/wiki/competitions/${split.slug}`}>{split.name}</Link> (planned)</li>)}</ul>
    </ArticleSection>
    <ArticleSection {...sections[4]!}><details><summary>Sources ({organization.sources.length})</summary><SourceList sources={organization.sources} /></details></ArticleSection>
  </WikiArticle>;
}
