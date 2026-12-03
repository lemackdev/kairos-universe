import Link from "next/link";

import { ManagementTable } from "@/components/ManagementTable";
import { SourceList } from "@/components/SourceList";
import { BrandLogo } from "@/components/UniformPanel";
import type { CompetitionView, OrganizationView, TeamView } from "@/types/catalog";
import { ArticleInfobox, ArticleSection, WikiArticle, WikiTable } from "./WikiArticle";

const sections = [
  { id: "overview", title: "Overview" },
  { id: "organization-information", title: "Organization Information" },
  { id: "teams", title: "Teams" },
  { id: "leadership", title: "Leadership and Staff" },
  { id: "philosophy", title: "Philosophy" },
  { id: "sources", title: "Sources" },
];

export function OrganizationArticle({ organization, teams, openCircuit }: { organization: OrganizationView; teams: TeamView[]; openCircuit?: { teams: CompetitionView["participants"]; splits: CompetitionView[] } }) {
  const location = organization.headquarters;
  const headquarters = location ? [location.city, location.region, location.country].filter(Boolean).join(", ") : "TBD";
  const information = [
    { label: "Name", value: organization.name },
    { label: "Headquarters", value: headquarters },
    { label: "Founded", value: organization.founded ?? "TBD" },
    { label: "Owner", value: organization.ownerName && organization.ownerSlug
      ? <Link href={`/wiki/staff/${organization.ownerSlug}`}>{organization.ownerName}</Link>
      : organization.ownerName ?? "TBD" },
  ];

  return <WikiArticle title={organization.name} kind="Organizations" game="Kairos Universe" sections={sections}
    infobox={<ArticleInfobox title={organization.name} monogram={organization.shortName.slice(0, 1)}
      image={<BrandLogo organizationId={organization.id} />}
      groups={[{ title: "Organization Information", rows: information },
        { title: "Publication", rows: [{ label: "Published teams", value: teams.length }] }]} />}>
    <ArticleSection {...sections[0]!}>
      <p><strong>{organization.name}</strong> fields game-specific teams, each tracked as a separate competitive record.</p>
    </ArticleSection>
    <ArticleSection {...sections[1]!}>
      <p>Headquarters: {headquarters}. Ownership and other known details appear in the infobox.</p>
    </ArticleSection>
    <ArticleSection {...sections[2]!}>
      {teams.length ? [...new Map(teams.map((team) => [team.gameName, team.gameName])).keys()].map((gameName) => (
        <WikiTable key={gameName} caption={gameName} columns={["Team", "Level"]}
          empty="No teams published." rows={teams.filter((team) => team.gameName === gameName).map((team) => ({ key: team.id, cells: [
            <Link key="team" href={`/wiki/teams/${team.slug}`}>{team.name}</Link>,
            team.rosterLevel,
          ] }))} />
      )) : <p>No teams published.</p>}
      {openCircuit?.teams.map((team) => <p key={team.id}><Link href={`/wiki/teams/${team.slug}`}>{team.name}</Link> is the Tier 3 representative in the {openCircuit.splits.map((split, index) => <span key={split.id}>{index > 0 && " and "}<Link href={`/wiki/competitions/${split.slug}`}>{split.name}</Link></span>)}.</p>)}
    </ArticleSection>
    <ArticleSection {...sections[3]!}>
      <ManagementTable staff={organization.management.filter((person) => person.division === "TBD" || person.division === "Executive")} showDivision={false} />
    </ArticleSection>
    <ArticleSection {...sections[4]!}>
      {organization.philosophy.length
        ? <ul>{organization.philosophy.map((principle) => <li key={principle}>{principle}</li>)}</ul>
        : <p>No philosophy statement recorded.</p>}
    </ArticleSection>
    <ArticleSection {...sections[5]!}><details><summary>Sources ({organization.sources.length})</summary><SourceList sources={organization.sources} /></details></ArticleSection>
  </WikiArticle>;
}
