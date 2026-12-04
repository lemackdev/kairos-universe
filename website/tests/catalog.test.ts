import { beforeAll, describe, expect, it } from "vitest";

import type { KairospediaCatalog } from "@/types/catalog";
import { buildCatalog } from "@/lib/catalog/build";
import {
  loadCanonUniverse,
  loadPublicationManifest,
} from "@/lib/canon/loader";

let catalog: KairospediaCatalog;

beforeAll(() => {
  catalog = buildCatalog(loadCanonUniverse(), loadPublicationManifest());
});

describe("initial Kairospedia publication", () => {
  it("publishes the enabled teams and players with five-player rosters", () => {
    const manifest = loadPublicationManifest();
    expect(catalog.organizations.map((record) => record.id)).toEqual([
      "kairos-esports",
    ]);
    expect(catalog.teams.map((record) => record.id)).toEqual(manifest.enabledTeams);
    expect(catalog.players).toHaveLength(manifest.enabledPlayers.length);
    expect(catalog.teams.every(team => team.roster.filter(entry => entry.isStarter).length === 5)).toBe(true);
    expect(catalog.teams.flatMap(team => team.roster.filter(entry => !entry.isStarter).map(entry => entry.playerId))).toEqual(["cameron-mold-ruiz"]);
    expect(catalog.players.every(player => player.status.includes("active") || player.status === "signed")).toBe(true);
  });

  it("preserves role and captain invariants", () => {
    const team = catalog.teams[0];
    const moss = catalog.players.find((player) => player.id === "daniel-moss-reyes");
    const fourOhFour = catalog.players.find(
      (player) => player.id === "mason-404-brooks",
    );
    expect(team?.captainPlayerId).toBe("daniel-moss-reyes");
    expect(moss?.isCaptain).toBe(true);
    expect(fourOhFour?.role).toBe("Mid");
    expect(fourOhFour?.isCaptain).toBe(false);
  });

  it("publishes scrims as practice and only the enabled series as official, plus no statistics, external organizations, or hidden teams", () => {
    expect(catalog.matches.length).toBeGreaterThan(0);
    const official = catalog.matches.filter((match) => match.officialStatus === "official");
    expect(official.map((match) => match.id).sort()).toEqual([...loadPublicationManifest().enabledMatches].sort());
    expect(catalog.matches.filter((match) => match.officialStatus !== "official").every((match) => match.officialStatus === "practice" && match.affectsStandings === false)).toBe(true);
    expect(catalog.teams[0]?.statistics).toEqual({});
    const serialized = JSON.stringify(catalog);
    expect(serialized).not.toContain("kairos-counter-strike-main");
  });

  it("generates only routes for enabled entities", () => {
    expect(catalog.routes).toContain("/wiki/teams/kairos-lol-main");
    expect(catalog.routes).toContain("/wiki/players/mason-404-brooks");
    expect(
      catalog.routes.some((route) => route.includes("counter-strike")),
    ).toBe(true);
    expect(catalog.routes).toContain("/wiki/teams/kairos-cs-academy");
    expect(catalog.routes).toContain("/wiki/teams/kairos-lol-academy-blue");
    expect(catalog.routes).toContain("/wiki/teams/kairos-lol-academy-white");
  });

  it("renders readable source labels without filesystem paths", () => {
    const sources = catalog.players.flatMap((player) => player.sources);
    expect(sources.length).toBeGreaterThan(0);
    expect(sources.every((source) => !source.label.includes("data/"))).toBe(true);
  });
});
