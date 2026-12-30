import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";

const bot = "dependabot[bot]";

export function eligible(pr, head, files, sha, repo) {
  if (pr.user.login !== bot || pr.draft || pr.state !== "open" ||
      pr.base.ref !== "main" || pr.head.repo?.full_name !== repo ||
      pr.head.sha !== sha || pr.commits !== 1 || head.sha !== sha ||
      head.author?.login !== bot || !head.commit.verification.verified ||
      pr.labels.some(({ name }) => /^(hold|do not merge|no-automerge)$/i.test(name))) return false;

  if (!files.length || files.length !== pr.changed_files ||
      !files.every(f => f.status === "modified" &&
        /^(docs-site\/)?package(-lock)?\.json$/.test(f.filename)) ||
      !files.some(f => f.filename.endsWith("package-lock.json"))) return false;

  // Only individual updates with an explicit classification in the signed message.
  const metadata = head.commit.message.split("\n---\nupdated-dependencies:\n").at(-1);
  return metadata !== head.commit.message &&
    metadata.match(/^- dependency-name:/gm)?.length === 1 &&
    metadata.match(/^  update-type:/gm)?.length === 1 &&
    /^  update-type: version-update:semver-(minor|patch)$/m.test(metadata);
}

export function green(checks) {
  const passed = name => checks.some(c => c.workflow === "Test" && c.name === name && c.state === "SUCCESS");
  return passed("test") && passed("playground") &&
    checks.every(c => c.state === "SUCCESS" ||
      (c.workflow === "Test" && c.name === "comment" && c.state === "SKIPPED"));
}

if (import.meta.main) {
  const { workflow_run: run, repository } = JSON.parse(readFileSync(process.env.GITHUB_EVENT_PATH));
  const repo = repository.full_name;
  const gh = (...args) => execFileSync("gh", args, { encoding: "utf8" });
  const api = path => JSON.parse(gh("api", "repos/" + repo + "/" + path));
  const branch = encodeURIComponent(repository.owner.login + ":" + run.head_branch);
  const prs = api("pulls?state=open&base=main&head=" + branch);
  if (prs.length !== 1 || prs[0].head.sha !== run.head_sha) process.exit(0);

  const number = String(prs[0].number);
  const path = "pulls/" + number;
  const pr = api(path);
  if (!eligible(pr, api("commits/" + run.head_sha), api(path + "/files"), run.head_sha, repo)) {
    console.log("Requires manual review");
    process.exit(0);
  }
  const checks = JSON.parse(gh("pr", "checks", number, "--repo", repo, "--json", "name,state,workflow"));
  if (!green(checks)) throw Error("Missing or unsuccessful checks");
  gh("pr", "merge", number, "--repo", repo, "--squash", "--match-head-commit", run.head_sha);
}
