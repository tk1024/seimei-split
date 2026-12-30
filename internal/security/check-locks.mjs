import { readFileSync } from "node:fs";
import { setTimeout as sleep } from "node:timers/promises";

import { verifyRelease } from "./release-policy.mjs";

const registry = "https://registry.npmjs.org/";
const packages = new Map();

const locks = new Map([
  ["--root", "package-lock.json"],
  ["--docs-site", "docs-site/package-lock.json"],
]);
const args = process.argv.slice(2);
if (args.length > 1 || (args.length && !locks.has(args[0]))) {
  throw Error("Usage: node internal/security/check-locks.mjs [--root | --docs-site]");
}
const files = args.length ? [locks.get(args[0])] : [...locks.values()];

for (const file of files) {
  const lock = JSON.parse(readFileSync(file, "utf8"));
  if (lock.lockfileVersion !== 3 || !lock.packages[""]) throw Error(file);
  for (const [path, entry] of Object.entries(lock.packages)) {
    if (!path) continue;
    // Bundled files are covered by the enclosing tarball's integrity.
    const parent = path.split("/node_modules/").slice(0, -1).join("/node_modules/");
    if (entry.inBundle && !entry.resolved && parent && lock.packages[parent]?.resolved) continue;

    const name = path.split("node_modules/").at(-1);
    const { version, resolved, integrity } = entry;
    const tarball = name.split("/").at(-1) + "-" + version + ".tgz";
    if (!/^(@[\w.-]+\/)?[\w.-]+$/.test(name) ||
        resolved !== registry + name + "/-/" + tarball ||
        !/^sha512-[A-Za-z0-9+/]{86}==$/.test(integrity)) {
      throw Error(file + ": unexpected source or integrity for " + path);
    }
    if (!packages.has(name)) packages.set(name, []);
    packages.get(name).push(entry);
  }
}

async function metadata(name) {
  for (let attempt = 0; ; attempt++) {
    try {
      const response = await fetch(registry + name.replace("/", "%2f"), {
        redirect: "error", signal: AbortSignal.timeout(30000),
      });
      if (!response.ok) throw Error(name + ": HTTP " + response.status);
      return await response.json();
    } catch (error) {
      if (attempt >= 2) throw error;
      await sleep(1000 * (attempt + 1));
    }
  }
}

const queue = packages.entries();
async function check() {
  for (const [name, entries] of queue) {
    const data = await metadata(name);
    for (const { version, integrity } of entries) {
      verifyRelease(name, version, integrity, data);
    }
  }
}

await Promise.all(Array.from({ length: 6 }, check));
console.log(`Verified ${files.join(", ")} (${packages.size} package names)`);
