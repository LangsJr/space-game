// STARFALL SALVAGE — deterministic screenshot states.
// One clear job: given ?shot=start|play|end, freeze the game in a state that
// shows the screen a screenshot needs, with the fixed seed's map every time.

import { drawFrame, updateHud } from './render.js';

function byId(world, id) {
  return world.sites.find((s) => s.id === id);
}

export function applyShot(game, shot) {
  const els = game.els;
  game.paused = true; // freeze the simulation; the loop keeps drawing this frame

  if (shot === 'start') {
    // How-to overlay over the untouched map: the ship at its berth, full tanks.
    game.phase = 'howto';
    return;
  }

  if (shot === 'play') {
    // Mid-flight: the ship closing on THALEA, two sites salvaged, one hazard
    // already paid for, fuel a real decision at 72.
    game.phase = 'playing';
    els.howto.classList.add('hidden');
    game.ship.x = 950;
    game.ship.y = 300;
    game.ship.vx = 2.1;
    game.ship.vy = 1.0;
    game.ship.angle = Math.atan2(1.0, 2.1);
    game.ship.thrusting = true;
    game.fuel = 72;
    game.hull = 90;
    game.resources = 85;
    game.elapsed = 133;
    game.timeLeft = 167;
    byId(game.world, 'vesk3').scanned = true;
    byId(game.world, 'vesk3').visited = true;
    byId(game.world, 'hollow').scanned = true;
    byId(game.world, 'hollow').visited = true;
    byId(game.world, 'thalea').scanned = true;
    game.log = [
      '02:13 — Salvaged THE HOLLOW: +45 derelict station (total 85/200).',
      '01:28 — Scanned THE HOLLOW: Derelict station — debris! Hull -10.',
      '00:41 — Salvaged VESK-3: +40 crystalline ore (total 40/200).',
      '00:12 — Scanned VESK-3: Crystalline ore — about 40 units.',
    ];
    drawFrame(game);
    updateHud(game);
    return;
  }

  if (shot === 'end') {
    // Mission complete: 200 units, six sites visited, the log telling the run.
    game.phase = 'won';
    els.howto.classList.add('hidden');
    game.ship.x = 1980;
    game.ship.y = 950;
    game.ship.vx = 0;
    game.ship.vy = 0;
    game.fuel = 34;
    game.hull = 90;
    game.resources = 200;
    game.elapsed = 262;
    game.timeLeft = 38;
    for (const id of ['vesk3', 'thalea', 'korv', 'hollow', 'aster', 'nereid']) {
      byId(game.world, id).scanned = true;
      byId(game.world, id).visited = true;
    }
    game.log = [
      '04:22 — Salvaged NEREID-9: +50 rare gas (total 200/200).',
      '03:41 — Docked at DEPOT ORION: refuelled +60 fuel.',
      '02:58 — Salvaged KORV PRIME: +30 iron deposits (total 150/200).',
      '02:13 — Salvaged THE HOLLOW: +45 derelict station (total 85/200).',
      '00:41 — Salvaged VESK-3: +40 crystalline ore (total 40/200).',
    ];
    els.endTitle.textContent = 'MISSION COMPLETE';
    els.endReason.textContent = 'Target reached — 200 units salvaged. The sector is mapped.';
    els.endStats.textContent = '200/200 units salvaged · 6 of 9 sites visited · 34 fuel left';
    els.end.classList.remove('hidden');
    drawFrame(game);
    updateHud(game);
  }
}
