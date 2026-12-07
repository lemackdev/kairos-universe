import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import type { PlayerPortraitAsset, TeamLineupAsset } from "../shared/branding";
import { filterBranding, loadBranding, safeAssetPath } from "../shared/branding";

const appRoot = process.cwd();
const root = path.resolve(appRoot, "..");
const manifest = JSON.parse(fs.readFileSync(path.join(root, "website/kairospedia-publication.json"), "utf8"));
const full = loadBranding(root);
const catalog = filterBranding(full, manifest.enabledTeams);
const destination = path.join(appRoot, "public/branding");
const marker = path.join(destination, ".generated-assets");
if (fs.existsSync(destination) && !fs.existsSync(marker)) throw new Error("Refusing to overwrite an unowned branding directory.");
fs.mkdirSync(destination, { recursive: true });
fs.writeFileSync(marker, "Derived from canonical assets; rebuilt by branding:build.\n");
// Only remove previously generated PNGs, never unrelated application content.
for (const filename of fs.readdirSync(destination)) {
  if (/^[a-z0-9-]+\.png$/.test(filename) && !catalog.assets.some(a => `${a.id}.png` === filename)) {
    fs.unlinkSync(path.join(destination, filename));
  }
}
for (const asset of catalog.assets) fs.copyFileSync(safeAssetPath(root, asset.path), path.join(destination, `${asset.id}.png`));
fs.mkdirSync(path.join(appRoot, ".generated"), { recursive: true });
fs.writeFileSync(path.join(appRoot, ".generated/branding.json"), JSON.stringify(catalog, null, 2) + "\n");
console.log(`Branding validated: ${full.uniforms.length} uniforms, ${full.assets.length} PNG assets. Published: ${catalog.uniforms.length} uniform, ${catalog.assets.length} assets.`);

const portraitManifestPaths = [
  "assets/players/portraits-v2/manifest.json",
  "assets/players/portraits-academy-blue/manifest.json",
  "assets/players/portraits-academy-white/manifest.json",
  "assets/players/portraits-cs-academy/manifest.json",
];
const allPortraits = portraitManifestPaths.flatMap(file => {
  const collection = JSON.parse(fs.readFileSync(path.join(root, file), "utf8")) as { portraits: PlayerPortraitAsset[] };
  return collection.portraits;
});
if (new Set(allPortraits.map(p => p.playerId)).size !== allPortraits.length) throw new Error("Duplicate portrait identity");
const portraits = allPortraits.filter(p => manifest.enabledPlayers.includes(p.playerId));
const portraitDirectory = path.join(appRoot, "public/portraits");
if (fs.existsSync(portraitDirectory) && !fs.existsSync(path.join(portraitDirectory, ".generated-assets"))) throw new Error("Unowned portraits directory");
fs.mkdirSync(portraitDirectory, { recursive: true });
fs.writeFileSync(path.join(portraitDirectory, ".generated-assets"), "Generated publication copies only.\n");
for (const filename of fs.readdirSync(portraitDirectory)) {
  if (/^[a-z0-9-]+\.png$/.test(filename) && !portraits.some(p => `${p.playerId}.png` === filename)) fs.unlinkSync(path.join(portraitDirectory, filename));
}
for (const portrait of portraits) {
  const source = safeAssetPath(root, portrait.file);
  const bytes = fs.readFileSync(source);
  if (createHash("sha256").update(bytes).digest("hex") !== portrait.sha256 || bytes.readUInt32BE(16) !== portrait.width || bytes.readUInt32BE(20) !== portrait.height) throw new Error(`Invalid portrait: ${portrait.playerId}`);
  const player = JSON.parse(fs.readFileSync(path.join(root, "data/players", portrait.playerId + ".json"), "utf8"));
  if (player.ageAtCurrentStoryDate !== portrait.age) throw new Error(`Portrait age mismatch: ${portrait.playerId}`);
  fs.copyFileSync(source, path.join(portraitDirectory, `${portrait.playerId}.png`));
}
fs.writeFileSync(path.join(appRoot, ".generated/portraits.json"), JSON.stringify(portraits, null, 2) + "\n");
console.log(`Portraits validated and published: ${portraits.length}.`);

