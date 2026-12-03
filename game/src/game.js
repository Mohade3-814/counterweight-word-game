// The game state and its moves: type letters onto the right pan, weigh, use a hint, skip, and
// tick the sand timer. Pure state changes; drawing lives in ui.js.

import { isWord } from './dictionary.js';
import { breaksRule, ROUND_COUNT } from './rules.js';
import { dealRounds } from './rounds.js';
import { balanceVerdict, wordWeight } from './weights.js';

export const ROUND_SECONDS = 75;
export const START_CHANCES = 3;
export const MAX_WORD = 12;

export const PHASE_INTRO = 'intro';
export const PHASE_PLAY = 'play';
export const PHASE_SOLVED = 'solved';
export const PHASE_MISSED = 'missed';
export const PHASE_OVER = 'over';

/** A fresh game for `seed`, waiting on the how-to-play screen. */
export function newGame(seed) {
  return {
    seed,
    rounds: dealRounds(seed),
    roundIndex: 0,
    phase: PHASE_INTRO,
    typed: '',
    chances: START_CHANCES,
    score: 0,
    timeLeft: ROUND_SECONDS,
    hintShown: false,
    message: { kind: 'info', text: 'Type a word to load the right pan.' },
    attempts: [],
    results: [],
    lastGain: 0,
  };
}

export function currentRound(state) {
  return state.rounds[state.roundIndex];
}

/** Begin (or move on to) the next weighing. */
export function startRound(state) {
  state.phase = PHASE_PLAY;
  state.typed = '';
  state.timeLeft = ROUND_SECONDS;
  state.hintShown = false;
  state.attempts = [];
  state.message = { kind: 'info', text: 'Type a word to load the right pan.' };
}

export function typeLetter(state, letter) {
  if (state.phase !== PHASE_PLAY || state.typed.length >= MAX_WORD) return false;
  state.typed += letter.toUpperCase();
  return true;
}

export function eraseLetter(state) {
  if (state.phase !== PHASE_PLAY || state.typed.length === 0) return false;
  state.typed = state.typed.slice(0, -1);
  return true;
}

/** Points for balancing with `word`: a base, a bonus per letter and per second left; a hint halves it. */
export function pointsFor(word, timeLeft, hinted) {
  const raw = 100 + 10 * word.length + 2 * Math.ceil(timeLeft);
  return hinted ? Math.round(raw / 2) : raw;
}

/**
 * Put the right pan on the scale. Returns the outcome kind: 'short' (under 3 letters), 'unknown'
 * (not a word), 'rule' (breaks the round's rule), 'uneven' (a real word of the wrong weight) or
 * 'balanced'. Only a balance scores; the others just say what is wrong, with no penalty.
 */
export function weigh(state) {
  if (state.phase !== PHASE_PLAY) return null;
  const round = currentRound(state);
  const word = state.typed;
  const weight = wordWeight(word);
  const record = (kind, text) => {
    state.message = { kind, text };
    if (word.length >= 3) state.attempts.unshift({ word, weight, kind, text });
    return kind;
  };
  if (word.length < 3) return record('short', 'Words need at least 3 letters.');
  if (!isWord(word)) return record('unknown', `${word} isn't in the word list.`);
  const broken = breaksRule(round.rule, round.left, word);
  if (broken) return record('rule', `${word} ${broken}.`);
  const verdict = balanceVerdict(round.weight, weight);
  if (verdict.kind !== 'level') return record('uneven', `${word} weighs ${weight}: ${verdict.text}.`);
  const gain = pointsFor(word, state.timeLeft, state.hintShown);
  state.score += gain;
  state.lastGain = gain;
  state.results.push({ round: round.index, left: round.left, weight: round.weight, rule: round.rule.title, word, gain, hinted: state.hintShown });
  state.phase = PHASE_SOLVED;
  return record('balanced', `${word} = ${weight}. Level! +${gain}`);
}

export function showHint(state) {
  if (state.phase !== PHASE_PLAY || state.hintShown) return false;
  state.hintShown = true;
  return true;
}

/** The hint text: first letter and length of a familiar balancing word. */
export function hintText(round) {
  return `Try a ${round.hint.length}-letter word starting with ${round.hint[0]}.`;
}

/** Give up the round (skip key or the sand running out): it costs one chance. */
export function missRound(state, why) {
  if (state.phase !== PHASE_PLAY) return;
  const round = currentRound(state);
  state.chances -= 1;
  state.lastGain = 0;
  state.results.push({ round: round.index, left: round.left, weight: round.weight, rule: round.rule.title, word: null, answer: round.hint, gain: 0, why });
  state.message = { kind: 'missed', text: `${why} One balance was ${round.hint}.` };
  state.phase = PHASE_MISSED;
}

/** After a solved or missed round: the next one, or the end of the game. */
export function advance(state) {
  if (state.phase !== PHASE_SOLVED && state.phase !== PHASE_MISSED) return;
  const finished = state.roundIndex + 1 >= ROUND_COUNT || state.chances <= 0;
  if (finished) {
    state.phase = PHASE_OVER;
    return;
  }
  state.roundIndex += 1;
  startRound(state);
}

/** Run the sand timer down by `seconds`; the round is missed when it empties. */
export function tick(state, seconds) {
  if (state.phase !== PHASE_PLAY) return;
  state.timeLeft = Math.max(0, state.timeLeft - seconds);
  if (state.timeLeft === 0) missRound(state, 'The sand ran out.');
}

/** A title for the final score. */
export function rankFor(state) {
  const balanced = state.results.filter((r) => r.word).length;
  if (balanced === ROUND_COUNT && state.chances === START_CHANCES) return 'Master Assayer';
  if (balanced >= 7) return 'Royal Weigher';
  if (balanced >= 5) return 'Steady Hand';
  if (balanced >= 3) return 'Apprentice of the Scales';
  return 'Feather in the Wind';
}
