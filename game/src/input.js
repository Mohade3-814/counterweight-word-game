// Turns keys and clicks into game commands: { type: 'letter', letter } or { type: <action> }.

/** The command a key press means, or null. */
export function commandForKey(event) {
  if (event.ctrlKey || event.metaKey || event.altKey) return null;
  const key = event.key;
  if (/^[a-zA-Z]$/.test(key)) return { type: 'letter', letter: key.toUpperCase() };
  if (key === 'Backspace') return { type: 'erase' };
  if (key === 'Enter') return { type: 'enter' };
  if (key === '?' || key === '/') return { type: 'hint' };
  if (key === 'Escape') return { type: 'skip' };
  return null;
}

/** The command a click on the game means (a letter key or a labelled button), or null. */
export function commandForClick(event) {
  const target = event.target.closest('[data-letter], [data-action]');
  if (target === null) return null;
  if (target.dataset.letter) return { type: 'letter', letter: target.dataset.letter };
  return { type: target.dataset.action };
}

/** Listen on `root` and the window, sending each command to `onCommand`. */
export function bindInput(root, onCommand) {
  window.addEventListener('keydown', (event) => {
    const command = commandForKey(event);
    if (command === null) return;
    event.preventDefault();
    onCommand(command);
  });
  root.addEventListener('click', (event) => {
    const command = commandForClick(event);
    if (command !== null) onCommand(command);
  });
}
