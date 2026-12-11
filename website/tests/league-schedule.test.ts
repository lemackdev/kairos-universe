import { describe, expect, it } from "vitest";
import { buildLeagueSchedule } from "@/lib/leagueSchedule";

const teams = Array.from({ length: 8 }, (_, i) => ({ key: `t${i}`, name: `Team ${i}` }));

describe("league schedule", () => {
  const weeks = buildLeagueSchedule(teams, "2027-02-15", "2027-09-19", [{ start: "2027-03-20", end: "2027-03-28" }]);

  it("plays every pair twice over seven weeks, two series per team each week", () => {
    expect(weeks).toHaveLength(7);
    const matches = weeks.flatMap((week) => week.days.flatMap((day) => day.matches));
    const pairs = matches.map((m) => [m.home.key, m.away.key].sort().join("-"));
    expect(pairs).toHaveLength(56);
    expect(new Set(pairs).size).toBe(28);
    expect(new Set(matches.map((m) => `${m.home.key}-${m.away.key}`)).size).toBe(56);
    for (const week of weeks) {
      const played = week.days.flatMap((day) => day.matches.flatMap((m) => [m.home.key, m.away.key]));
      for (const team of teams) expect(played.filter((key) => key === team.key)).toHaveLength(2);
      for (const day of week.days) {
        const keys = day.matches.flatMap((m) => [m.home.key, m.away.key]);
        expect(new Set(keys).size).toBe(keys.length);
      }
    }
    expect([weeks[0]!.days[0]!.matches[0]!.home.key, weeks[0]!.days[0]!.matches[0]!.away.key]).toEqual(["t0", "t7"]);
  });

  it("stays inside the window and avoids blackouts", () => {
    for (const week of weeks) {
      expect(week.start >= "2027-02-15" && week.end <= "2027-09-19").toBe(true);
      // Week 4 is the one midweek round (Tuesday and Wednesday).
      expect(new Date(`${week.start}T00:00:00Z`).getUTCDay()).toBe(week.number === 4 ? 2 : 5);
      expect(week.start > "2027-03-28" || week.end < "2027-03-20").toBe(true);
    }
  });
});
