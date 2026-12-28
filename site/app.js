import { checks, clean, join } from "./join.js";

const $ = (id) => document.getElementById(id);
const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };
const HEAD = { outside: "Out of the folder", user: "Somewhere else", refused: "Refuses", inside: "Stays in" };
const NONE = { refused: "None", user: "looks for a user of that name" };

function go() {
  const folder = $("folder").value, name = $("name").value;
  $("found").replaceChildren();
  $("check").hidden = true;
  if (!folder.startsWith("/")) { $("answer").textContent = "The folder has to begin with a slash."; return; }
  const rows = join(folder, name), of = (a) => rows.filter((r) => r.answer === a), out = of("outside").length;
  $("answer").textContent = out ? `${out} of ${rows.length} leave ${clean(folder)}.` : "Nobody leaves the folder.";
  $("found").replaceChildren(...Object.keys(HEAD).filter((a) => of(a).length).map((a) => el("section", { className: a }, el("h3", { textContent: HEAD[a] }), el("ul", {}, ...of(a).map((r) => el("li", {},
    el("span", {}, el("b", { textContent: r.name }), el("code", { textContent: r.code })),
    el("span", { className: "path" }, el("code", { textContent: r.path ?? NONE[a] }), ...(r.path && r.lands !== r.path ? [el("small", { textContent: `leads to ${r.lands}` })] : []))))))));
  if (clean(folder) === "/") return;
  $("check").hidden = false;
  $("checks").replaceChildren(...checks(folder, name).map((c) => el("tr", {}, el("th", { scope: "row" }, el("code", { textContent: c.code })), el("td", { className: c.right ? "" : "bad", textContent: `${c.passes ? "gets through" : "is stopped"}${c.right ? "" : ", wrongly"}` }))));
}
for (const b of document.querySelectorAll("[data-n]")) b.addEventListener("click", () => { $("folder").value = "/srv/files"; $("name").value = b.dataset.n; go(); });
$("ask").addEventListener("input", go);
$("ask").addEventListener("submit", (e) => e.preventDefault());
$("folder").value = "/srv/files"; $("name").value = "/etc/hostname";
go();
