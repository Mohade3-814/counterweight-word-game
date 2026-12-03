// Draws the brass balance as SVG: the beam tips toward the heavier pan, each pan carries its word
// and weight, and a needle over the dial points at the difference.

const WIDTH = 760;
const HEIGHT = 320;
const PIVOT = { x: WIDTH / 2, y: 64 };
const ARM = 255;
const CHAIN = 122;
const MAX_TILT = 15;

/** Beam tilt in degrees: positive when the right pan is heavier (its end dips). */
export function tiltFor(leftWeight, rightWeight) {
  const diff = rightWeight - leftWeight;
  return Math.max(-MAX_TILT, Math.min(MAX_TILT, diff * 0.6));
}

function escapeText(text) {
  return String(text).replace(/[&<>"]/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[ch]);
}

/** One hanging pan at (x, y), holding a word and its weight. */
function panSvg(x, y, word, weight, side, level) {
  const glow = level ? 'pan-level' : '';
  const label = word ? escapeText(word) : '?';
  const size = label.length > 8 ? 26 : 32;
  return `
    <line x1="${x}" y1="${y - CHAIN}" x2="${x - 70}" y2="${y}" class="chain"/>
    <line x1="${x}" y1="${y - CHAIN}" x2="${x + 70}" y2="${y}" class="chain"/>
    <circle cx="${x}" cy="${y - CHAIN}" r="6" class="hook"/>
    <path d="M ${x - 95} ${y} Q ${x} ${y + 62} ${x + 95} ${y} Z" class="pan ${glow}"/>
    <text x="${x}" y="${y - 14}" class="pan-word pan-${side}" font-size="${size}">${label}</text>
    <g transform="translate(${x}, ${y + 30})">
      <rect x="-34" y="-17" width="68" height="34" rx="17" class="badge badge-${side}"/>
      <text x="0" y="8" class="badge-text">${weight}</text>
    </g>`;
}

/** The whole scale for this moment of the round. */
export function scaleSvg(leftWord, leftWeight, rightWord, rightWeight) {
  const angle = tiltFor(leftWeight, rightWeight);
  const rad = (angle * Math.PI) / 180;
  const lx = PIVOT.x - ARM * Math.cos(rad);
  const ly = PIVOT.y - ARM * Math.sin(rad);
  const rx = PIVOT.x + ARM * Math.cos(rad);
  const ry = PIVOT.y + ARM * Math.sin(rad);
  const level = leftWeight === rightWeight && rightWeight > 0;
  return `<svg viewBox="0 0 ${WIDTH} ${HEIGHT}" class="scale-svg" role="img" aria-label="balance scale">
    <rect x="${PIVOT.x - 10}" y="${PIVOT.y}" width="20" height="${HEIGHT - PIVOT.y - 40}" class="post"/>
    <path d="M ${PIVOT.x - 110} ${HEIGHT - 12} L ${PIVOT.x + 110} ${HEIGHT - 12} L ${PIVOT.x + 60} ${HEIGHT - 44} L ${PIVOT.x - 60} ${HEIGHT - 44} Z" class="base"/>
    <g transform="rotate(${angle.toFixed(2)} ${PIVOT.x} ${PIVOT.y})">
      <rect x="${PIVOT.x - ARM - 8}" y="${PIVOT.y - 7}" width="${2 * ARM + 16}" height="14" rx="7" class="beam"/>
      <path d="M ${PIVOT.x} ${PIVOT.y - 6} L ${PIVOT.x - 9} ${PIVOT.y + 48} L ${PIVOT.x + 9} ${PIVOT.y + 48} Z" class="needle ${level ? 'needle-level' : ''}"/>
    </g>
    <circle cx="${PIVOT.x}" cy="${PIVOT.y}" r="15" class="pivot"/>
    ${panSvg(lx, ly + CHAIN, leftWord, leftWeight, 'left', level)}
    ${panSvg(rx, ry + CHAIN, rightWord, rightWeight, 'right', level)}
  </svg>`;
}
