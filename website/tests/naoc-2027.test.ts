import fs from "node:fs";
import path from "node:path";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { beforeAll, describe, expect, it, vi } from "vitest";

import { CalendarView } from "@/components/CalendarView";
import { NationalityFlags } from "@/components/NationalityFlags";
import { getCollection, loadCanonUniverse, loadPublicationManifest } from "@/lib/canon/loader";
import { externalLogoDarkPath, externalLogoPath } from "@/lib/externalLogos";
import { buildCatalog } from "@/lib/catalog/build";
import { openCircuitSplits, openCircuitTeams, roundRobinPairings, roundWeekends, stageSummary } from "@/lib/openCircuit";
import { buildSearchRecords } from "@/lib/search/build";
import { searchRecords } from "@/lib/search/search";
import CompetitionPage from "@/app/wiki/competitions/[slug]/page";
import OrganizationPage from "@/app/wiki/organizations/[slug]/page";
import PlayerPage from "@/app/wiki/players/[slug]/page";
import TeamPage from "@/app/wiki/teams/[slug]/page";
import TeamsPage from "@/app/wiki/teams/page";
import WorldPage from "@/app/wiki/world/page";
import type { KairospediaCatalog } from "@/types/catalog";
import type { RawPlayer } from "@/types/canon";

// Pages read the generated catalog through a server-only module; serve the freshly built one instead.
const served = vi.hoisted(() => ({ catalog: null as unknown }));
vi.mock("@/lib/canon/server", () => ({ getCatalog: () => served.catalog }));

const universe = loadCanonUniverse();
let catalog: KairospediaCatalog;
beforeAll(() => {
  catalog = buildCatalog(universe, loadPublicationManifest());
  const generated = JSON.parse(fs.readFileSync(path.resolve(__dirname, "../.generated/catalog.json"), "utf8"));
  served.catalog = { ...generated, ...catalog, externalScene: generated.externalScene, worldState2027: generated.worldState2027, publications: generated.publications };
});

const WHITE = ["isaac-pebble-young", "benjamin-vex-carter", "nathan-0bit-hall", "cole-june-mercer", "ryan-luma-chen"];
const roles = ["Top", "Jungle", "Mid", "ADC", "Support"];
const newPlayers = () => getCollection<RawPlayer>(universe, "players").filter((player) => player.rosterLevel === "tier-3");
const render = async (page: (props: { params: Promise<{ slug: string }> }) => Promise<React.ReactNode>, slug: string) =>
  renderToStaticMarkup(await page({ params: Promise.resolve({ slug }) }) as React.ReactElement);

