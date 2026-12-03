import { notFound } from "next/navigation";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { PageHeader } from "@/components/PageHeader";
import { CsMatchStats } from "@/components/matches/CsMatchStats";
import { LolMatchStats, type LolGame } from "@/components/matches/LolMatchStats";
import { ProvenanceBadge } from "@/components/matches/ProvenanceBadge";
import { getCatalog } from "@/lib/canon/server";
import { formatDate } from "@/lib/formatting/date";
import type { CsScoreGame } from "@/lib/matches/csStats";
import type { MatchView } from "@/types/catalog";

export function generateStaticParams() {
  const catalog = getCatalog();
  return (catalog.matches ?? []).map((match) => ({ slug: match.slug }));
}

export default async function MatchDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const catalog = getCatalog();
  const match: MatchView | undefined = (catalog.matches ?? []).find((m) => m.slug === slug);
  if (!match) notFound();

  const result = match.result as Record<string, unknown> | null;
  const games = (result?.games as unknown[] | undefined) ?? [];
  const isOfficialCs = match.game === "Counter-Strike" && games.length > 0 && "kairosRounds" in (games[0] as object);
  const isScrimSheet = match.game === "League of Legends" && games.some((game) => "playerLines" in (game as object) || "kairosKills" in (game as object));
  const isCs = !isOfficialCs && match.game === "Counter-Strike" && games.length > 0 && games[0] && "players" in (games[0] as object);
  const isLol = match.game === "League of Legends" && games.length > 0 && games[0] && "sides" in (games[0] as object);

  return (
    <>
      <Breadcrumbs items={[
        { label: "Kairospedia", href: "/wiki" },
        { label: "Matches", href: "/wiki/matches" },
        { label: `${match.teamAName} vs ${match.teamBName}` },
      ]} />
      <PageHeader
        eyebrow={`${match.game} · ${match.matchType.replaceAll("-", " ")}`}
        title={`${match.teamAName} vs ${match.teamBName}`}
        description={`${match.date ? formatDate(match.date) : match.scheduledDate ? `Scheduled: ${formatDate(match.scheduledDate)}` : "Date unknown"}${match.bestOf ? ` · Best of ${match.bestOf}` : ""}${typeof match.teamAScore === "number" ? ` · Final: ${match.teamAScore}–${match.teamBScore}` : ""}`}
        badges={<>
          <ProvenanceBadge provenance={match.provenance} />
          <span className="badge badgeStatus">{match.officialStatus}</span>
          {!match.affectsStandings && <span className="badge">Does not affect standings</span>}
        </>}
        compact
      />

      <section className="contentSection">
        <h2 className="sectionKicker">Confirmed facts</h2>
        <ul>{match.confirmedFacts.length > 0 ? match.confirmedFacts.map((f, i) => <li key={i}>{f}</li>) : <li>None recorded.</li>}</ul>
        {match.unconfirmedDetails.length > 0 && (
          <>
            <h2 className="sectionKicker">Unconfirmed / not narrated</h2>
            <ul>{match.unconfirmedDetails.map((f, i) => <li key={i}>{f}</li>)}</ul>
          </>
        )}
        {match.canonNotes.length > 0 && (
          <>
            <h2 className="sectionKicker">Notes</h2>
            <ul>{match.canonNotes.map((f, i) => <li key={i}>{f}</li>)}</ul>
          </>
        )}
        {match.episodeIds.length > 0 && (
          <p>
            Source episode{match.episodeIds.length > 1 ? "s" : ""}: {match.episodeIds.map((id) => id.replace("episode-", "Episode ")).join(", ")}
          </p>
        )}
      </section>

      {(isOfficialCs || isCs) && <CsMatchStats catalog={catalog} match={match} games={games as CsScoreGame[]} />}
      {(isScrimSheet || isLol) && <LolMatchStats catalog={catalog} match={match} games={games as LolGame[]} />}
      {!isCs && !isLol && !isOfficialCs && !isScrimSheet && (
        <section className="contentSection">
          <h2 className="sectionKicker">Status</h2>
          <p>
            {match.status === "planned"
              ? "This scrim block is scheduled but has not been played as of the current narrative date. No result exists to report."
              : "This series was played or partially played, but a full box score was never narrated and is not invented here."}
          </p>
          {result?.knownPartialGame ? (
            <div>
              <h3>Known partial game</h3>
              <pre style={{ whiteSpace: "pre-wrap" }}>{JSON.stringify(result.knownPartialGame, null, 2)}</pre>
            </div>
          ) : null}
          {result?.knownMaps ? (
            <ul>{(result.knownMaps as string[]).map((m, i) => <li key={i}>{m}</li>)}</ul>
          ) : null}
        </section>
      )}

      <section className="contentSection">
        <h2 className="sectionKicker">Sources</h2>
        <ul>{match.sources.map((s, i) => <li key={i}>{s}</li>)}</ul>
      </section>
    </>
  );
}
