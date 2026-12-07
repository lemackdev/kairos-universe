# League Results 2027

**Data:** `data/competitive-world-overrides/league-results-2027.json`. Loaded and validated by `website/src/lib/external/worldState2027.ts`; shown as standings, head-to-head and schedule scores on every league page.

## Rules

- One entry per league competition slug, each with a `provenance` and a list of series (week, date, home team, away team, games won by each, optional Kairos match id).
- Series are best-of-three: the winner has 2 games, the loser 0 or 1. Home and away follow the generated schedule (`website/src/lib/leagueSchedule.ts`); a test checks every result against it.
- Standings sort by series wins, then game difference, then game wins; teams with identical records share a rank.

## Provenance

- `narrated-canon`: LCS and NACL week 1, from Episodes 141-145. The PDF's NACL "Sentinels" are Evil Geniuses.
- `author-authorized-simulation`: week 1 of LEC, LCK, LPL, CBLOL, LCP, EMEA Masters, LCK Challengers, LDL, Circuito Desafiante and LCP Challengers. Written on the author's authorization (2026-12-06): stronger teams usually win, with a few upsets. Not narrated; may be replaced by episode canon later.

Only week 1 exists. Later weeks show 0-0 until results are added.
