import { deepStrictEqual } from "node:assert";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";

// Same pinned compiler as yubin. Verify cached bytes before extracting or running any code.
const revision = "8334b8645c54d139c02df1f1b33e42c49d3b94ac";
const sha256 = "7b6d95288d479366cae2f4789ed2dc8512037f711b484546e22d1f46aa24bd6b";

export async function compressNames(names: Uint8Array, outDir: string): Promise<string> {
  const cache = resolve("internal/.cache");
  mkdirSync(cache, { recursive: true });
  const temp = mkdtempSync(join(cache, "build-"));
  const archive = join(cache, `kotopack-${revision}.zip`);
  try {
    const cached = existsSync(archive);
    const source = cached ? archive : join(temp, "source.zip");
    if (!cached) {
      const response = await fetch(`https://codeload.github.com/tk1024/kotopack/zip/${revision}`, {
        redirect: "error", signal: AbortSignal.timeout(60_000),
      });
      if (!response.ok) throw Error("Kotopack download failed: " + response.status);
      writeFileSync(source, new Uint8Array(await response.arrayBuffer()));
    }
    if (createHash("sha256").update(readFileSync(source)).digest("hex") !== sha256) {
      throw Error("Kotopack checksum mismatch: " + source);
    }
    if (!cached) renameSync(source, archive);
    execFileSync("unzip", ["-q", archive, "-d", temp]);
    const dir = join(temp, "kotopack-" + revision);
    const tsc = resolve("node_modules/typescript/bin/tsc");
    execFileSync(process.execPath, [tsc, "-p", dir], { stdio: "inherit" });
    const { compileBinary } = await import(pathToFileURL(join(dir, "dist/binary.js")).href);
    const { modules } = await compileBinary({ names }, { outDir });
    const packed = readFileSync(modules.names.dataPath);
    const { open } = await import(pathToFileURL(modules.names.path).href);
    deepStrictEqual(open(packed), new Uint8Array(names));
    return packed.toString("base64");
  } finally {
    rmSync(temp, { recursive: true, force: true });
  }
}
