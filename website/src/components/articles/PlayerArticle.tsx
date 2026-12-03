import type { ReactNode } from "react";
import Link from "next/link";
import { hasPortrait, PlayerPortrait } from "@/components/PlayerPortrait";
import { CsRoleIcons } from "@/components/CsRoleIcons";
import { RoleIcon } from "@/components/RoleIcon";
import { NationalityFlags } from "@/components/NationalityFlags";
import { ChampionFavoritesRow } from "@/components/FavoritesRow";
import type { OrganizationView, PlayerView, TeamView } from "@/types/catalog";
import { EpisodeReferenceList } from "@/components/EpisodeReferenceList";
import { PlayerTeamHistoryTable } from "@/components/PlayerTeamHistoryTable";
import { SourceList } from "@/components/SourceList";
import { hasKairosDbProfile, kairosDbPlayerUrl } from "@/lib/links";
import { formatDate } from "@/lib/formatting/date";
import { ArticleInfobox, ArticleLink, ArticleSection, WikiArticle, WikiTable } from "./WikiArticle";

const sections = [
  { id: "overview", title: "Overview" }, { id: "background-information", title: "Background Information" },
  { id: "team-history", title: "Team History" }, { id: "trivia", title: "Trivia" },
  { id: "individual-awards", title: "Individual Awards" }, { id: "tournament-results", title: "Tournament Results" },
  { id: "sources", title: "Sources" },
];

type PublicTriviaEntry = PlayerView["publicTrivia"][number];

const monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

function referenceAgeLabel(reference: NonNullable<PlayerView["referenceAge"]>): string {
  const [year, month] = reference.asOf.split("-").map(Number);
  return `${reference.age} (reference age, ${monthNames[month! - 1]} ${year})`;
}

