// Dealing the eight weighings: a familiar word for the left pan and a rule, picked so that the
// dictionary holds plenty of balancing answers (never an impossible round).

import { allWords } from './dictionary.js';
import { EVERYDAY } from './everyday.js';
import { makeRandom } from './random.js';
import { breaksRule, RULE_MAKERS } from './rules.js';
import { wordWeight } from './weights.js';

/** Everyday words the left pan can hold; also the preferred source of hints. */
export const PAN_WORDS = `STONE APPLE RIVER CANDLE GARDEN PLANET TIGER WINTER BREAD CLOUD
HONEY LEMON MARBLE ORANGE PEPPER ROCKET SILVER TEMPLE VELVET WAGON ANCHOR BASKET CASTLE
DRAGON FOREST GUITAR HAMMER ISLAND JUNGLE KETTLE LADDER MIRROR NEEDLE OYSTER PARROT
QUARTZ RABBIT SADDLE TURTLE UMBRELLA VIOLIN WALNUT YELLOW ZEBRA BRIDGE CHERRY DESERT
ENGINE FEATHER GOBLIN HARBOR INSECT JACKET KNIGHT LANTERN MEADOW NAPKIN ORCHID PUZZLE
QUILT RIBBON SPIDER THUNDER VALLEY WHISTLE BANANA COPPER DONKEY FALCON GINGER HELMET
LIZARD MAGNET NUTMEG PILLOW SUMMER TOMATO TUNNEL WIZARD BUTTER CACTUS DOLPHIN FROST
GLOVE HORSE MANGO OCEAN PIANO SHELL TRAIN WHALE BLOOM CRANE FLAME GRAPE MAPLE PEARL
SNAIL TOWER STORM BEACH CHAIR CLOCK DRUM FIELD GHOST LIGHT MOUSE NIGHT PAPER QUEEN
SUGAR TABLE WATER BRAVE CRISP DREAM`.split(/\s+/);

const PAN_SET = new Set(PAN_WORDS);
const HEAVY_LETTERS = ['Z', 'X', 'J', 'K', 'V', 'W', 'Y', 'Q'];
const MIN_ANSWERS = 12;

let byWeight = null;

/** The dictionary grouped by weight, built once. */
function wordsOfWeight(weight) {
  if (byWeight === null) {
    byWeight = new Map();
    for (const w of allWords()) {
      const key = wordWeight(w);
      if (!byWeight.has(key)) byWeight.set(key, []);
      byWeight.get(key).push(w);
    }
  }
  return byWeight.get(weight) ?? [];
}

/** Every base word that balances `left` and obeys `rule`. */
export function answersFor(left, rule) {
  return wordsOfWeight(wordWeight(left)).filter((w) => breaksRule(rule, left, w) === null);
}

function parameterFor(index, random) {
  if (index === 2) return random.int(4, 6);
  if (index === 3) return random.pick(HEAVY_LETTERS.slice(0, 6));
  return undefined;
}

const MIN_FAMILIAR = 2;

/** The answers a person would know: on the everyday list or a pan word. */
function familiarAnswers(answers) {
  return answers.filter((w) => EVERYDAY.has(w) || PAN_SET.has(w));
}

/** Deal the eight rounds for `seed`. */
export function dealRounds(seed) {
  const random = makeRandom(seed);
  const used = new Set();
  return RULE_MAKERS.map((make, index) => {
    for (let attempt = 0; attempt < 400; attempt += 1) {
      const left = random.pick(PAN_WORDS);
      if (used.has(left)) continue;
      const rule = make(left, parameterFor(index, random));
      const answers = answersFor(left, rule);
      if (answers.length < MIN_ANSWERS) continue;
      const familiar = familiarAnswers(answers);
      if (familiar.length < MIN_FAMILIAR) continue;
      used.add(left);
      return { index, left, weight: wordWeight(left), rule, answerCount: answers.length, familiar, hint: random.pick(familiar) };
    }
    throw new Error(`no solvable deal for round ${index + 1}`);
  });
}