describe("North American Open Circuit 2027", () => {
  it("adds exactly seven organizations, seven teams and thirty-five players", () => {
    expect(catalog.openCircuit.organizations).toHaveLength(7);
    expect(catalog.openCircuit.teams).toHaveLength(7);
    expect(catalog.openCircuit.players).toHaveLength(35);
    expect(newPlayers()).toHaveLength(35);
    expect(JSON.stringify(universe.collections)).not.toMatch(/switchyard/i);
  });

  it("fields eight participants with forty distinct starters, one per role", () => {
    const teams = openCircuitTeams(catalog);
    expect(teams).toHaveLength(8);
    for (const team of teams) expect(team.roster.map((player) => player.role), team.id).toEqual(roles);
    expect(new Set(teams.flatMap((team) => team.roster.map((player) => player.playerId))).size).toBe(40);
    expect(teams.find((team) => team.id === "kairos-lol-academy-white")!.roster.map((player) => player.playerId)).toEqual(WHITE);
    expect(catalog.teams.find((team) => team.id === "kairos-lol-academy-blue")!.intendedCompetition).toBe("NACL");
  });

  it("preserves nicknames, accents, nationalities and unknown birth dates", () => {
    const nicks = newPlayers().map((player) => player.nickname);
    for (const nick of ["LOWERCASE", "N0SIGNAL", "Y2K", "SEA12", "FRACTAL", "HABZ", "IKER", "BORICUA", "ABQ", "ax0l", "fr0id", "d3scalzo", "w1ck", "sinw1fi", "h3mlock"]) expect(nicks).toContain(nick);
    expect(newPlayers().every((player) => player.dateOfBirth === "TBD" && player.ageAtCurrentStoryDate !== "TBD" && player.ageAtCurrentStoryDate <= 18)).toBe(true);
    const byNick = (nick: string) => newPlayers().find((player) => player.nickname === nick)!;
    expect(byNick("LOWERCASE").nationalities).toEqual(["American", "Canadian"]);
    expect(byNick("w1ck").nationalities).toEqual(["American", "Haitian"]);
    expect(byNick("chicle").nationalities).toEqual(["American", "Mexican"]);
    expect(byNick("bolilloconwifi").realName).toBe("Mat\u00edas Covarrubias Luna");
    const of = (teamId: string) => newPlayers().filter((player) => player.currentTeam === teamId);
    expect(of("nopal-esports-lol").every((player) => player.nationalities!.join() === "Mexican")).toBe(true);
    expect(of("boreal-gaming-lol").every((player) => player.nationality === "Canadian" && player.birthPlace!.region === "Qu\u00e9bec")).toBe(true);
  });

  it("has a flag image for every circuit nationality", () => {
    const nationalities = [...new Set(newPlayers().flatMap((player) => player.nationalities ?? []))];
    const html = renderToStaticMarkup(createElement(NationalityFlags, { nationalities, compact: true }));
    const files = [...html.matchAll(/src="\/flags\/([^"]+)"/g)].map((match) => match[1]!);
    expect(files).toHaveLength(nationalities.length);
    for (const file of files) expect(fs.existsSync(path.resolve(__dirname, "../public/flags", file)), file).toBe(true);
  });

  it("publishes a transparent emblem and a dark variant for every new organization", () => {
    for (const organization of catalog.openCircuit.organizations) {
      for (const suffix of ["", "-dark"]) {
        const png = fs.readFileSync(path.resolve(__dirname, `../../assets/branding/external/naoc-${organization.slug}${suffix}.png`));
        expect([png.readUInt32BE(16), png.readUInt32BE(20), png[25]], organization.slug).toEqual([512, 512, 6]);
      }
      expect(externalLogoPath(organization.slug)).toBe(`/branding/external/naoc-${organization.slug}.png`);
      expect(externalLogoDarkPath(organization.slug)).toBe(`/branding/external/naoc-${organization.slug}-dark.png`);
    }
  });

  it("defines two planned splits with the same field and no invented results", () => {
    const [one, two] = openCircuitSplits(catalog);
    expect(openCircuitSplits(catalog)).toHaveLength(2);
    expect(one!.participants.map((team) => team.id)).toEqual(two!.participants.map((team) => team.id));
    for (const split of [one!, two!]) {
      expect([split.gameName, split.tier, split.status, split.eventType, split.startDate, split.endDate, split.prizePool]).toEqual(["League of Legends", "tier-3", "planned", "hybrid", split.splitNumber === 1 ? "2027-04-03" : "2027-08-07", split.splitNumber === 1 ? "2027-06-13" : "2027-10-10", "USD 50,000"]);
      expect([split.results, split.awards, split.prizes.length]).toEqual([[], [], 5]);
      expect(split.sponsors.map((sponsor) => sponsor.name)).toEqual(["Red Bull", "Logitech G", "Secretlab", "AT&T"]);
      const [regular, playoffs] = split.stages;
      expect([regular!.mode, regular!.roundRobin, regular!.bestOf, regular!.draftRule, regular!.advancingTeams]).toEqual(["online", "double", 3, "Fearless Draft", 6]);
      expect([playoffs!.mode, playoffs!.teamsCount]).toEqual(["lan", 6]);
      const pairings = roundRobinPairings(split.participants.map((team) => team.id));
      expect(new Set(pairings.map((pair) => [...pair].sort().join("/"))).size).toBe(28);
    }
    expect(stageSummary(one!).playoffCity).toContain("New York City");
    expect([stageSummary(one!).playoffs, stageSummary(two!).playoffs]).toEqual([{ start: "2027-06-11", end: "2027-06-13" }, { start: "2027-10-08", end: "2027-10-10" }]);
    for (const split of [one!, two!]) {
      const weekends = roundWeekends(split);
      expect(weekends).toHaveLength(7);
      expect(weekends.at(-1)!.end).toBe(stageSummary(split).regular!.end);
    }
    expect(stageSummary(two!).playoffCity).toContain("Portland, Oregon");
    expect(catalog.matches.filter((match) => /naoc-2027/.test(JSON.stringify(match)))).toEqual([]);
  });

  it("shows both splits with their dates on the calendar", () => {
    const html = renderToStaticMarkup(createElement(CalendarView, { competitions: openCircuitSplits(catalog), today: "2027-02-22" }));
    expect(html).not.toContain("Date TBD");
    expect(html).toContain("Academy White participating");
    expect(html).toContain("LAN playoffs in Portland");
  });

  it("resolves case- and accent-insensitive searches", () => {
    const records = buildSearchRecords(catalog);
    const first = (query: string) => searchRecords(records, query).map((record) => record.name);
    expect(first("NAOC").join()).toContain("Split 1");
    expect(first("North American Open Circuit").join()).toContain("Split 2");
    expect(first("boreal")).toContain("Bor\u00e9al Gaming");
    expect(first("lowercase")).toContain("LOWERCASE");
    for (const team of catalog.openCircuit.teams) expect(first(team.name)).toContain(team.name);
    for (const player of catalog.openCircuit.players) {
      expect(first(player.nickname)).toContain(player.nickname);
      expect(first(player.realName)).toContain(player.nickname);
    }
  });

  it("renders every circuit page", async () => {
    for (const split of openCircuitSplits(catalog)) {
      const html = await render(CompetitionPage, split.slug);
      expect(html).toContain('src="/branding/competitions/naoc-2027.png"');
      for (const text of ["Regular season standings", "Head to head", "Match schedule", "Show Rosters", "Round 14", "Not started"]) expect(html).toContain(text);
      expect(html).toContain(split.splitNumber === 1 ? "15-05-2027" : "18-09-2027");
      expect(html).not.toContain("Date TBD");
      expect(html).not.toContain("Round 15");
      expect(html.match(/>Bo3</g)).toHaveLength(56);
      expect(html).toContain("ESL FACEIT Group");
      expect(html).toContain("Secretlab");
      expect(html).toContain("Fearless Draft");
    }
    for (const organization of catalog.openCircuit.organizations) expect(await render(OrganizationPage, organization.slug)).toContain("starting lineup");
    for (const team of catalog.openCircuit.teams) {
      const html = await render(TeamPage, team.slug);
      expect(html).toContain("Split 2: planned regular season");
      expect(html).not.toContain("Adrian Vale");
    }
    for (const player of catalog.openCircuit.players) {
      const html = await render(PlayerPage, player.slug);
      expect(html).toContain("reference age, February 2027");
      expect(html).toContain("Birthplace");
    }
    expect(await render(TeamPage, "kairos-lol-academy-white")).toContain("North American Open Circuit");
    expect(await render(OrganizationPage, "kairos-esports")).toContain("Tier 3 representative");
    expect(renderToStaticMarkup(createElement(WorldPage))).toContain('id="2027-tier-3"');
    expect(renderToStaticMarkup(createElement(TeamsPage))).toContain('id="tier-3"');
  }, 60000);
});