export function PlayerArticle({ player, team, organization, narrativeDate }: { player: PlayerView; team?: TeamView; organization?: OrganizationView; narrativeDate: string }) {
  const birthPlace = player.birthPlace ? [player.birthPlace.city, player.birthPlace.region, player.birthPlace.country].join(", ") : null;
  const background = [
    { label: "Name", value: player.realName },
    { label: "Nationality", value: <NationalityFlags nationality={player.nationality} nationalities={player.nationalities} /> },
    { label: "Date of birth", value: formatDate(player.dateOfBirth) },
    { label: "Age", value: player.age != null ? `${player.age} (as of ${formatDate(narrativeDate)})` : player.referenceAge ? referenceAgeLabel(player.referenceAge) : "TBD" },
    birthPlace ? { label: "Birthplace", value: birthPlace }
      : { label: "City", value: player.city ? player.cityRegion ? `${player.city}, ${player.cityRegion}` : player.city : "TBD" },
  ];
  const competitive = [
    { label: "Game", value: player.gameName },
    { label: "Team", value: team ? <Link href={`/wiki/teams/${team.slug}`}>{team.shortName}</Link> : "TBD" },
    ...(organization ? [
      { label: "Organization", value: <Link href={`/wiki/organizations/${organization.slug}`}>{organization.name}</Link> },
      { label: "Competition", value: <Link href="/wiki/world#2027-tier-3">North American Open Circuit (Tier 3)</Link> },
    ] : []),
    { label: "Role", value: <span style={{ display: "inline-flex", alignItems: "center", gap: "0.35rem" }}><CsRoleIcons role={player.gameName === "Counter-Strike 2" ? player.role : null} /><RoleIcon role={player.gameName === "League of Legends" ? player.role : ""} />{player.role}</span> },
    ...(player.favoriteChampions.length ? [{ label: "Favorite Champs", value: <ChampionFavoritesRow champions={player.favoriteChampions} /> }] : []),
    ...(player.favoriteMap ? [{ label: "Favorite Map", value: player.favoriteMap }] : []),
    ...(player.favoriteWeapon ? [{ label: "One Weapon Forever", value: player.favoriteWeapon }] : []),
    ...(player.historicalAliases.length ? [{ label: "Competitive IDs", value: [player.nickname, ...player.historicalAliases.map((alias) => alias.nickname)].join(", ") }] : []),
  ];
  return <WikiArticle title={player.nickname} game={player.gameName} kind="Players" sections={sections}
    infobox={<ArticleInfobox title={player.nickname} monogram={player.nickname.length <= 3 ? player.nickname : player.nickname.slice(0, 2)} image={hasPortrait(player.id) ? <PlayerPortrait playerId={player.id} /> : undefined} groups={[
      { title: "Background Information", rows: background }, { title: "Competitive", rows: competitive },
    ]} />}>
    <ArticleSection {...sections[0]!}>
      <p><strong>{player.realName}</strong>, known as <strong>{player.nickname}</strong>, plays {player.role} for <ArticleLink href={team ? `/wiki/teams/${team.slug}` : null}>{player.currentTeamName}</ArticleLink> in {player.gameName}.{player.isCaptain ? " The player is the team captain." : ""}</p>
      {hasKairosDbProfile("player", player.slug) && <p><a href={kairosDbPlayerUrl(player.slug)}>Competitive profile on KairosDB</a></p>}
    </ArticleSection>
    <ArticleSection {...sections[1]!}>{null}</ArticleSection>
    <ArticleSection {...sections[2]!}>
      <PlayerTeamHistoryTable history={player.teamHistory} caption={`${player.nickname} team history`} />
    </ArticleSection>
    <ArticleSection {...sections[3]!}>
      {(() => {
        const twinMatch = /^twin brother of [^;]+(?:;\s*(.*))?$/i;
        const oneWeaponMatch = /^would use .+ as only weapon$|^would use .+ after considering .+$/i;
        const facts: ReactNode[] = [
          ...player.trivia,
          ...player.publicTrivia.filter((entry: PublicTriviaEntry) =>
            entry.category !== "competitive-favorite" && !oneWeaponMatch.test(entry.text),
          ).map((entry: PublicTriviaEntry) => {
            const match = player.twinSiblingSlug && player.twinSiblingNickname ? entry.text.match(twinMatch) : null;
            if (!match) return entry.text;
            const rest = match[1];
            return <>Twin brother of teammate <Link href={`/wiki/players/${player.twinSiblingSlug}`}>{player.twinSiblingNickname}</Link>{rest ? <>; {rest}</> : "."}</>;
          }),
        ];
        return facts.length ? <ul>{facts.map((fact, index) => <li key={index}>{fact}</li>)}</ul> : <p>No confirmed trivia recorded.</p>;
      })()}
    </ArticleSection>
    <ArticleSection {...sections[4]!}>
      <WikiTable caption="Individual awards" columns={["Date", "Award", "Tournament"]} empty="No confirmed individual awards recorded."
        rows={player.awards.map((award) => ({ key: award.id, cells: [formatDate(award.date), award.name, award.competitionName ?? "TBD"] }))} />
    </ArticleSection>
    <ArticleSection {...sections[5]!}>
      {player.officialMatchCount === 0 && <p>No official matches recorded.</p>}
      <WikiTable caption={`${player.nickname} tournament results`} columns={["Date", "Place", "Tournament", "Team"]} empty="No confirmed tournament results recorded."
        rows={player.tournamentResults.map((result) => ({ key: result.id, cells: [
          formatDate(result.date), result.place ?? "TBD",
          <Link key="event" href={`/wiki/competitions/${result.competitionSlug}`}>{result.competitionName}</Link>,
          <ArticleLink key="team" href={result.teamSlug ? `/wiki/teams/${result.teamSlug}` : null}>{result.teamName}</ArticleLink>,
        ] }))} />
    </ArticleSection>
    <ArticleSection {...sections[6]!}>
      <details><summary>Sources ({[...player.sources, ...player.awards.flatMap((award) => award.sources)].filter((source, index, all) => all.findIndex((entry) => entry.id === source.id) === index).length})</summary>
        <SourceList sources={[...player.sources, ...player.awards.flatMap((award) => award.sources)].filter((source, index, all) => all.findIndex((entry) => entry.id === source.id) === index)} />
      </details>
      <details><summary>Episode appearances ({player.episodeAppearances.length})</summary><EpisodeReferenceList episodes={player.episodeAppearances} /></details>
    </ArticleSection>
  </WikiArticle>;
}
