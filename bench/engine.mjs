// Random folders and names: the real programs and this tool have to make the same path of them, letter by letter.
//   node bench/engine.mjs 5000 1 [program ...]
import { posix } from "node:path";
import { WAYS, checks, clean } from "../site/join.js";
import { RUN, real, realChecks } from "./run.mjs";

const total = Number(process.argv[2] ?? 2000), only = process.argv.slice(4);
// Java 17 leaves a slash at the end if the name is nothing but slashes. Java 21 does not, and the tool goes with 21.
const JAVA_17 = process.env.JAVA_17 === "1";
let s = Number(process.argv[3] ?? 1) * 2654435761 >>> 0;
const rnd = () => { s = (s + 0x6d2b79f5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 2 ** 32; };
const int = (a, b) => a + Math.floor(rnd() * (b - a + 1)), pick = (l) => l[int(0, l.length - 1)], maybe = (p) => rnd() < p;
const PART = ["a", "b", "files", "files-old", "..", "..", "..", ".", "...", "..a", ".a", "a b", "ş", "~", "a~", "", "", "a.txt", "\\", "-", "*"];
const slash = () => pick(["/", "/", "/", "/", "//", "///"]);
const base = () => `/${pick(["", "/", ""])}${Array.from({ length: int(0, 3) }, () => pick(["srv", "files", "a", ".", "..", "files-old", "x y"])).join(slash())}${pick(["", "", "", "/", "//"])}`;
function name() {
  for (;;) { const n = `${pick(["", "", "", "", "/", "//", "///", "./", "../", "~/"])}${Array.from({ length: int(0, 4) }, () => pick(PART)).join(slash())}${pick(["", "", "", "/", "//"])}`; if (!/^~[^/]/.test(n)) return n; }
}
let asked = 0, bad = 0;
for (const p in RUN) {
  if (only.length && !only.includes(p)) continue;
  const cases = Array.from({ length: total }, () => [base(), name()]), answers = real(p, cases);
  RUN[p].ids.forEach((id, j) => {
    const way = WAYS.find((w) => w.id === id), wrong = [];
    cases.forEach(([b, n], i) => { let mine = way.join(b, n, "/home/app"); if (JAVA_17 && id === "java-file" && /^\/+$/.test(n) && mine !== "/") mine += "/"; if (mine !== answers[j][i]) wrong.push([b, n, answers[j][i], mine]); });
    asked += total; bad += wrong.length;
    console.log(`${way.name.padEnd(26)}${way.code.padEnd(34)}${total - wrong.length} of ${total} the same`);
    for (const w of wrong.sort((x, y) => (x[0] + x[1]).length - (y[0] + y[1]).length).slice(0, Number(process.env.SHOW ?? 6))) console.log(`    ${JSON.stringify(w[0])} and ${JSON.stringify(w[1])}   it says ${JSON.stringify(w[2])}, the tool ${JSON.stringify(w[3])}`);
  });
}
for (let i = 0; i < total; i++) { const p = base() + name(); if (clean(p) !== (posix.resolve("/", p))) { bad++; console.log("clean", p); } }
if (!only.length) {
  const cases = Array.from({ length: total }, () => [clean(base()), name()]).filter(([b]) => b !== "/"), answers = realChecks(cases);
  let same = 0;
  cases.forEach(([b, n], i) => { const mine = checks(b, n).map((c) => Number(c.passes)).join(""); if (mine === answers[i]) same++; else { bad++; console.log("checks", b, n, answers[i], mine); } });
  console.log(`the four checks, in Python: ${same} of ${cases.length} names the same`);
}
console.log(bad ? `${bad} different` : "nothing different");
console.log(`${asked} paths asked`);
process.exit(bad ? 1 : 0);
