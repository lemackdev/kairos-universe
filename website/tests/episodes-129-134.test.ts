import fs from "node:fs";
import path from "node:path";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { ExternalPlayerArticle } from "@/components/articles/ExternalArticles";
import type { KairospediaCatalog } from "@/types/catalog";
import { prizeSlotTeams } from "@/lib/tournamentPattern";
import { findRegionalStatus, groupStandings, loadWorldState2027 } from "@/lib/external/worldState2027";

const root = path.resolve(__dirname, "../..");
const read = (file: string) => JSON.parse(fs.readFileSync(path.join(root, file), "utf8"));
const worldState = loadWorldState2027();
const official = ["fluxo-2027-02-08", "imperial-2027-02-09", "betboom-2027-02-10", "ninjas-in-pyjamas-2027-02-11"]
  .map((key) => read(`data/matches/match-cs-official-kairos-${key}.json`));

describe("episodes 129-134", () => {
  it("record the four official CCT series with consistent map and player totals", () => {
    expect(official.map((match) => [match.teamAScore, match.teamBScore])).toEqual([[1, 2], [2, 0], [2, 1], [0, 2]]);
    for (const match of official) {
      const games = match.result.games;
      expect(games.filter((game: { kairosRounds: number; opponentRounds: number }) => game.kairosRounds > game.opponentRounds)).toHaveLength(match.teamAScore);
      for (const total of match.result.seriesAggregate) {
        for (const stat of ["kills", "deaths", "assists"]) {
          expect(games.reduce((sum: number, game: { players: Array<Record<string, number | string>> }) => sum + Number(game.players.find((p) => p.playerId === total.playerId)?.[stat] ?? 0), 0), `${match.id} ${total.playerId} ${stat}`).toBe(total[stat]);
        }
      }
    }
  });

  it("order CCT Group D by wins and then map difference", () => {
    const cct = read("data/competitive-world-overrides/cct-north-america-1-invites-2027.json");
    const groupD = cct.groupStage.groups.find((group: { name: string }) => group.name === "Group D");
    expect(groupStandings(groupD, (id) => id)[0]!.teamId).toBe("kairos-cs-main");
  });

  it("fill prize slots with the teams already eliminated and leave the rest open", () => {
    const cct = read("data/competitive-world-overrides/cct-north-america-1-invites-2027.json");
    const exits = cct.groupStage.groups.map((group: Parameters<typeof groupStandings>[0]) => groupStandings(group, (id) => id).slice(2).map((row) => row.teamId));
    const slots = prizeSlotTeams(16, exits, cct.playoffs.rounds.map((round: { matches: Parameters<typeof prizeSlotTeams>[2][number] }) => round.matches));
    expect(slots.slice(0, 2)).toEqual(["external-cs-team-the-mongolz", "external-cs-team-parivision"]);
    expect(slots.slice(4, 8)).toEqual(["external-cs-team-wildcard", "kairos-cs-main", "external-cs-team-nrg", "external-cs-team-fluxo"]);
    expect(slots.every(Boolean)).toBe(true);
    expect(new Set(slots).size).toBe(16);
  });

  it("shows every recorded legal name on the external player page", () => {
    const catalog = JSON.parse(fs.readFileSync(path.join(root, "website/.generated/catalog.json"), "utf8")) as KairospediaCatalog;
    const scene = catalog.externalScene!;
    const named = scene.players.filter((player) => catalog.worldState2027!.playerLegalNames.players[player.id]);
    expect(named.length).toBeGreaterThan(100);
    for (const player of named) {
      const html = renderToStaticMarkup(createElement(ExternalPlayerArticle, { player, scene, worldState: catalog.worldState2027 }));
      expect(html, player.id).not.toContain("<dd>Unknown</dd></div><div><dt>Nationality");
      expect(html, player.id).toContain(renderToStaticMarkup(createElement("i", null, catalog.worldState2027!.playerLegalNames.players[player.id]!.legalName)).slice(3, -4));
    }
  });

  it("replace the three university teams with TSM, CLG and Complexity", () => {
    for (const [university, successor] of [["maryville-university", "tsm"], ["university-of-mississippi", "clg"], ["winthrop-university", "complexity"]]) {
      const exit = worldState.membership.regions.NACL!.inactive.find((team) => team.successorTeamId === `tier2-nacl-${successor}`)!;
      expect(exit.teamId).toContain(university);
      expect(findRegionalStatus(worldState, exit.teamId)?.active).toBe(false);
      expect(findRegionalStatus(worldState, `tier2-nacl-${successor}`)?.active).toBe(true);
    }
  });
});
