import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, it, expect } from "vitest";
import { foldVariants } from "../../src/core/normalize";
import { lexicon } from "../../src/data/bundled";
import { reading } from "../../src/reading";

it.each(["sei", "mei"] as const)("%s は先頭文字の収録語数が多い順、同数なら辞書順に並ぶ", (kind) => {
  const words = lexicon[kind];
  const counts = new Map<number, number>();
  for (const word of words) {
    const first = word.codePointAt(0)!;
    counts.set(first, (counts.get(first) ?? 0) + 1);
  }
  const count = (word: string) => counts.get(word.codePointAt(0)!)!;
  expect(words).toEqual([...words].sort().sort((a, b) => count(b) - count(a)));
});

describe("生成した辞書の folded", () => {
  const entries = Object.entries(lexicon.folded);

  it("キーが foldVariants の不動点である", () => {
    expect(entries.filter(([key]) => foldVariants(key) !== key)).toEqual([]);
  });

  it("元の表記はキーと異なり、畳み込むとキーになる", () => {
    const invalid = entries.filter(([key, surfaces]) =>
      surfaces.some((surface) => surface === key || foldVariants(surface) !== key),
    );
    expect(invalid).toEqual([]);
  });

  const bothKinds = [new Set(lexicon.sei), new Set(lexicon.mei)];

  it("同じ種別の辞書にない畳み込み先の表記がすべて登録されている", () => {
    const missing = bothKinds.flatMap((surfaces) =>
      [...surfaces].filter((surface) => {
        const key = foldVariants(surface);
        return key !== surface && !surfaces.has(key) && !lexicon.folded[key]?.includes(surface);
      }),
    );
    expect(missing).toEqual([]);
  });

  it("実行時に参照されない表記を含まない", () => {
    const unused = entries.filter(([key, values]) =>
      values.some((value) => !bothKinds.some((surfaces) => surfaces.has(value) && !surfaces.has(key))),
    );
    expect(unused).toEqual([]);
  });
});

describe("生成した読みデータ", () => {
  const extractedPath = resolve(__dirname, "../../internal/.cache/unidic.tsv");

  it.skipIf(!existsSync(extractedPath))("読みの種類数が抽出結果と一致する", () => {
    const rows = readFileSync(extractedPath, "utf-8")
      .trim()
      .split("\n")
      .slice(1)
      .map((line) => {
        const [kind, , reading] = line.split("\t");
        return { kind, reading };
      });
    const distinct = (kind: string) =>
      new Set(rows.filter((row) => row.kind === kind && row.reading).map((row) => row.reading)).size;

    expect(Object.keys(reading.sei)).toHaveLength(distinct("sei"));
    expect(Object.keys(reading.mei)).toHaveLength(distinct("mei"));
  });
});
