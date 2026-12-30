import test from "node:test";
import assert from "node:assert/strict";
import { route, sample, draft } from "../core.js";
test("policies for the sample tickets", () =>
  assert.deepEqual(
    sample.map((s) => route(s.join(" ")).pick),
    ["KB-101", "KB-105", "KB-102", "KB-108", "KB-103", ""],
  ));
test("unknown words never force a policy", () => {
  assert.equal(route("a poem").manual, true);
  assert.ok(!draft("").includes("days"));
});
test("security overrides access or billing", () => {
  const t = route("hacked double card duplicate charge");
  assert.ok(t.risk);
  assert.equal(t.pick, "KB-108");
});
