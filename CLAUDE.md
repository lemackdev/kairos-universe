# Kairos Universe

Fictional esports universe (Kairos Esports, League of Legends + Counter-Strike). Canon repo plus Kairospedia wiki site.

## Map
- `data/` canon JSON records (source of truth). `schemas/` record shapes. `index/` navigation only, not canon.
- `docs/` canon docs. Start: `docs/canon/CANON_RULES.md`, `DOCUMENTATION_STANDARDS.md`, `docs/world-state/CURRENT_WORLD_STATE.md`, `docs/timeline/MASTER_TIMELINE.md`, `docs/retcons/`. Open TODOs: `docs/TODO.md`.
- `website/` Next.js Kairospedia (`/wiki`). Scripts in `website/scripts/`, templates in `website/templates/`, docs in `docs/kairospedia/`.
- `kairosdb/` old snapshot app (do not replace). `archive/` historical sources. `assets/`, `artifacts/` big binary files.
- Dev servers: `.claude/launch.json` (kairospedia :3000, kairosdb :3100).

## Canon rules (details in CANON_RULES.md)
- Never invent canon, quotes, dates, results, publishers. Label UNCONFIRMED / TBD / SOFT CANON / NON-CANONICAL. Contradictions are recorded, not resolved by improvisation.
- IDs/slugs lowercase kebab-case, stable, never reused.
- Publications: write only when the user asks, strictly from episode scenes. See memory `project-publications-content-pending`.

## Commands (run from `website/`)
- Full check: `npm run validate:quiet` (prints summary; full log saved to `website/.validate.log`). Use plain `npm run validate` only when a full log is needed.
- Fast checks: `npm run canon:validate`, `npm run typecheck`, `npm run test:unit`.
- New records: `npm run entity:new-<kind>`. Rebuild derived data: `npm run canon:prepare`.

## Token discipline (project policy)
- Read only what the task needs: Grep first, then Read with offset/limit. Do not re-read a file already in context.
- Images: never Read a PNG just to look at it twice. Use `node scripts/shot.mjs <in> [out] [width]` to downscale (default 800px) before viewing, or `--sheet` for a contact sheet of a folder. Prefer `read_page`/`get_page_text` over screenshots. Take a screenshot only to verify a visual change, once, at the end.
- Delegate wide searches and image reviews to a subagent (cavecrew-investigator / Explore) that returns a short verdict.
- Long logs: pipe to a file and show only failures.
- Session handoff: when context passes ~300k tokens or the topic changes, write a short handoff (done, decisions, files touched, next step) and start a new session. One topic per session.
- Effort: default `high`. Use `xhigh` for canon authoring, retcons, architecture, schema changes. `medium` is fine for typo/rename/format fixes and running validation.
- Measure: `node scripts/usage-report.mjs` (tokens per session, avg context, image reads).
