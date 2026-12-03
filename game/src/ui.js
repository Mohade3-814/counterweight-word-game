// Renders the whole screen from the game state: header, rule card, scale, the letters on the right
// pan, the weighted alphabet, the side panel (how to play + this round's tries) and the overlays.

import { currentRound, hintText, PHASE_INTRO, PHASE_MISSED, PHASE_OVER, PHASE_PLAY, PHASE_SOLVED, rankFor, ROUND_SECONDS, START_CHANCES } from './game.js';
import { ROUND_COUNT } from './rules.js';
import { scaleSvg } from './scale.js';
import { ALPHABET, balanceVerdict, letterWeight, wordWeight } from './weights.js';

const esc = (text) => String(text).replace(/[&<>"]/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[ch]);

function tile(letter, extra = '') {
  return `<span class="tile ${extra}"><b>${letter}</b><i>${letterWeight(letter)}</i></span>`;
}

function headerHtml(state) {
  const round = Math.min(state.roundIndex + 1, ROUND_COUNT);
  const weights = Array.from({ length: START_CHANCES }, (_, i) => `<span class="chance ${i < state.chances ? '' : 'spent'}"></span>`).join('');
  const sand = Math.max(0, state.timeLeft / ROUND_SECONDS);
  const low = state.timeLeft <= 15 ? 'low' : '';
  return `<header class="top">
    <div class="logo">COUNTER<span>WEIGHT</span></div>
    <div class="stat"><small>Weighing</small><strong>${round} / ${ROUND_COUNT}</strong></div>
    <div class="stat"><small>Score</small><strong>${state.score}</strong></div>
    <div class="stat"><small>Chances</small><div class="chances">${weights}</div></div>
    <div class="sand ${low}"><small>Sand ${Math.ceil(state.timeLeft)}s</small><div class="sand-bar"><div style="width:${(sand * 100).toFixed(1)}%"></div></div></div>
  </header>`;
}

function ruleCardHtml(round) {
  return `<div class="rule-card">
    <span class="rule-tag">Rule ${round.index + 1}</span>
    <strong>${esc(round.rule.title)}</strong>
    <span class="rule-text">${esc(round.rule.text)}</span>
    <span class="rule-count">${round.answerCount} words balance it</span>
  </div>`;
}

function readoutHtml(state, round) {
  const right = wordWeight(state.typed);
  if (state.typed.length === 0) return `<div class="readout empty">Left pan: <b>${round.left}</b> weighs <b>${round.weight}</b>. Load the right pan to match.</div>`;
  const verdict = balanceVerdict(round.weight, right);
  const sum = [...state.typed].map(letterWeight).join(' + ');
  return `<div class="readout ${verdict.kind}">${sum} = <b>${right}</b> <span class="verdict">${verdict.text}</span></div>`;
}

function typedHtml(state) {
  const tiles = [...state.typed].map((ch) => tile(ch, 'typed')).join('');
  const caret = state.phase === PHASE_PLAY ? '<span class="caret"></span>' : '';
  return `<div class="typed">${tiles}${caret}</div>`;
}

function alphabetHtml() {
  return `<div class="alphabet">${[...ALPHABET].map((ch) => `<button class="key" data-letter="${ch}"><b>${ch}</b><i>${letterWeight(ch)}</i></button>`).join('')}</div>`;
}

function buttonsHtml(state) {
  const hint = state.hintShown ? `<span class="hint-text">${esc(hintText(currentRound(state)))}</span>` : '<button data-action="hint">Hint <kbd>?</kbd><small>halves points</small></button>';
  return `<div class="buttons">
    <button class="primary" data-action="weigh">Weigh <kbd>Enter</kbd></button>
    <button data-action="erase">Erase <kbd>⌫</kbd></button>
    ${hint}
    <button data-action="skip">Skip <kbd>Esc</kbd><small>costs a chance</small></button>
  </div>`;
}

const ATTEMPT_ICON = { uneven: '⚖', rule: '✕', unknown: '?', short: '…', balanced: '✓' };

function sideHtml(state) {
  const tries = state.attempts.slice(0, 6).map((a) => `<li class="try ${a.kind}"><span class="icon">${ATTEMPT_ICON[a.kind]}</span><span>${esc(a.text)}</span></li>`).join('');
  return `<aside class="side">
    <section class="howto">
      <h3>How to play</h3>
      <p class="twist"><b>The twist:</b> every letter has a weight, A=1 … Z=26. A word weighs the sum of its letters.</p>
      <ol>
        <li>Type a real word for the right pan so it weighs <b>exactly</b> what the left pan holds.</li>
        <li>Obey the round's <b>rule</b>: it changes every weighing.</li>
        <li>Balance before the sand runs out. A skip or empty timer costs one of 3 chances.</li>
        <li>Score: 100 + 10 per letter + 2 per second left.</li>
      </ol>
      <p class="keys"><kbd>A–Z</kbd> or click letters · <kbd>Enter</kbd> weigh · <kbd>⌫</kbd> erase · <kbd>?</kbd> hint · <kbd>Esc</kbd> skip</p>
    </section>
    <section class="log">
      <h3>This weighing</h3>
      <ul>${tries || '<li class="try none">No words weighed yet.</li>'}</ul>
    </section>
  </aside>`;
}

function bannerHtml(state, round) {
  if (state.phase === PHASE_SOLVED) {
    const word = state.results[state.results.length - 1].word;
    return `<div class="banner solved"><div class="banner-big">LEVEL!</div>
      <div class="banner-eq"><b>${round.left}</b> ${round.weight} &nbsp;⚖&nbsp; <b>${esc(word)}</b> ${wordWeight(word)}</div>
      <div class="gain">+${state.lastGain} points</div>
      <div class="next"><kbd>Enter</kbd> next weighing</div></div>`;
  }
  if (state.phase === PHASE_MISSED) {
    return `<div class="banner missed"><div class="banner-big">TIPPED OVER</div>
      <div>${esc(state.message.text)}</div>
      <div class="gain">${state.chances} ${state.chances === 1 ? 'chance' : 'chances'} left</div>
      <div class="next"><kbd>Enter</kbd> ${state.chances > 0 ? 'next weighing' : 'see results'}</div></div>`;
  }
  return '';
}

function introHtml() {
  const example = ['S', 'T', 'O', 'N', 'E'].map((c) => tile(c)).join('');
  const answer = ['M', 'O', 'U', 'S', 'E'].map((c) => tile(c)).join('');
  return `<div class="overlay intro">
    <div class="card">
      <div class="logo big">COUNTER<span>WEIGHT</span></div>
      <p class="tagline">A word game where letters have weight.</p>
      <div class="example">
        <div>${example}<span class="eq-sum">= 73</span></div>
        <div class="balance-mark">⚖ balances ⚖</div>
        <div>${answer}<span class="eq-sum">= 73</span></div>
      </div>
      <div class="rules-grid">
        <div><h4>The twist</h4><p>Every letter weighs its place in the alphabet: <b>A=1</b>, <b>B=2</b> … <b>Z=26</b>. Spelling is arithmetic.</p></div>
        <div><h4>Your goal</h4><p>Each of <b>8 weighings</b> puts a word on the left pan. Type a real word that weighs <b>exactly</b> the same.</p></div>
        <div><h4>A new rule each time</h4><p>Share no letters. Use exactly 5 letters. Include a Z. Only letters A–M. Every round bends your vocabulary a new way.</p></div>
        <div><h4>Sand &amp; chances</h4><p>75 seconds of sand per weighing. Skipping or running dry costs one of <b>3 chances</b>. Wrong words cost nothing: the scale tells you how far off you are.</p></div>
      </div>
      <p class="keys"><kbd>A–Z</kbd> type or click letters · <kbd>Enter</kbd> weigh · <kbd>⌫</kbd> erase · <kbd>?</kbd> hint · <kbd>Esc</kbd> skip</p>
      <button class="primary start" data-action="start">Start weighing <kbd>Enter</kbd></button>
    </div>
  </div>`;
}

function overHtml(state) {
  const rows = state.results.map((r) => `<tr class="${r.word ? 'ok' : 'miss'}">
      <td>${r.round + 1}</td><td>${esc(r.rule)}</td><td><b>${r.left}</b> ${r.weight}</td>
      <td>${r.word ? `<b>${esc(r.word)}</b>${r.hinted ? ' <small>(hint)</small>' : ''}` : `<s>missed</s> <small>${esc(r.answer)}</small>`}</td>
      <td class="pts">${r.gain ? '+' + r.gain : '—'}</td></tr>`).join('');
  const balanced = state.results.filter((r) => r.word).length;
  return `<div class="overlay over">
    <div class="card">
      <div class="logo">COUNTER<span>WEIGHT</span></div>
      <div class="final-score">${state.score}</div>
      <div class="rank">${rankFor(state)}</div>
      <p class="summary">${balanced} of ${ROUND_COUNT} weighings balanced · ${state.chances} ${state.chances === 1 ? 'chance' : 'chances'} left</p>
      <table class="results"><thead><tr><th>#</th><th>Rule</th><th>Left pan</th><th>Your word</th><th>Points</th></tr></thead><tbody>${rows}</tbody></table>
      <button class="primary start" data-action="again">Play a new set <kbd>Enter</kbd></button>
    </div>
  </div>`;
}

/** Draw the whole game into `root`. */
export function render(root, state) {
  const round = currentRound(state);
  const rightWeight = wordWeight(state.typed);
  const stage = `<section class="stage">
      ${ruleCardHtml(round)}
      <div class="scale-wrap">${scaleSvg(round.left, round.weight, state.typed, rightWeight)}${bannerHtml(state, round)}</div>
      ${readoutHtml(state, round)}
      ${typedHtml(state)}
      ${alphabetHtml()}
      ${buttonsHtml(state)}
    </section>`;
  const overlay = state.phase === PHASE_INTRO ? introHtml() : state.phase === PHASE_OVER ? overHtml(state) : '';
  root.innerHTML = `${headerHtml(state)}<main class="table">${stage}${sideHtml(state)}</main>${overlay}`;
}
