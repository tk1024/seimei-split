import { packWords, unpackWords } from "./packedWords.js";

// Shift katakana down to start just after the prefix digits. The most common
// kana then take one byte in UTF-8, and each still occupies one UTF-16 unit.
const OFFSET = 0x30a0 - 0x3a;

type PackedReadings = [words: string, flags: number | number[]];

export function packReadings(readings: Record<string, number>): PackedReadings {
  const words = Object.keys(readings).map((reading) => {
    if (/[^\u30a0-\u30ff]/.test(reading)) throw new Error(`Unsupported reading: ${reading}`);
    return reading.replace(/./g, (char) => String.fromCharCode(char.charCodeAt(0) - OFFSET));
  });
  const flags = Object.values(readings);
  const first = flags[0] ?? 0;
  return [packWords(words), flags.every((flag) => flag === first) ? first : flags];
}

export function unpackReadings([words, flags]: PackedReadings): Record<string, number> {
  const readings: Record<string, number> = {};
  for (const [index, word] of unpackWords(words).entries()) {
    let reading = "";
    for (let i = 0; i < word.length; i++) {
      reading += String.fromCharCode(word.charCodeAt(i) + OFFSET);
    }
    readings[reading] = typeof flags === "number" ? flags : flags[index]!;
  }
  return readings;
}
