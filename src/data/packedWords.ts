// Each suffix starts with one ASCII digit: the number of UTF-16 code units
// reused from the previous word. Longer prefixes simply repeat the excess.
export function packWords(words: string[]): string {
  let previous = "";
  let packed = "";
  for (const word of words) {
    if (/\d/.test(word)) throw new Error(`ASCII digit in dictionary word: ${word}`);
    let shared = 0;
    while (shared < 9 && shared < word.length && previous[shared] === word[shared]) shared++;
    // Never leave half a surrogate pair in the serialized suffix.
    if (shared && /[\uD800-\uDBFF]/.test(word[shared - 1]!)) shared--;
    packed += shared + word.slice(shared);
    previous = word;
  }
  return packed;
}

export function unpackWords(packed: string): string[] {
  const words: string[] = [];
  let previous = "";
  for (let i = 0; i < packed.length;) {
    const shared = packed.charCodeAt(i++) - 48;
    const start = i;
    while (i < packed.length && (packed[i]! < "0" || packed[i]! > "9")) i++;
    previous = previous.slice(0, shared) + packed.slice(start, i);
    words.push(previous);
  }
  return words;
}
