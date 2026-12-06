// STARFALL SALVAGE — game state, rules and the main loop.
// One clear job: thrust, fuel, scanning, docking, the clock, and winning or losing.

import { WORLD, SHIP, FUEL, HULL, MISSION } from './config.js';
import { buildWorld, nearestSite, siteSummary } from './world.js';
import { drawFrame, updateHud } from './render.js';
import { attachInput } from './input.js';
import { beep, collectSound, hazardSound, endSound } from './sound.js';

export function createGame(els) {
  const world = buildWorld();
  const game = {
    els,
    world,
    phase: 'howto', // 'howto' | 'playing' | 'won' | 'lost'
    paused: false,
    ship: { x: SHIP.startX, y: SHIP.startY, vx: 0, vy: 0, angle: 0, thrusting: false },
    fuel: FUEL.start,
    hull: HULL.start,
    resources: 0,
    timeLeft: MISSION.timeLimit,
    elapsed: 0,
    log: [],
    muted: false,
    endReason: '',
    keys: {},
  };

  game.addLog = (text) => {
    const t = game.elapsed;
    const mm = String(Math.floor(t / 60)).padStart(2, '0');
    const ss = String(Math.floor(t % 60)).padStart(2, '0');
    game.log.unshift(`${mm}:${ss} — ${text}`);
    if (game.log.length > 6) game.log.pop();
    updateHud(game);
  };

  game.start = () => {
    if (game.phase !== 'howto') return;
    game.phase = 'playing';
    game.els.howto.classList.add('hidden');
    game.addLog('Mission started. Survey the sector, salvage 200 units.');
    beep(game, 660, 0.12, 'sine');
  };

  // Reset the run in place (no new game object, so the input handlers
  // attached once at startup keep working exactly once).
  game.restart = () => {
    const fresh = buildWorld();
    game.world = fresh;
    game.phase = 'howto';
    game.paused = false;
    game.ship = { x: SHIP.startX, y: SHIP.startY, vx: 0, vy: 0, angle: 0, thrusting: false };
    game.fuel = FUEL.start;
    game.hull = HULL.start;
    game.resources = 0;
    game.timeLeft = MISSION.timeLimit;
    game.elapsed = 0;
    game.log = [];
    game.endReason = '';
    game.keys = {};
    game.els.end.classList.add('hidden');
    game.els.howto.classList.remove('hidden');
    updateHud(game);
  };

  game.scanAt = (wx, wy) => {
    if (game.phase !== 'playing') return;
    const site = nearestSite(game.world.sites, wx, wy, MISSION.scanRange);
    if (!site) {
      game.addLog('Scan found nothing in range.');
      return;
    }
    if (game.fuel < FUEL.scanCost) {
      game.addLog('Not enough fuel to scan.');
      return;
    }
    game.fuel -= FUEL.scanCost;
    site.scanned = true;
    beep(game, 880, 0.1, 'sine');
    if (site.hazard > 0) {
      game.hull = Math.max(0, game.hull - site.hazard);
      hazardSound(game);
      game.addLog(`Scanned ${site.name}: ${site.find} — debris! Hull -${site.hazard}.`);
    } else {
      game.addLog(`Scanned ${site.name}: ${siteSummary(site)}.`);
    }
    updateHud(game);
  };

  game.dock = () => {
    if (game.phase !== 'playing') return;
    const site = nearestSite(game.world.sites, game.ship.x, game.ship.y, MISSION.dockRange);
    if (!site || site.visited) return;
    site.visited = true;
    collectSound(game);
    if (site.id === 'orion') {
      const gained = Math.min(FUEL.depotRefill, FUEL.max - game.fuel);
      game.fuel += gained;
      game.addLog(`Docked at DEPOT ORION: refuelled +${Math.round(gained)} fuel.`);
    } else {
      game.resources += site.yield;
      game.addLog(`Salvaged ${site.name}: +${site.yield} ${site.find.toLowerCase()} (total ${game.resources}/${MISSION.target}).`);
    }
    updateHud(game);
    checkEnd(game);
  };

  function checkEnd(game) {
    if (game.phase !== 'playing') return;
    if (game.resources >= MISSION.target) return endGame(game, 'won', 'Target reached — 200 units salvaged. The sector is mapped.');
    if (game.hull <= 0) return endGame(game, 'lost', 'Hull breached. The survey ship is lost.');
    if (game.timeLeft <= 0) return endGame(game, 'lost', 'Mission clock ran out with the target unmet.');
  }

  function endGame(game, phase, reason) {
    game.phase = phase;
    game.endReason = reason;
    endSound(game, phase === 'won');
    const title = phase === 'won' ? 'MISSION COMPLETE' : 'MISSION FAILED';
    game.els.endTitle.textContent = title;
    game.els.endReason.textContent = reason;
    game.els.endStats.textContent =
      `${game.resources}/${MISSION.target} units salvaged · ` +
      `${game.world.sites.filter((s) => s.visited).length} of ${game.world.sites.length} sites visited · ` +
      `${Math.round(game.fuel)} fuel left`;
    game.els.end.classList.remove('hidden');
    updateHud(game);
  }

  function step() {
    if (game.phase === 'playing' && !game.paused) {
      const ship = game.ship;
      const k = game.keys;
      let ax = 0;
      let ay = 0;
      if (k['arrowup'] || k['w']) ay -= 1;
      if (k['arrowdown'] || k['s']) ay += 1;
      if (k['arrowleft'] || k['a']) ax -= 1;
      if (k['arrowright'] || k['d']) ax += 1;
      const mag = Math.hypot(ax, ay);
      ship.thrusting = mag > 0 && game.fuel > 0;
      if (ship.thrusting) {
        ax /= mag;
        ay /= mag;
        ship.vx += ax * SHIP.thrustAccel;
        ship.vy += ay * SHIP.thrustAccel;
        game.fuel = Math.max(0, game.fuel - FUEL.thrustBurn);
      }
      ship.vx *= SHIP.drag;
      ship.vy *= SHIP.drag;
      const speed = Math.hypot(ship.vx, ship.vy);
      if (speed > SHIP.maxSpeed) {
        ship.vx = (ship.vx / speed) * SHIP.maxSpeed;
        ship.vy = (ship.vy / speed) * SHIP.maxSpeed;
      }
      ship.x += ship.vx;
      ship.y += ship.vy;
      ship.x = Math.max(SHIP.radius, Math.min(WORLD.width - SHIP.radius, ship.x));
      ship.y = Math.max(SHIP.radius, Math.min(WORLD.height - SHIP.radius, ship.y));
      if (speed > 0.4) ship.angle = Math.atan2(ship.vy, ship.vx);
      game.elapsed += 1 / 60;
      game.timeLeft = Math.max(0, MISSION.timeLimit - game.elapsed);
      if (game.fuel <= 0 && speed < 0.2) {
        endGame(game, 'lost', 'Out of fuel, adrift in the dark. The survey ends here.');
      } else {
        checkEnd(game);
      }
    }
    drawFrame(game);
    updateHud(game);
    requestAnimationFrame(step);
  }

  attachInput(game);
  updateHud(game);
  requestAnimationFrame(step);
  return game;
}
