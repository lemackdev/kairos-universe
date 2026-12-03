import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

import { formatDate, formatDatesInProse } from "@/lib/formatting/date";

describe("date display standard", () => {
  it("shows record dates as dd-mm-yyyy", () => {
    expect(formatDate("2027-02-10")).toBe("10-02-2027");
    expect(formatDate(null)).toBe("TBD");
    expect(formatDate("TBD")).toBe("TBD");
  });

  it("rewrites prose dates without touching ids, slugs, paths or record fields", () => {
    const value = formatDatesInProse({
      date: "2027-02-10", id: "match-betboom-2027-02-10", path: "/wiki/matches/2027-02-10",
      fact: "Played on 2027-02-10.", overview: "From April 20 to May 2, 2027, founded 23 July 2004.",
      publications: [{ body: "Signed on January 14, 2027 (record 2027-01-14)." }],
    });
    expect(value.date).toBe("2027-02-10");
    expect(value.id).toBe("match-betboom-2027-02-10");
    expect(value.path).toBe("/wiki/matches/2027-02-10");
    expect(value.fact).toBe("Played on 10-02-2027.");
    expect(value.overview).toBe("From 20-04-2027 to 02-05-2027, founded 23-07-2004.");
    expect(value.publications[0]!.body).toBe("Signed on January 14, 2027 (record 14-01-2027).");
  });

  it("leaves no ISO date in the prose of the generated catalog", () => {
    const catalog = JSON.parse(fs.readFileSync(path.resolve(__dirname, "../.generated/catalog.json"), "utf8")) as { teams: Array<{ confirmedFacts?: string[] }> };
    expect(JSON.stringify(catalog.teams.flatMap((team) => team.confirmedFacts ?? []))).not.toMatch(/ \d{4}-\d{2}-\d{2}[ .,]/);
  });
});
