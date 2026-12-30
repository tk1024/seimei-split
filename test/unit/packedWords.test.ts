import { describe, it, expect } from "vitest";
import { packWords, unpackWords } from "../../src/data/packedWords";
import { packReadings, unpackReadings } from "../../src/data/packedReadings";

describe("表記の圧縮", () => {
  it("直前の語と共通する部分を長さで表す", () => {
    const words = ["山下", "山田", "山田太", "田中"];
    expect(packWords(words)).toBe("0山下1田2太0田中");
    expect(unpackWords("0山下1田2太0田中")).toEqual(words);
  });

  it("空の辞書を復元する", () => {
    expect(unpackWords(packWords([]))).toEqual([]);
  });

  it("短くなる語や重複する語の順序を保つ", () => {
    const words = ["林田", "林", "林", "林野", "林"];
    expect(unpackWords(packWords(words))).toEqual(words);
  });

  it("サロゲートペアの上位だけが一致しても途中で切らない", () => {
    const words = ["𠮷田", "𠮷野", "𠮸田"];
    expect(packWords(words)).toBe("0𠮷田2野0𠮸田");
    expect(unpackWords(packWords(words))).toEqual(words);
  });

  it("共通部分が9単位を超えても残りを省略しない", () => {
    const prefix = "一二三四五六七八𠮷十";
    const words = [prefix + "田", prefix + "山"];
    expect(packWords(words)).toBe(`0${prefix}田8𠮷十山`);
    expect(unpackWords(packWords(words))).toEqual(words);
  });

  it("区切りと衝突する半角数字は生成時に検出する", () => {
    expect(() => packWords(["田1"])).toThrow(/田1/);
  });
});

describe("読みの圧縮", () => {
  it("共通のフラグを1つだけ保存し、キーの順序を保つ", () => {
    const readings = { ユウ: 3, ユ: 3, ユー: 3, アイ: 3 };
    const packed = packReadings(readings);
    expect(packed[1]).toBe(3);
    expect(Object.entries(unpackReadings(packed))).toEqual(Object.entries(readings));
  });

  it("読みごとに異なるフラグも復元する", () => {
    const readings = { アオ: 1, アオイ: 3, アオキ: 2 };
    expect(unpackReadings(packReadings(readings))).toEqual(readings);
  });

  it("空の読み辞書を復元する", () => {
    expect(unpackReadings(packReadings({}))).toEqual({});
  });

  it("符号化できない文字は生成時に検出する", () => {
    expect(() => packReadings({ あ: 1 })).toThrow(/あ/);
  });
});
