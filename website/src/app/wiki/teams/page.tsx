import { Breadcrumbs } from "@/components/Breadcrumbs";
import { EntityCard } from "@/components/EntityCard";
import { orgEmblem } from "@/components/OrgLogo";
import { TeamTierFilter } from "@/components/TeamTierFilter";
import { openCircuitTeams } from "@/lib/openCircuit";
import { PageHeader } from "@/components/PageHeader";
import { getCatalog } from "@/lib/canon/server";
import { BrandLogo } from "@/components/UniformPanel";
import { csExternalTeams, listAllTier2Teams } from "@/lib/external/worldState2027";

export const metadata = { title: "Teams" };

export default function TeamsPage() {
  const catalog = getCatalog();
  const gameOrder = catalog.games.map((game) => game.name);
  const teamsByGame = new Map<string, typeof catalog.teams>();
  for (const team of catalog.teams) {
    const list = teamsByGame.get(team.gameName) ?? [];
    list.push(team);
    teamsByGame.set(team.gameName, list);
  }
  const games = [...teamsByGame.keys()].sort(
    (a, b) => gameOrder.indexOf(a) - gameOrder.indexOf(b),
  );
  const csTeams = csExternalTeams(catalog.worldState2027);
  const tier2Teams = listAllTier2Teams(catalog.worldState2027);
  const tier2ByEcosystem = new Map<string, typeof tier2Teams>();
  for (const team of tier2Teams) {
    const list = tier2ByEcosystem.get(team.ecosystem) ?? [];
    list.push(team);
    tier2ByEcosystem.set(team.ecosystem, list);
  }

  return (
    <>
      <Breadcrumbs
        items={[
          { label: "Kairospedia", href: "/wiki" },
          { label: "Teams" },
        ]}
      />
      <PageHeader
        eyebrow="Global catalog"
        title="Teams"
        description="A team is a game-specific competitive unit. It is never treated as interchangeable with its parent organization."
        compact
      />
      <TeamTierFilter tier3={<section className="contentSection" id="tier-3">
        <h2 className="sectionKicker">League of Legends &mdash; Tier 3 (North American Open Circuit 2027)</h2>
        <p>Eight teams in North America. See <a href="/wiki/world#2027-tier-3">the competitive world</a> for the circuit.</p>
        <div className="entityGrid">
          {openCircuitTeams(catalog).map((team) => <EntityCard
            key={team.id}
            href={`/wiki/teams/${team.slug}`}
            kicker="League of Legends / North America"
            title={team.name}
            description={team.id === "kairos-lol-academy-white" ? "Kairos representative" : "Independent organization"}
            meta="Tier 3"
            image={team.organizationId === "kairos-esports" ? <BrandLogo organizationId={team.organizationId} teamId={team.id} width={36} /> : orgEmblem(team.organizationId, team.name, 36)}
          />)}
        </div>
      </section>}>
      {games.map((gameName) => (
        <section className="contentSection" key={gameName}>
          <h2 className="sectionKicker">{gameName}</h2>
          <div className="entityGrid">
            {teamsByGame.get(gameName)!.map((team) => (
              <EntityCard
                key={team.id}
                href={`/wiki/teams/${team.slug}`}
                kicker={team.gameName}
                title={team.name}
                description={team.competitiveState}
                meta={`${team.roster.length} active players`}
                image={<BrandLogo organizationId={team.organizationId} teamId={team.id} width={36} />}
              />
            ))}
          </div>
        </section>
      ))}
      {csTeams.length > 0 && <section className="contentSection">
        <h2 className="sectionKicker">Counter-Strike 2 &mdash; External teams (2027)</h2>
        <p>{csTeams.length} author-approved starting fives, based on a historical HLTV reference snapshot and frozen through 23-05-2027. See <a href="/wiki/world">the competitive world</a> for scope and limitations.</p>
        <div className="entityGrid">
          {csTeams.map((team) => <EntityCard
            key={team.teamId}
            href={`/wiki/teams/${team.slug}`}
            kicker="Counter-Strike 2"
            title={team.name}
            description="2027 starting five"
            meta={`HLTV ${team.hltvTeamId}`}
          />)}
        </div>
      </section>}
      {tier2Teams.length > 0 && <section className="contentSection">
        <h2 className="sectionKicker">League of Legends &mdash; Tier 2 (2027)</h2>
        <p>Kairos Universe 2027 Tier 2 regional ecosystems. See <a href="/wiki/world">the competitive world</a> for sourcing and scope.</p>
        {[...tier2ByEcosystem.entries()].map(([ecosystem, teams]) => <div className="entityGrid" key={ecosystem}>
          {teams.map((team) => <EntityCard
            key={team.teamId}
            href={`/wiki/teams/${team.teamId}`}
            kicker={`League of Legends / ${ecosystem}`}
            title={team.name}
            description={team.region}
            meta="Tier 2"
          />)}
        </div>)}
      </section>}
      </TeamTierFilter>
    </>
  );
}
