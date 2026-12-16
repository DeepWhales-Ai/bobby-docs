// Krypt 16 Dec (A58): Bobby PRO ($29/mo) and Bobby Edge are dropped from every doc and site. Runs before every build
// (prebuild), so a page that names or prices either again fails the build instead of going live.
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

const ROOTS = ["docs", "src", "static", "blog"];
const FILES = /\.(mdx?|jsx?|tsx?|txt|json|html)$/;
const DROPPED = /\bBobby[ _-]?(PRO|Edge)\b|\bbobby_(pro|edge)\b|\$29\s*\/\s*mo\b|\$29\/month/i;

function* walk(dir) {
  let names;
  try { names = readdirSync(dir); } catch { return; }
  for (const name of names) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) yield* walk(path);
    else if (FILES.test(name)) yield path;
  }
}

export function findDropped(roots = ROOTS) {
  const hits = [];
  for (const root of roots) {
    for (const file of walk(root)) {
      readFileSync(file, "utf8").split("\n").forEach((line, i) => {
        if (DROPPED.test(line)) hits.push(`${file}:${i + 1}: ${line.trim().slice(0, 120)}`);
      });
    }
  }
  return hits;
}

if (!DROPPED.test("## Bobby PRO · $29/mo")) throw new Error("check-dropped-products: the pattern no longer catches the old heading");
const hits = findDropped();
if (hits.length) {
  console.error("Bobby PRO and Bobby Edge were dropped (Krypt, 16 Dec). Remove these lines:\n" + hits.join("\n"));
  process.exit(1);
}
console.log("check-dropped-products: no Bobby PRO or Bobby Edge on any page");
