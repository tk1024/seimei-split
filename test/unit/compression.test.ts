import { readFileSync } from "node:fs";
import { brotliDecompressSync } from "node:zlib";
import { expect, it } from "vitest";
import { open } from "../../src/data/generated/names.js";

it("ブラウザ用の復元器がNode.jsと同じ辞書を返し、破損を検出する", () => {
  const bytes = readFileSync("src/data/generated/names.bin");
  expect(Buffer.from(open(bytes)).equals(brotliDecompressSync(bytes))).toBe(true);
  bytes[0] = bytes[0]! ^ 1;
  expect(() => open(bytes)).toThrow();
});