const lineupManifest = JSON.parse(fs.readFileSync(path.join(root, "assets/teams/lineups/manifest.json"), "utf8")) as { lineups: TeamLineupAsset[] };
const lineupIds = new Set<string>();
const teamFiles = JSON.parse(fs.readFileSync(path.join(root, "index/teams.json"), "utf8")) as string[];
const teams = teamFiles.map(file => JSON.parse(fs.readFileSync(path.join(root, file), "utf8")) as { id: string; roster: string[] });
// A superseded photo shows a roster that has since changed: it stays on file but is not published.
const publishedLineups = lineupManifest.lineups.filter(lineup => !lineup.supersededDate && manifest.enabledTeams.includes(lineup.teamId));
const lineupDirectory = path.join(appRoot, "public/team-lineups");
const tenureFiles: string[] = JSON.parse(fs.readFileSync(path.join(root, "index/roster-tenures.json"), "utf8"));
const activeStarters = new Set<string>();
for (const file of tenureFiles) {
  const tenure = JSON.parse(fs.readFileSync(path.join(root, file), "utf8"));
  if (tenure.isStarter && !tenure.leftDate) activeStarters.add(`${tenure.teamId}/${tenure.playerId}`);
}
if (fs.existsSync(lineupDirectory) && !fs.existsSync(path.join(lineupDirectory, ".generated-assets"))) throw new Error("Unowned team-lineups directory");
fs.mkdirSync(lineupDirectory, { recursive: true });
fs.writeFileSync(path.join(lineupDirectory, ".generated-assets"), "Generated publication copies only.\n");
for (const lineup of lineupManifest.lineups) {
  if (lineupIds.has(lineup.teamId)) throw new Error(`Duplicate team lineup: ${lineup.teamId}`);
  lineupIds.add(lineup.teamId);
  const team = teams.find(item => item.id === lineup.teamId);
  const starters = team?.roster.filter(id => activeStarters.has(`${lineup.teamId}/${id}`));
  if (!team || (!lineup.supersededDate && JSON.stringify(starters) !== JSON.stringify(lineup.playerIds))) throw new Error(`Lineup roster mismatch: ${lineup.teamId}`);
  if (lineup.playerIds.length !== 5 || lineup.playerIds.some(id => !allPortraits.some(p => p.playerId === id))) throw new Error(`Missing approved portrait: ${lineup.teamId}`);
  const bytes = fs.readFileSync(safeAssetPath(root, lineup.file));
  if (!bytes.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])) ||
    bytes.readUInt32BE(16) !== lineup.width || bytes.readUInt32BE(20) !== lineup.height ||
    createHash("sha256").update(bytes).digest("hex") !== lineup.sha256) throw new Error(`Invalid team lineup: ${lineup.teamId}`);
  if (publishedLineups.includes(lineup)) fs.copyFileSync(safeAssetPath(root, lineup.file), path.join(lineupDirectory, `${lineup.teamId}.png`));
}
for (const filename of fs.readdirSync(lineupDirectory)) {
  if (/^[a-z0-9-]+\.png$/.test(filename) && !publishedLineups.some(lineup => `${lineup.teamId}.png` === filename)) fs.unlinkSync(path.join(lineupDirectory, filename));
}
fs.writeFileSync(path.join(appRoot, ".generated/team-lineups.json"), JSON.stringify(publishedLineups, null, 2) + "\n");
console.log(`Team lineups validated and published: ${publishedLineups.length}.`);

const externalLogoSource = path.join(root, "assets/branding/external");
const externalLogoDestination = path.join(appRoot, "public/branding/external");
if (fs.existsSync(externalLogoSource)) {
  const externalMarker = path.join(externalLogoDestination, ".generated-assets");
  if (fs.existsSync(externalLogoDestination) && !fs.existsSync(externalMarker)) throw new Error("Refusing to overwrite an unowned external branding directory.");
  fs.mkdirSync(externalLogoDestination, { recursive: true });
  fs.writeFileSync(externalMarker, "Derived from assets/branding/external; rebuilt by branding:build.\n");
  const sourceFiles = fs.readdirSync(externalLogoSource).filter(f => f !== ".generated-assets");
  for (const filename of fs.readdirSync(externalLogoDestination)) {
    if (filename !== ".generated-assets" && !sourceFiles.includes(filename)) fs.unlinkSync(path.join(externalLogoDestination, filename));
  }
  for (const filename of sourceFiles) fs.copyFileSync(path.join(externalLogoSource, filename), path.join(externalLogoDestination, filename));
  console.log(`External org logos published: ${sourceFiles.filter(f => f !== "manifest.json").length}.`);
}

const competitionLogoSource = path.join(root, "assets/branding/competitions");
const competitionLogoDestination = path.join(appRoot, "public/branding/competitions");
if (fs.existsSync(competitionLogoSource)) {
  const competitionManifest = JSON.parse(fs.readFileSync(path.join(competitionLogoSource, "manifest.json"), "utf8")) as { logos: Array<{ slug: string; file: string }> };
  const ownedMarker = path.join(competitionLogoDestination, ".generated-assets");
  if (fs.existsSync(competitionLogoDestination) && !fs.existsSync(ownedMarker)) throw new Error("Refusing to overwrite an unowned competition branding directory.");
  fs.mkdirSync(competitionLogoDestination, { recursive: true });
  fs.writeFileSync(ownedMarker, "Derived from assets/branding/competitions; rebuilt by branding:build.\n");
  const filenames = new Set(["manifest.json", ...competitionManifest.logos.map(logo => logo.file)]);
  for (const filename of fs.readdirSync(competitionLogoDestination)) {
    if (filename !== ".generated-assets" && !filenames.has(filename)) fs.unlinkSync(path.join(competitionLogoDestination, filename));
  }
  for (const logo of competitionManifest.logos) {
    if (!/^[a-z0-9-]+\.(png|svg)$/.test(logo.file)) throw new Error(`Invalid competition logo filename: ${logo.file}`);
    fs.copyFileSync(path.join(competitionLogoSource, logo.file), path.join(competitionLogoDestination, logo.file));
  }
  fs.copyFileSync(path.join(competitionLogoSource, "manifest.json"), path.join(competitionLogoDestination, "manifest.json"));
  console.log(`Competition logos published: ${competitionManifest.logos.length}.`);
}
