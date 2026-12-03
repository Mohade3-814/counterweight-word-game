// The word list: one line of lowercase words (data/words.txt), loaded once from game/ itself.
// A word counts if it is in the list, or is a plain inflection of one (plural, past, -ing).

let words = [];
let wordSet = new Set();

/** Fetch and index the bundled word list (a local file: no network). */
export async function loadDictionary(url = 'data/words.txt') {
  const response = await fetch(url);
  const text = await response.text();
  words = text.trim().split(/\s+/).map((w) => w.toUpperCase());
  wordSet = new Set(words);
  return words.length;
}

/** Every base word, upper case. */
export function allWords() {
  return words;
}

function isBase(word) {
  return wordSet.has(word);
}

/** Is `word` (upper case) a real word: listed, or a regular plural / -ed / -ing form of one? */
export function isWord(word) {
  if (word.length < 3) return false;
  if (isBase(word)) return true;
  const stems = [];
  if (word.endsWith('IES')) stems.push(word.slice(0, -3) + 'Y');
  if (word.endsWith('ES')) stems.push(word.slice(0, -2));
  if (word.endsWith('S') && !word.endsWith('SS')) stems.push(word.slice(0, -1));
  if (word.endsWith('ED')) stems.push(word.slice(0, -2), word.slice(0, -1));
  if (word.endsWith('ING')) stems.push(word.slice(0, -3), word.slice(0, -3) + 'E');
  for (const stem of [...stems]) {
    // stopped -> stop, running -> run
    if (stem.length > 2 && stem[stem.length - 1] === stem[stem.length - 2]) stems.push(stem.slice(0, -1));
  }
  return stems.some((stem) => stem.length >= 3 && isBase(stem));
}
