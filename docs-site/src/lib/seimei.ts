import type { AnalyzeResult, SplitOptions } from "../../../src/core/types";

export interface Seimei {
  analyze(name: string, options?: SplitOptions): AnalyzeResult;
}

// The docs build publishes the dictionary alongside the site, not in its JS bundle.
export function loadSeimei(): Promise<Seimei> {
  return import(/* @vite-ignore */ `${import.meta.env.BASE_URL}seimei-split.js`);
}

export interface LineResult {
  input: string;
  analysis: AnalyzeResult;
}

export const reasons: Record<AnalyzeResult["reason"], string> = {
  space: "空白で分割",
  dictionary: "辞書に一致",
  boundary: "文字種の境界で分割",
  "katakana-sei": "カタカナ姓の規則を適用",
  "sei-match": "姓が辞書に一致",
  reading: "読みが一致",
  "low-confidence": "信頼度が低い候補から推定",
  "not-full-name": "フルネーム以外と判定",
  insufficient: "分割の根拠が不足",
  "no-candidate": "分割候補なし",
  "no-dictionary": "辞書未設定",
};
