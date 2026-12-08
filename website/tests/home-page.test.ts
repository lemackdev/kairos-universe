import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

import WikiHomePage from "@/app/wiki/page";

vi.mock("@/lib/canon/server", async () => {
  const fs = await import("node:fs");
  const path = await import("node:path");
  const catalog = JSON.parse(fs.readFileSync(path.resolve(__dirname, "../.generated/catalog.json"), "utf8"));
  return { getCatalog: () => catalog };
});

describe("wiki front page", () => {
  it("lists only events a Kairos team attends", () => {
    const html = renderToStaticMarkup(createElement(WikiHomePage));
    const linked = new Set([...html.matchAll(/href="\/wiki\/competitions\/([a-z0-9-]+)"/g)].map((match) => match[1]!));
    expect([...linked].sort()).toEqual([
      "elisa-masters-boston-2027", "esl-challenger-league-season-51", "lcs-2027", "lcs-tier-2-2027", "naoc-2027-split-1", "naoc-2027-split-2", "zotac-cup-masters-cordoba-2027"]);
  });
});
