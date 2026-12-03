// Letter weights: the heart of Counterweight. Every letter weighs its place in the alphabet,
// so A is a feather (1) and Z is an anvil (26). A word weighs the sum of its letters.

export const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

/** The weight of one letter, A=1 ... Z=26; anything else weighs 0. */
export function letterWeight(letter) {
  const index = ALPHABET.indexOf(letter.toUpperCase());
  return index < 0 ? 0 : index + 1;
}

/** The total weight of a word. */
export function wordWeight(word) {
  let total = 0;
  for (const letter of word) total += letterWeight(letter);
  return total;
}

/** Plain-language verdict comparing the right pan with the left. */
export function balanceVerdict(left, right) {
  const diff = right - left;
  if (diff === 0) return { kind: 'level', text: 'Perfectly level!' };
  if (diff < 0) return { kind: 'light', text: `${-diff} too light` };
  return { kind: 'heavy', text: `${diff} too heavy` };
}
