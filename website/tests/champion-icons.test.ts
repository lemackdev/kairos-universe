import fs from "node:fs";
import path from "node:path";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { ChampionFavoritesRow } from "@/components/FavoritesRow";
import { championIconSrc } from "@/lib/champions";

const website = path.resolve(__dirname, "..");
const players = path.resolve(website, "../data/players");

describe("champion icons", () => {
  it("has a local icon for every recorded favorite champion", () => {
    const champions = fs.readdirSync(players).flatMap((file) =>
      (JSON.parse(fs.readFileSync(path.join(players, file), "utf8")).favoriteChampions ?? []) as string[]);
    expect(champions.length).toBeGreaterThan(0);
    const html = renderToStaticMarkup(createElement(ChampionFavoritesRow, { champions: [...new Set(champions)] }));
    const sources = [...html.matchAll(/src="([^"]+)"/g)].map((match) => match[1]!);
    expect(sources).toHaveLength(new Set(champions).size);
    for (const src of sources) expect(fs.existsSync(path.join(website, "public", src)), src).toBe(true);
  });
});

describe("league scoreboards", () => {
  it("have a local icon for every champion in a recorded League match", () => {
    const matches = path.resolve(website, "../data/matches");
    const used = new Set<string>();
    for (const file of fs.readdirSync(matches)) {
      const match = JSON.parse(fs.readFileSync(path.join(matches, file), "utf8"));
      if (match.game !== "League of Legends") continue;
      for (const game of match.result?.games ?? []) {
        for (const side of game.sides ?? []) for (const champion of [...side.bans, ...side.players.map((player: { champion: string }) => player.champion)]) used.add(champion);
        for (const line of game.playerLines ?? []) used.add(line.champion);
        for (const champion of Object.values({ ...game.picks, ...game.opponentPicks })) used.add(champion as string);
      }
      for (const champion of Object.values(match.result?.opponentDraft ?? {})) used.add(champion as string);
    }
    expect(used.size).toBeGreaterThan(0);
    expect([...used].filter((champion) => !championIconSrc(champion))).toEqual([]);
  });
});
