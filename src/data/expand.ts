import type { PackedLexicon } from "../core/types.js";
import { unpackWords } from "./packedWords.ts";

type Decoder = (bytes: Uint8Array) => Uint8Array;
type NodeProcess = { getBuiltinModule?(name: string): { brotliDecompressSync?: Decoder } | undefined };

// Use native Brotli when available. The bundled Kotopack reader keeps browser
// imports synchronous and works offline without Node polyfills.
export function expandNames(encoded: string, open: Decoder): Pick<PackedLexicon, "sei" | "mei" | "folded"> {
  const node = (globalThis as { process?: NodeProcess }).process;
  const decode = node?.getBuiltinModule?.("node:zlib")?.brotliDecompressSync ?? open;
  const raw = atob(encoded);
  const bytes = new Uint8Array(raw.length);
  for (let i = 0; i < raw.length; i++) bytes[i] = raw.charCodeAt(i);
  const text = new TextDecoder("utf-16le").decode(decode(bytes));
  const [sei, mei, folded]: [string, string, PackedLexicon["folded"]] = JSON.parse(text);
  return { sei: unpackWords(sei), mei: unpackWords(mei), folded };
}
