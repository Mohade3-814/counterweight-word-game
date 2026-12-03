// Screenshot scenes behind ?shot=play|intro|level|over. Each plays the real game moves forward
// from a fresh deal: answers come from the round's own familiar balancing words, so every frame
// is a state a player can actually reach.

import { isWord } from './dictionary.js';
import { advance, missRound, newGame, startRound, typeLetter, weigh } from './game.js';
import { EVERYDAY } from './everyday.js';
import { breaksRule } from './rules.js';
import { wordWeight } from './weights.js';

function typeWord(state, word) {
  state.typed = '';
  for (const letter of word) typeLetter(state, letter);
}

/** Balance the current round with one of its familiar answers, `secondsUsed` into the sand. */
function solve(state, secondsUsed, pick = 0) {
  const round = state.rounds[state.roundIndex];
  state.timeLeft -= secondsUsed;
  typeWord(state, round.familiar[pick % round.familiar.length]);
  weigh(state);
}

/** An everyday word that obeys the rule and is about `off` away from the target weight (never level). */
function nearMiss(round, avoid, off = 1) {
  const options = [...EVERYDAY].filter((w) => w !== avoid && isWord(w) && breaksRule(round.rule, round.left, w) === null && wordWeight(w) !== round.weight);
  const distance = (w) => Math.abs(Math.abs(wordWeight(w) - round.weight) - off);
  options.sort((a, b) => distance(a) - distance(b));
  return options[0];
}

/** A word that breaks the round's rule, for the try log. */
function ruleBreaker(round) {
  return [...EVERYDAY].find((w) => isWord(w) && breaksRule(round.rule, round.left, w) !== null && wordWeight(w) !== round.weight);
}

/** Mid-round: a few tries logged and an uneven word on the right pan. */
function playScene(state) {
  startRound(state);
  solve(state, 21);
  advance(state);
  const round = state.rounds[state.roundIndex];
  state.timeLeft = 75;
  typeWord(state, ruleBreaker(round));
  weigh(state);
  typeWord(state, 'WEIGHTY');
  weigh(state);
  const close = nearMiss(round, null);
  typeWord(state, close);
  weigh(state);
  state.timeLeft = 43;
  typeWord(state, nearMiss(round, close, 9));
  return state;
}

function levelScene(state) {
  startRound(state);
  solve(state, 18);
  advance(state);
  solve(state, 30, 1);
  advance(state);
  const round = state.rounds[state.roundIndex];
  typeWord(state, nearMiss(round, null));
  weigh(state);
  solve(state, 27, 1);
  return state;
}

function overScene(state) {
  startRound(state);
  const used = [24, 31, 40, 19, 52, 0, 35, 44];
  for (let i = 0; i < used.length; i += 1) {
    if (i === 5) {
      state.timeLeft = 0;
      missRound(state, 'The sand ran out.');
    } else {
      if (i === 6) state.hintShown = true;
      solve(state, used[i], i);
    }
    advance(state);
  }
  return state;
}

/** The game state for screenshot scene `name`. */
export function buildShot(name, seed) {
  const state = newGame(seed);
  if (name === 'play') return playScene(state);
  if (name === 'level') return levelScene(state);
  if (name === 'over') return overScene(state);
  return state;
}
