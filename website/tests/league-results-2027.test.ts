import { describe, expect, it } from "vitest";
import { loadWorldState2027, regionalCompetitionSlugs, regionalFieldFor } from "../src/lib/external/worldState2027";
import { buildLeagueSchedule } from "../src/lib/leagueSchedule";

describe("league week 1 to 3 results 2027", () => {
  const ws = loadWorldState2027();

  it("covers every league with twenty-four series that match the generated schedule", () => {
    for (const slug of Object.keys(regionalCompetitionSlugs)) {
      const field = regionalFieldFor(ws, slug)!;
      const teams = field.map((t, i) => ({ key: `${t.teamId}-${i}`, name: t.name }));
      const played = buildLeagueSchedule(teams, "2027-02-15", "2027-09-19", []).slice(0, 3);
      const expected = played.flatMap((week) => week.days).flatMap((day) => day.matches.map((m) => `${day.date}|${m.home.key.replace(/-\d$/, "")}|${m.away.key.replace(/-\d$/, "")}`));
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
      ["kairos-lol-main", 1, "external-lol-team-lyon", 2],
      ["external-lol-team-dignitas", 0, "kairos-lol-main", 2],
      ["external-lol-team-team-liquid", 2, "kairos-lol-main", 0],
      ["kairos-lol-main", 2, "external-lol-team-sentinels", 1],
    ]);
    const nacl = ws.leagueResults.competitions["lcs-tier-2-2027"]!.series.filter((s) => s.matchId);
    expect(nacl.map((s) => [s.homeTeamId, s.homeGames, s.awayTeamId, s.awayGames])).toEqual([
      ["kairos-lol-academy-blue", 0, "tier2-nacl-complexity", 2],
      ["tier2-nacl-clg", 0, "kairos-lol-academy-blue", 2],
      ["kairos-lol-academy-blue", 2, "tier2-nacl-evil-geniuses", 0],
      ["external-lol-team-nrg", 2, "kairos-lol-academy-blue", 1],
      ["kairos-lol-academy-blue", 2, "tier2-nacl-tsm", 1],
      ["external-lol-team-dorado-gaming", 2, "kairos-lol-academy-blue", 1],
    ]);
  });
});
