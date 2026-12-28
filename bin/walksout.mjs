#!/usr/bin/env node
import { parseArgs } from "node:util";
import { checks, clean, join } from "../site/join.js";

const HELP = `walksout FOLDER NAME     what becomes of a folder and a file name when they are put together?

  walksout /srv/files /etc/hostname
  walksout /srv/files ../files-old/a.txt

Nothing is opened. FOLDER has to begin with a slash. The rules are those of Linux.

  --json   print the result as JSON
  --help   show this

Exit code: 0 nobody leaves the folder, 1 somebody does, 2 could not run`;

const stop = (why) => { console.error(`walksout: ${why}`); process.exit(2); };
let o;
try { o = parseArgs({ allowPositionals: true, options: { json: { type: "boolean" }, help: { type: "boolean" } } }); } catch (e) { stop(e.message); }
if (o.values.help) { console.log(HELP); process.exit(0); }
if (o.positionals.length !== 2) stop("give a folder and a name; --help shows how");
const [folder, name] = o.positionals;
if (!folder.startsWith("/")) stop("the folder has to begin with a slash");
const ways = join(folder, name), tests = clean(folder) === "/" ? [] : checks(folder, name);
if (o.values.json) console.log(JSON.stringify({ folder, name, ways, checks: tests }, null, 2));
else {
  const say = { inside: "stays in", outside: "OUT", refused: "refuses", user: "OTHER USER" };
  for (const w of ways) console.log(`  ${say[w.answer].padEnd(12)}${w.name.split(",")[0].padEnd(9)}${w.code.padEnd(32)}${w.path === null ? "" : JSON.stringify(w.path)}${w.path !== null && w.lands !== w.path ? `, leads to ${JSON.stringify(w.lands)}` : ""}`);
  if (tests.length) console.log("\nChecks behind os.path.join:");
  for (const c of tests) console.log(`  ${(c.passes ? "gets through" : "is stopped").padEnd(14)}${c.right ? "       " : "WRONG  "}${c.code}`);
}
process.exitCode = ways.some((w) => w.answer === "outside" || w.answer === "user") ? 1 : 0;
