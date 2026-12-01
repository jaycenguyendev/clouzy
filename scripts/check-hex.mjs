import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");
const src = path.join(root, "src");
const HEX = /(?<![\w&])#(?:[0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{3,4})\b/g;
const GRADIENT_ART = new Set(["HeroArt.tsx", "DoorArt.tsx"]);
const GRADIENT_STOP = /<stop\b|stopColor/;

function walk(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name);
    return entry.isDirectory() ? walk(full) : [full];
  });
}

const isTest = (file) => /\.test\.[jt]sx?$/.test(file);
const inDir = (file, dir) => file.startsWith(path.join(src, dir) + path.sep);
const isGuarded = (file) =>
  !isTest(file) &&
  (/^skins.*\.tsx$/.test(path.basename(file)) ||
    (/\.[jt]sx?$/.test(file) && (inDir(file, "scene") || inDir(file, "components"))));

const hits = [];
for (const file of walk(src).filter(isGuarded)) {
  const allowStops = GRADIENT_ART.has(path.basename(file));
  readFileSync(file, "utf8")
    .split("\n")
    .forEach((line, i) => {
      if (allowStops && GRADIENT_STOP.test(line)) return;
      for (const match of line.matchAll(HEX)) {
        hits.push(`${path.relative(root, file)}:${i + 1}  ${match[0]}`);
      }
    });
}

if (hits.length) {
  console.error(hits.join("\n"));
  console.error(`\ncheck:hex: ${hits.length} hard-coded hex colour(s); use theme tokens instead.`);
  process.exit(1);
}
console.log("check:hex: no hard-coded hex colours.");
