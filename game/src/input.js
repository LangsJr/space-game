// STARFALL SALVAGE — input. One clear job: turn keys, clicks and buttons
// into game calls, and nothing else.

export function attachInput(game) {
  const els = game.els;

  window.addEventListener('keydown', (ev) => {
    const key = ev.key.toLowerCase();
    if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(key)) {
      ev.preventDefault();
    }
    game.keys[key] = true;
    if (key === 'e') game.dock();
    if (key === 'm') toggleMute(game);
    if (key === 'enter' && game.phase === 'howto') game.start();
    if (key === 'r' && (game.phase === 'won' || game.phase === 'lost')) game.restart();
  });
  window.addEventListener('keyup', (ev) => {
    game.keys[ev.key.toLowerCase()] = false;
  });
  window.addEventListener('blur', () => {
    game.keys = {};
  });

  // Click the map to scan the nearest site inside scan range.
  els.view.addEventListener('click', (ev) => {
    if (game.phase !== 'playing') return;
    const rect = els.view.getBoundingClientRect();
    const scaleX = els.view.width / rect.width;
    const scaleY = els.view.height / rect.height;
    const vx = (ev.clientX - rect.left) * scaleX;
    const vy = (ev.clientY - rect.top) * scaleY;
    const cam = game.camera || { x: 0, y: 0 };
    game.scanAt(vx + cam.x, vy + cam.y);
  });

  els.startBtn.addEventListener('click', () => game.start());
  els.againBtn.addEventListener('click', () => game.restart());
  els.dockBtn.addEventListener('click', () => game.dock());
  els.muteBtn.addEventListener('click', () => toggleMute(game));
}

function toggleMute(game) {
  game.muted = !game.muted;
  game.els.muteBtn.textContent = game.muted ? '🔇 MUTED' : '🔊 SOUND';
}
