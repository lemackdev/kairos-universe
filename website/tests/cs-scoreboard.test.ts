import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

import { csMapLines, csRating, csSeriesLines, type CsScoreGame } from "@/lib/matches/csStats";

const matches = path.resolve(__dirname, "../../data/matches");
const read = (file: string) => JSON.parse(fs.readFileSync(path.join(matches, file), "utf8"));
const official = fs.readdirSync(matches).filter((file) => file.startsWith("match-cs-official-kairos-")).map(read);

describe("counter-strike scoreboards", () => {
  it("rate an average line near 1 and reward better output", () => {
    const average = csRating({ kills: 14, deaths: 14, assists: 3, adr: 75, rounds: 21 });
    expect(average).toBeGreaterThan(0.95);
    expect(average).toBeLessThan(1.15);
    expect(csRating({ kills: 24, deaths: 11, assists: 3, adr: 115, rounds: 21 })).toBeGreaterThan(1.5);
    expect(csRating({ kills: 5, deaths: 18, assists: 2, adr: 38, rounds: 21 })).toBeLessThan(0.6);
  });

  it("keep simulated opponent figures consistent with the narrated Kairos box score", () => {
    // Only CCT opponents were simulated; Elisa Masters Boston has no opponent figures.
    const simulated = official.filter((match) => match.result.opponentStatsProvenance);
    expect(simulated).toHaveLength(4);
    for (const match of simulated) {
      expect(match.result.opponentStatsProvenance).toBe("author-authorized-simulation");
      const names = match.result.opponentRoster.split(", ").sort();
      for (const game of match.result.games as CsScoreGame[]) {
        const opponents = game.opponentPlayers!;
        expect(opponents.map((line) => line.displayName).sort()).toEqual(names);
        const total = (lines: typeof opponents, key: "kills" | "deaths") => lines.reduce((sum, line) => sum + line[key], 0);
        expect(total(opponents, "kills")).toBe(total(game.players, "deaths"));
        expect(total(opponents, "deaths")).toBe(total(game.players, "kills"));
        for (const line of opponents) expect(line.deaths).toBeLessThanOrEqual(game.roundsPlayed);
      }
    }
  });

  it("aggregate all maps for both teams and keep the recorded Kairos totals", () => {
    for (const match of official) {
      const games = match.result.games as CsScoreGame[];
      for (const teamId of match.result.opponentStatsProvenance ? [match.teamAId, match.teamBId] : [match.teamAId]) {
        const series = csSeriesLines(games, teamId, match.result.seriesAggregate ?? []);
        expect(series).toHaveLength(5);
        expect(series.reduce((sum, line) => sum + line.kills, 0)).toBe(games.flatMap((game) => csMapLines(game, teamId)).reduce((sum, line) => sum + line.kills, 0));
      }
      for (const line of csSeriesLines(games, match.teamAId, match.result.seriesAggregate ?? [])) {
        if (match.result.seriesAggregate) expect(line.adr).toBe(match.result.seriesAggregate.find((entry: { playerId: string }) => entry.playerId === line.playerId).adr);
      }
    }
  });
});
