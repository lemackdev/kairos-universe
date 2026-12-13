# Counter-Strike World Ranking 2027

**Canon status:** CONFIRMED (author-maintained)
**Data:** `data/competitive-world-overrides/cs-world-ranking-2027.json`
**Page:** `/wiki/rankings/counter-strike`

## Rules

- The ranking is maintained by hand. Each entry holds a team id, its HLTV world-ranking position and the position it held in the previous ranking.
- Only the Counter-Strike teams of the repository are listed, so the ranking runs from 1 to 52.
- The change column shows the movement from the previous position. No points are recorded.
- The Kairos teams have no HLTV position.
- Rosters shown on the page are the frozen 2027 starting fives.

## Current snapshot

Ranking of 2027-03-18 (Episode 169), authored on the author's request from the FISSURE London finals, DreamHack Open #1 and the ESL Challenger League S51 quarter-finals. Top ten: 1 Spirit, 2 Natus Vincere, 3 MOUZ, 4 Team Vitality, 5 Falcons, 6 FURIA, 7 The MongolZ, 8 BetBoom, 9 PARIVISION, 10 MIBR. Kairos Gaming is 26th and Academy Green 51st. No episode narrates these positions.

## Ranking of 2027-03-14

Ranking of 2027-03-14 (Episode 165), authored on the author's request from PGL Chicago, FISSURE London through the quarter-finals, Elisa Masters Boston, ZOTAC Córdoba and the ESL Challenger League S51 group stage. Premier results weigh more than Tier 2; upsets add weight. Top ten: 1 Spirit, 2 Natus Vincere, 3 Team Vitality, 4 Falcons, 5 MOUZ, 6 FURIA, 7 The MongolZ, 8 BetBoom, 9 PARIVISION, 10 MIBR. Kairos Gaming is 28th and Academy Green 51st. No episode narrates these positions.

## Ranking of 2027-02-28

Authored from BLAST Toronto, the PGL Chicago group stage and Elisa Masters Boston through the quarter-finals: Kairos Gaming 29th, Academy Green 51st.

## Previous snapshot

Ranking of 2027-02-17 (Episode 140). Kairos Gaming 41st (from 51st) and Academy Green 52nd are narrated. All other movement is authored by author answer from the IEM Dallas and CCT North America #1 results: playoff teams climb, higher-ranked early exits drop, idle teams can be passed.

## Opening snapshot

HLTV world ranking of 2026-11-09 (https://www.hltv.org/ranking/teams/2026/november/9): all 50 external repository teams are ranked, from MOUZ (#1) to LAG (#111). Previous positions come from HLTV's change column.

## Updating

Edit `position` and `previousPosition` in the data file, then run `npm run canon:prepare` from `website/`.
