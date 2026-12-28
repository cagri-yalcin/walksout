// What becomes of a folder and a name when a program puts them together, on Linux. No dependencies.

/** Takes out empty parts, "." and "..", as the system does when it walks the path (without links). */
export function clean(path) {
  const out = [];
  for (const p of path.split("/")) if (p === "..") out.pop(); else if (p && p !== ".") out.push(p);
  return `/${out.join("/")}`;
}
const rooted = (n) => n.startsWith("/"), ends = (b) => b.endsWith("/");
const glue = (b, n) => (ends(b) ? b + n : `${b}/${n}`);
/** Python's pathlib: no empty parts and no ".", but ".." stays. Exactly two slashes at the front stay two. */
function pathlib(p) { const front = /^\/\/(?!\/)/.test(p) ? "//" : "/"; return front + p.split("/").filter((x) => x && x !== ".").join("/"); }
/** Java: no empty parts, "." and ".." stay. */
const java = (p) => p.replace(/\/+/g, "/").replace(/(.)\/$/, "$1");
const node = (p) => { const c = clean(p); return p.endsWith("/") && c !== "/" ? `${c}/` : c; };
function rubyJoin(b, n) {
  if (ends(b)) return rooted(n) ? b.replace(/\/+$/, "") + n : b + n;
  return rooted(n) ? b + n : `${b}/${n}`;
}
/** Ruby keeps the slashes at the front, until ".." takes the first part away. "~" is the home folder. */
function rubyExpand(b, n, home) {
  if (/^~[^/]/.test(n)) return null;
  const p = n.startsWith("~") ? home + n.slice(1) : rooted(n) ? n : glue(b, n), out = [];
  let front = /^\/+/.exec(p)[0];
  for (const x of p.split("/")) if (x === "..") { if (out.length === 1) front = "/"; out.pop(); } else if (x && x !== ".") out.push(x);
  return front + out.join("/");
}
function safe(b, n) {
  if (n === "") return b;
  const up = [], parts = n.split("/");
  for (const p of parts) if (p && p !== ".") { if (p === ".." && up.length && up.at(-1) !== "..") up.pop(); else up.push(p); }
  return rooted(n) || up[0] === ".." ? null : glue(b, up.join("/") || ".");
}
const W = (id, name, code, join) => ({ id, name, code, join });
export const WAYS = [
  W("python", "Python", "os.path.join(folder, name)", (b, n) => (rooted(n) ? n : glue(b, n))),
  W("pathlib", "Python", "Path(folder) / name", (b, n) => pathlib(rooted(n) ? n : glue(b, n))),
  W("java-path", "Java", "Path.of(folder).resolve(name)", (b, n) => java(rooted(n) ? n : n ? glue(b, n) : b)),
  W("cs-combine", "C#", "Path.Combine(folder, name)", (b, n) => (rooted(n) ? n : n ? glue(b, n) : b)),
  W("rust", "Rust", "folder.join(name)", (b, n) => (rooted(n) ? n : glue(b, n))),
  W("node-resolve", "Node.js", "path.resolve(folder, name)", (b, n) => clean(rooted(n) ? n : glue(b, n))),
  W("ruby-expand", "Ruby", "File.expand_path(name, folder)", rubyExpand),
  W("node-join", "Node.js", "path.join(folder, name)", (b, n) => node(n ? `${b}/${n}` : b)),
  W("go", "Go", "filepath.Join(folder, name)", (b, n) => clean(`${b}/${n}`)),
  W("java-file", "Java", "new File(folder, name)", (b, n) => java(`${b}/${n}`)),
  W("ruby-join", "Ruby", "File.join(folder, name)", rubyJoin),
  W("cs-join", "C#", "Path.Join(folder, name)", (b, n) => (n === "" || ends(b) || rooted(n) ? b + n : `${b}/${n}`)),
  W("php", "PHP", '"$folder/$name"', (b, n) => `${b}/${n}`),
  W("werkzeug", "Python, Werkzeug (Flask)", "safe_join(folder, name)", safe),
];
export const HOME = "/home/app";
export const inside = (folder, path) => { const b = clean(folder), p = clean(path); return p === b || b === "/" || p.startsWith(`${b}/`); };
/** For every way: the path it makes, where that leads, and if it is still in the folder. No path: Werkzeug refuses, Ruby looks for a user. */
export function join(folder, name, home = HOME) {
  return WAYS.map(({ id, name: who, code, join: put }) => {
    const path = put(folder, name, home);
    return path === null ? { id, name: who, code, path, lands: null, answer: id === "werkzeug" ? "refused" : "user" } : { id, name: who, code, path, lands: clean(path), answer: inside(folder, path) ? "inside" : "outside" };
  });
}
/** Checks that people write behind os.path.join, and if they let the name through. The folder is a clean one, not "/". */
export function checks(folder, name) {
  const b = clean(folder), path = WAYS[0].join(b, name), c = (/^\/\/(?!\/)/.test(path) ? "/" : "") + clean(path), good = c.startsWith(`${b}/`);
  return [
    ['".." not in name', !name.includes("..")],
    ["path.startswith(folder)", path.startsWith(b)],
    ["normpath(path).startswith(folder)", c.startsWith(b)],
    ['normpath(path).startswith(folder + "/")', good],
  ].map(([code, passes]) => ({ code, passes, right: passes === good }));
}
