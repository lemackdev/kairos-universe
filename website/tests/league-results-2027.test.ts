import { describe, expect, it } from "vitest";
import { loadWorldState2027, regionalCompetitionSlugs, regionalFieldFor } from "../src/lib/external/worldState2027";
import { buildLeagueSchedule } from "../src/lib/leagueSchedule";

describe("league week-1 results 2027", () => {
  const ws = loadWorldState2027();

  it("covers every league with eight series that match the generated week-1 schedule", () => {
    for (const slug of Object.keys(regionalCompetitionSlugs)) {
      const field = regionalFieldFor(ws, slug)!;
      const teams = field.map((t, i) => ({ key: `${t.teamId}-${i}`, name: t.name }));
      const week1 = buildLeagueSchedule(teams, "2027-02-15", "2027-09-19", [])[0]!;
      const expected = week1.days.flatMap((day) => day.matches.map((m) => `${day.date}|${m.home.key.replace(/-\d$/, "")}|${m.away.key.replace(/-\d$/, "")}`));
      const actual = ws.leagueResults.competitions[slug]!.series.map((s) => `${s.date}|${s.homeTeamId}|${s.awayTeamId}`);
      expect(actual, slug).toEqual(expected);
    }
  });

  it("marks LCS and NACL as narrated canon and the rest as authorized simulation", () => {
    for (const [slug, entry] of Object.entries(ws.leagueResults.competitions)) {
      expect(entry.provenance, slug).toBe(slug === "lcs-2027" || slug === "lcs-tier-2-2027" ? "narrated-canon" : "author-authorized-simulation");
    }
  });

  it("records the narrated Kairos series from the episodes", () => {
    const lcs = ws.leagueResults.competitions["lcs-2027"]!.series.filter((s) => s.matchId);
    expect(lcs.map((s) => [s.homeTeamId, s.homeGames, s.awayTeamId, s.awayGames])).toEqual([
      ["external-lol-team-cloud9", 1, "kairos-lol-main", 2],
      ["external-lol-team-shopify-rebellion", 1, "kairos-lol-main", 2],
    ]);
    const nacl = ws.leagueResults.competitions["lcs-tier-2-2027"]!.series.filter((s) => s.matchId);
    expect(nacl.map((s) => [s.homeTeamId, s.homeGames, s.awayTeamId, s.awayGames])).toEqual([
      ["kairos-lol-academy-blue", 0, "tier2-nacl-complexity", 2],
      ["tier2-nacl-clg", 0, "kairos-lol-academy-blue", 2],
    ]);
  });
});
