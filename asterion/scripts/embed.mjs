// Builds Asterion as a static site and copies it to ../website/public/asterion, so it is served at <kairos url>/asterion.
import { execSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");
const target = path.resolve(root, "../website/public/asterion");
execSync("npx next build", { cwd: root, stdio: "inherit", env: { ...process.env, ASTERION_EMBED: "1" } });
fs.rmSync(target, { recursive: true, force: true });
fs.cpSync(path.join(root, "out"), target, { recursive: true });
fs.rmSync(path.join(root, "out"), { recursive: true, force: true });
console.log(`Asterion embedded at ${target}`);
