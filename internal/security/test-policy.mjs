import test from "node:test";
import assert from "node:assert/strict";
import { eligible, green } from "./merge-update.mjs";
import { verifyRelease } from "./release-policy.mjs";

const bot = { login: "dependabot[bot]" };
const repo = "owner/repo";
const pr = {
  user: bot, state: "open", commits: 1, labels: [], changed_files: 1,
  base: { ref: "main" }, head: { sha: "tested", repo: { full_name: repo } },
};
const files = [{ status: "modified", filename: "docs-site/package-lock.json" }];

function head(type) {
  return {
    sha: "tested", author: bot,
    commit: {
      verification: { verified: true },
      message: "Bump lib\n\n---\nupdated-dependencies:\n- dependency-name: lib\n" +
        "  update-type: version-update:semver-" + type + "\n...\n",
    },
  };
}

test("only signed Dependabot npm minor and patch updates", () => {
  for (const type of ["minor", "patch", "major", "unknown"]) {
    assert.equal(eligible(pr, head(type), files, "tested", repo), ["minor", "patch"].includes(type));
  }
  for (const change of [{ draft: true }, { commits: 2 }, { user: { login: "human" } },
    { labels: [{ name: "hold" }] }, { base: { ref: "other" } }]) {
    assert.ok(!eligible({ ...pr, ...change }, head("patch"), files, "tested", repo));
  }
  const unsigned = head("minor");
  unsigned.commit.verification.verified = false;
  assert.ok(!eligible(pr, unsigned, files, "tested", repo));
  assert.ok(!eligible(pr, head("minor"), files, "stale", repo));
  assert.ok(!eligible(pr, head("minor"), files, "tested", "fork"));
  assert.ok(!eligible(pr, head("minor"), [{ status: "modified", filename: "src/main.js" }], "tested", repo));
});

test("both jobs must succeed and only the optional comment may be skipped", () => {
  const success = { name: "test", workflow: "Test", state: "SUCCESS" };
  const playground = { ...success, name: "playground" };
  assert.ok(!green([success]));
  assert.ok(!green([playground]));
  assert.ok(green([success, playground, { name: "comment", workflow: "Test", state: "SKIPPED" }]));
  assert.ok(!green([]));
  for (const state of ["SKIPPED", "PENDING", "FAILURE", "CANCELLED"]) {
    assert.ok(!green([success, { ...playground, state }]));
    assert.ok(!green([success, playground, { name: "additional", state }]));
  }
});

test("require three full days and matching registry integrity", () => {
  const now = Date.parse("2026-01-04T00:00:00Z");
  const check = (time, integrity = "hash") => verifyRelease("lib", "1", "hash", {
    time: { 1: time }, versions: { 1: { dist: { integrity } } },
  }, now);
  const old = "2026-01-01T00:00:00Z";
  check(old);
  assert.throws(() => check("2026-01-01T00:00:00.001Z"), /3 days/);
  assert.throws(() => check(undefined), /3 days/);
  assert.throws(() => check("invalid"), /3 days/);
  assert.throws(() => check(old, "wrong"), /integrity/);
});
