// The real programs: how to call them, and which ways each of them answers for.
import { spawnSync } from "node:child_process";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { HOME } from "../site/join.js";

const root = join(dirname(fileURLToPath(import.meta.url)), ".."), at = (f) => join(root, "bench", "programs", f), build = (f) => join(root, "build", f);
export const RUN = {
  python: { command: [build("py/bin/python"), at("join.py")], ids: ["python", "pathlib", "werkzeug"] },
  node: { command: ["node", at("join.cjs")], ids: ["node-join", "node-resolve"] },
  php: { command: ["php", at("join.php")], ids: ["php"] },
  ruby: { command: [process.env.RUBY ?? "ruby", at("join.rb")], ids: ["ruby-join", "ruby-expand"] },
  go: { command: [build("join-go")], ids: ["go"] },
  java: { command: ["java", "-cp", build("java"), "Join"], ids: ["java-path", "java-file"] },
  dotnet: { command: ["dotnet", build("cs/join.dll")], ids: ["cs-combine", "cs-join"], home: false },
  rust: { command: [build("rust/release/join")], ids: ["rust"] },
};
export function real(name, cases) {
  const r = RUN[name], hex = (s) => `x${Buffer.from(s).toString("hex")}`;
  const env = { ...process.env, LC_ALL: "C.UTF-8", ...(r.home === false ? {} : { HOME }) };
  const done = spawnSync(r.command[0], r.command.slice(1), { input: `${cases.map((c) => c.map(hex).join(" ")).join("\n")}\n`, maxBuffer: 1 << 29, env });
  const out = (done.stdout ?? "").toString().trim().split("\n").map((l) => l.trim().split(" ").map((x) => (x === "none" ? null : Buffer.from(x.slice(1), "hex").toString())));
  if (done.error || done.status || out.length !== cases.length) throw new Error(`${name}: ${out.length} answers for ${cases.length} questions. ${done.stderr?.toString().slice(-1200)} ${done.error ?? ""}`);
  return r.ids.map((_, i) => out.map((l) => l[i]));
}
/** Four digits for each question: does this check let the name through? */
export const realChecks = (cases) => spawnSync(RUN.python.command[0], [at("checks.py")], { input: `${cases.map((c) => c.map((s) => `x${Buffer.from(s).toString("hex")}`).join(" ")).join("\n")}\n`, maxBuffer: 1 << 28 }).stdout.toString().trim().split("\n");
