import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { buildTbdPattern, buildTbdSwissPattern, quarterFinalSeedPairs, seedAdvancingTeams } from "../src/lib/tournamentPattern";
import { loadWorldState2027 } from "../src/lib/external/worldState2027";

const root = path.resolve(__dirname, "../..");
const competitions = fs.readdirSync(path.join(root, "data/competitions")).filter((file) => file.endsWith(".json"))
  .map((file) => JSON.parse(fs.readFileSync(path.join(root, "data/competitions", file), "utf8")))
  .filter((record) => record.gameId === "game-counter-strike");
const prizeNumber = (text: string) => Number(text.replace(/[^\d]/g, ""));

describe("Counter-Strike tournament page pattern", () => {
  it("gives every non-Major tournament 16 teams (Tier 1 and Tier 2) or 8 teams (Tier 3) with a calculated prize split that names only narrated recipients", () => {
    const pattern = competitions.filter((record) => record.tier !== "major");
    expect(pattern).toHaveLength(47);
    for (const record of pattern) {
      const expected = record.tier === "tier-3" ? 8 : 16;
      expect(record.teamsCount, record.slug).toBe(expected);
      expect(record.prizeDistribution, record.slug).toHaveLength(expected);
      expect(record.prizeDistribution.filter((prize: { teamId: string }) => prize.teamId !== "TBD").map((prize: { teamId: string }) => prize.teamId), record.slug)
        .toEqual(record.slug === "cct-north-america-1-2027" ? ["kairos-cs-main"] : []);
      const total = record.prizeDistribution.reduce((sum: number, prize: { prize: string }) => sum + prizeNumber(prize.prize), 0);
      expect(total, record.slug).toBe(prizeNumber(record.prizePool));
      expect(record.format.join(" "), record.slug).toMatch(/best of five/);
    }
  });

  it("gives the Majors the author-confirmed two-stage Swiss format and no invented prize split", () => {
    for (const record of competitions.filter((entry) => entry.tier === "major")) {
      expect(record.teamsCount).toBe(24);
      expect(record.format.join(" ")).toMatch(/Stage 1: 16 teams.*Stage 2: /);
      expect(record.prizeDistribution).toEqual([]);
    }
  });

  it("builds the TBD Swiss pattern: half the field advances", () => {
    const sixteen = buildTbdSwissPattern(16).swissStage;
    expect(sixteen.rounds).toHaveLength(5);
    expect(sixteen.rounds[2]!.buckets).toEqual([{ record: "2-0", matches: 2 }, { record: "1-1", matches: 4 }, { record: "0-2", matches: 2 }]);
    expect(sixteen.advanced.map((entry) => [entry.record, entry.teams])).toEqual([["3-0", 2], ["3-1", 3], ["3-2", 3]]);
    const eight = buildTbdSwissPattern(8).swissStage;
    expect(eight.rounds).toHaveLength(3);
    expect(eight.advanced.reduce((sum, entry) => sum + entry.teams, 0)).toBe(4);
  });

  it("builds the TBD pattern: 16 teams in four groups plus quarter-finals, 8 teams in two groups with semi-finals", () => {
    const sixteen = buildTbdPattern(16);
    expect(sixteen.groupStage.groups).toHaveLength(4);
    expect(sixteen.playoffs.rounds.map((round) => [round.name, round.matches.length, round.matchFormat])).toEqual([["Quarter-finals", 4, "Bo3"], ["Semi-finals", 2, "Bo3"], ["Grand final", 1, "Bo5"]]);
    const eight = buildTbdPattern(8);
    expect(eight.groupStage.groups).toHaveLength(2);
    expect(eight.playoffs.rounds.map((round) => round.name)).toEqual(["Semi-finals", "Grand final"]);
    for (const group of [...sixteen.groupStage.groups, ...eight.groupStage.groups]) {
      expect(group.teams.every((team) => team.tbd)).toBe(true);
      expect(group.matches).toHaveLength(6);
    }
  });

  it("keeps Kairos Gaming and Without a Roof in different CCT North America #1 groups", () => {
    const cct = loadWorldState2027().eventInvites.find((entry) => entry.competitionSlug === "cct-north-america-1-2027")!;
    const groupOf = (teamId: string) => cct.groupStage!.groups.findIndex((group) => group.teamIds.includes(teamId));
    const withoutARoof = cct.teams.find((team) => team.name === "Without a Roof")!.teamId;
    expect(groupOf("kairos-cs-main")).toBeGreaterThanOrEqual(0);
    expect(groupOf("kairos-cs-main")).not.toBe(groupOf(withoutARoof));
  });

  it("seeds the 16-team quarter-finals 1-8, 4-5, 2-7, 3-6 (so 1-8 meets 4-5 and 2-7 meets 3-6 next) from the group results", () => {
    expect(quarterFinalSeedPairs).toEqual([[1, 8], [4, 5], [2, 7], [3, 6]]);
    const pattern = buildTbdPattern(16).playoffs.rounds[0]!;
    expect(pattern.matches.map((match) => [match.seedA, match.seedB])).toEqual([[1, 8], [4, 5], [2, 7], [3, 6]]);
    expect(buildTbdPattern(8).playoffs.rounds[0]!.matches.every((match) => match.seedA === undefined)).toBe(true);
    const row = (teamId: string, wins: number, roundDiff: number) => ({ teamId, name: teamId, wins, roundDiff });
    const groups = [
      { complete: true, rows: [row("a1", 3, 20), row("a2", 2, 5)] },
      { complete: true, rows: [row("b1", 3, 30), row("b2", 2, 9)] },
      { complete: true, rows: [row("c1", 3, 10), row("c2", 1, 1)] },
      { complete: true, rows: [row("d1", 2, 4), row("d2", 2, 2)] },
    ];
    expect(seedAdvancingTeams(groups, 2)).toEqual(["b1", "a1", "c1", "d1", "b2", "a2", "d2", "c2"]);
    expect(seedAdvancingTeams([{ ...groups[0]!, complete: false }, ...groups.slice(1)], 2)).toBeNull();
  });
});
