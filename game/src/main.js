// Boots Counterweight: loads the word list, deals a game, wires input and sound, and runs the sand
// timer. `?seed=N` replays a deal; `?shot=...` shows a screenshot scene (see shots.js).

import { loadDictionary } from './dictionary.js';
import { advance, eraseLetter, missRound, newGame, PHASE_INTRO, PHASE_MISSED, PHASE_OVER, PHASE_PLAY, PHASE_SOLVED, showHint, startRound, tick, typeLetter, weigh } from './game.js';
import { bindInput } from './input.js';
import { buildShot } from './shots.js';
import { playBalance, playLetter, playLose, playMiss } from './sound.js';
import { render } from './ui.js';
import { letterWeight } from './weights.js';

const root = document.getElementById('app');
const params = new URLSearchParams(location.search);

function freshSeed() {
  return Number(params.get('seed')) || Math.floor(Math.random() * 1e9);
}

let state = null;

function draw() {
  render(root, state);
}

/** Apply one command from the keyboard or mouse. */
function onCommand(command) {
  const phase = state.phase;
  if (command.type === 'letter') {
    if (typeLetter(state, command.letter)) playLetter(letterWeight(command.letter));
  } else if (command.type === 'erase') {
    eraseLetter(state);
  } else if (command.type === 'hint') {
    showHint(state);
  } else if (command.type === 'skip') {
    if (phase === PHASE_PLAY) {
      missRound(state, 'You skipped.');
      playLose();
    }
  } else if (command.type === 'start' || (command.type === 'enter' && phase === PHASE_INTRO)) {
    if (phase === PHASE_INTRO) startRound(state);
  } else if (command.type === 'again' || (command.type === 'enter' && phase === PHASE_OVER)) {
    state = newGame(freshSeed() + 1);
    startRound(state);
  } else if (command.type === 'weigh' || command.type === 'enter') {
    if (phase === PHASE_PLAY) {
      const outcome = weigh(state);
      if (outcome === 'balanced') playBalance();
      else if (outcome !== null) playMiss();
    } else if (phase === PHASE_SOLVED || phase === PHASE_MISSED) {
      advance(state);
    }
  }
  draw();
}

/** The sand timer: one tick a quarter second, redrawing only while a round runs. */
function runClock() {
  let last = performance.now();
  setInterval(() => {
    const now = performance.now();
    const seconds = (now - last) / 1000;
    last = now;
    if (state.phase !== PHASE_PLAY) return;
    tick(state, seconds);
    if (state.phase === PHASE_MISSED) playLose();
    draw();
  }, 250);
}

async function boot() {
  root.innerHTML = '<div class="loading">Polishing the brass…</div>';
  await loadDictionary();
  const shot = params.get('shot');
  if (shot) {
    state = buildShot(shot, Number(params.get('seed')) || 7);
    draw();
    document.body.dataset.ready = '1';
    return;
  }
  state = newGame(freshSeed());
  draw();
  bindInput(root, onCommand);
  runClock();
}

boot();
