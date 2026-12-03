// The round rules: each weighing adds one twist the balancing word must also obey.
// Every rule has a short title, a line the player reads, and a check that explains a miss.

const VOWELS = new Set(['A', 'E', 'I', 'O', 'U']);

function sharedLetters(a, b) {
  const set = new Set(a);
  return [...new Set(b)].filter((ch) => set.has(ch));
}

/** Rule makers, in the order the eight rounds use them. Each takes the left word and a parameter. */
export const RULE_MAKERS = [
  () => ({
    id: 'open',
    title: 'Open Weigh-In',
    text: 'Any word that weighs the same.',
    check: () => null,
  }),
  (left) => ({
    id: 'strangers',
    title: 'Strangers',
    text: `Share no letter with ${left}.`,
    check: (word) => {
      const shared = sharedLetters(left, word);
      return shared.length ? `shares ${shared.join(', ')} with ${left}` : null;
    },
  }),
  (left, n) => ({
    id: 'length',
    title: 'Exact Count',
    text: `Use exactly ${n} letters.`,
    param: n,
    check: (word) => (word.length === n ? null : `has ${word.length} letters, not ${n}`),
  }),
  (left, letter) => ({
    id: 'anvil',
    title: 'Anvil Letter',
    text: `Must contain the heavy ${letter}.`,
    param: letter,
    check: (word) => (word.includes(letter) ? null : `has no ${letter}`),
  }),
  (left) => ({
    id: 'echo',
    title: 'Echo',
    text: `Start with ${left}'s last letter, ${left[left.length - 1]}.`,
    check: (word) => (word[0] === left[left.length - 1] ? null : `starts with ${word[0]}, not ${left[left.length - 1]}`),
  }),
  () => ({
    id: 'feather',
    title: 'Featherweight',
    text: 'Only light letters: A to M.',
    check: (word) => {
      const heavy = [...new Set(word)].filter((ch) => ch > 'M');
      return heavy.length ? `uses heavy ${heavy.join(', ')}` : null;
    },
  }),
  (left) => ({
    id: 'twin',
    title: 'Twin Pans',
    text: `Same length as ${left}: ${left.length} letters.`,
    check: (word) => (word.length === left.length ? null : `has ${word.length} letters, not ${left.length}`),
  }),
  () => ({
    id: 'onevowel',
    title: 'Lone Vowel',
    text: 'Exactly one vowel (A E I O U), used once.',
    check: (word) => {
      const count = [...word].filter((ch) => VOWELS.has(ch)).length;
      return count === 1 ? null : `has ${count} vowels`;
    },
  }),
];

export const ROUND_COUNT = RULE_MAKERS.length;

/** The full check for a guess: null when it obeys, otherwise why not. The left word itself never counts. */
export function breaksRule(rule, left, word) {
  if (word === left || word.startsWith(left)) return `is just ${left} again`;
  return rule.check(word);
}
