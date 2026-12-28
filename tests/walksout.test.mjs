import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { checks, clean, inside, join } from "../site/join.js";

const F = "/srv/files", who = (name, answer = "outside", folder = F) => join(folder, name).filter((r) => r.answer === answer).map((r) => r.id).join(" ");
const path = (id, name, folder = F) => join(folder, name).find((r) => r.id === id).path;
const passes = (name) => checks(F, name).map((c) => Number(c.passes)).join("");

test("a name that begins with a slash", () => {
  assert.equal(who("/etc/hostname"), "python pathlib java-path cs-combine rust node-resolve ruby-expand");
  assert.equal(who("/etc/hostname", "refused"), "werkzeug");
  assert.equal(path("php", "/etc/hostname"), "/srv/files//etc/hostname");
  assert.equal(path("ruby-join", "//a"), "/srv/files//a");
  assert.equal(who("/srv/files/a"), "");
});

test("two dots", () => {
  assert.equal(who("../a").split(" ").length, 13);
  assert.equal(who("../a", "refused"), "werkzeug");
  assert.equal(who("a/../b"), "");
  assert.equal(path("node-join", "../a"), "/srv/a");
  assert.equal(path("pathlib", "./a//../b/"), "/srv/files/a/../b");
  assert.equal(path("werkzeug", "a/.."), "/srv/files/.");
});

test("the home folder", () => {
  assert.equal(who("~/a"), "ruby-expand");
  assert.equal(who("~bob/a", "user"), "ruby-expand");
  assert.equal(path("ruby-expand", "a~/b"), "/srv/files/a~/b");
});

test("slashes at the front", () => {
  assert.equal(path("pathlib", "//a//b"), "//a/b");
  assert.equal(path("pathlib", "///a//b"), "/a/b");
  assert.equal(path("ruby-expand", "//a/../b"), "/b");
  assert.equal(path("ruby-expand", "///a"), "///a");
});

test("no name", () => {
  assert.deepEqual(["python", "pathlib", "cs-combine", "rust", "werkzeug"].map((id) => path(id, "")), [`${F}/`, F, F, `${F}/`, F]);
});

test("the checks", () => {
  assert.equal(passes("a.txt"), "1111");
  assert.equal(passes("/etc/hostname"), "1000");
  assert.equal(passes("../a"), "0100");
  assert.equal(passes("../files-old/a"), "0110");
  assert.equal(passes("a..b"), "0111");
  assert.equal(passes("//srv/files/a"), "1000");
});

test("small parts", () => {
  assert.equal(clean("//a/./b/../../../c/"), "/c");
  assert.ok(inside("/", "/a"));
  assert.ok(inside(F, F));
  assert.ok(!inside(F, "/srv/files-old"));
});

test("the command line", () => {
  const cli = (...a) => spawnSync(process.execPath, [fileURLToPath(new URL("../bin/walksout.mjs", import.meta.url)), ...a], { encoding: "utf8" });
  assert.equal(cli(F, "../a").status, 1);
  assert.equal(cli(F, "a.txt").status, 0);
  assert.equal(JSON.parse(cli(F, "a", "--json").stdout).ways.length, 14);
  assert.equal(cli("/", "a").status, 0);
  for (const bad of [[], [F], ["srv", "a"], [F, "a", "b"], [F, "a", "--no"]]) assert.equal(cli(...bad).status, 2, bad.join());
});
