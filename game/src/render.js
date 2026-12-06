// STARFALL SALVAGE — everything the player sees: the canvas view, the minimap,
// and the DOM HUD (fuel, hull, resources, timer, discovery log, dock button).
// One clear job: draw state, never change it.

import { WORLD, SHIP, FUEL, HULL, MISSION, COLORS } from './config.js';
import { nearestSite } from './world.js';

const VIEW_W = 1280;
const VIEW_H = 720;

// The camera follows the ship and never shows outside the world.
function cameraFor(game) {
  const x = Math.max(0, Math.min(WORLD.width - VIEW_W, game.ship.x - VIEW_W / 2));
  const y = Math.max(0, Math.min(WORLD.height - VIEW_H, game.ship.y - VIEW_H / 2));
  return { x, y };
}

export function drawFrame(game) {
  const ctx = game.els.view.getContext('2d');
  const cam = cameraFor(game);
  game.camera = cam;
  ctx.fillStyle = COLORS.starfield;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);

  // Stars, twinkling slowly with mission time.
  for (const star of game.world.stars) {
    const sx = star.x - cam.x;
    const sy = star.y - cam.y;
    if (sx < -4 || sx > VIEW_W + 4 || sy < -4 || sy > VIEW_H + 4) continue;
    const tw = 0.55 + 0.45 * Math.sin(game.elapsed * 2 + star.twinkle);
    ctx.globalAlpha = tw;
    ctx.fillStyle = '#e2e8f0';
    ctx.beginPath();
    ctx.arc(sx, sy, star.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // Sites: a glowing body, a ring while it still holds something, a name tag.
  for (const site of game.world.sites) {
    const sx = site.x - cam.x;
    const sy = site.y - cam.y;
    if (sx < -120 || sx > VIEW_W + 120 || sy < -120 || sy > VIEW_H + 120) continue;
    const dim = site.visited ? 0.35 : 1;
    ctx.globalAlpha = dim;
    const glow = ctx.createRadialGradient(sx, sy, site.radius * 0.2, sx, sy, site.radius * 1.9);
    glow.addColorStop(0, site.color);
    glow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.globalAlpha = 0.28 * dim;
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(sx, sy, site.radius * 1.9, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = dim;
    ctx.fillStyle = site.color;
    ctx.beginPath();
    ctx.arc(sx, sy, site.radius, 0, Math.PI * 2);
    ctx.fill();
    // Crater speckles so planets read as places, not flat discs.
    ctx.fillStyle = 'rgba(0,0,0,0.25)';
    ctx.beginPath();
    ctx.arc(sx - site.radius * 0.35, sy - site.radius * 0.2, site.radius * 0.22, 0, Math.PI * 2);
    ctx.arc(sx + site.radius * 0.3, sy + site.radius * 0.3, site.radius * 0.16, 0, Math.PI * 2);
    ctx.fill();
    if (!site.visited) {
      ctx.strokeStyle = site.color;
      ctx.lineWidth = 1.5;
      ctx.setLineDash([6, 6]);
      ctx.beginPath();
      ctx.arc(sx, sy, site.radius + 10, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
    }
    ctx.font = 'bold 13px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#f8fafc';
    ctx.fillText(site.name, sx, sy - site.radius - 16);
    if (site.scanned && !site.visited) {
      ctx.font = '12px system-ui, sans-serif';
      ctx.fillStyle = COLORS.accent;
      ctx.fillText(site.find, sx, sy + site.radius + 20);
    }
    if (site.visited) {
      ctx.font = 'bold 12px system-ui, sans-serif';
      ctx.fillStyle = COLORS.gold;
      ctx.fillText('✓ SALVAGED', sx, sy + site.radius + 20);
    }
    ctx.globalAlpha = 1;
  }

  // Scan range ring around the ship while playing.
  if (game.phase === 'playing') {
    const sx = game.ship.x - cam.x;
    const sy = game.ship.y - cam.y;
    ctx.strokeStyle = 'rgba(125, 211, 252, 0.18)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(sx, sy, MISSION.scanRange, 0, Math.PI * 2);
    ctx.stroke();
  }

  drawShip(ctx, game, cam);
  drawMinimap(game);
}

function drawShip(ctx, game, cam) {
  const ship = game.ship;
  const sx = ship.x - cam.x;
  const sy = ship.y - cam.y;
  ctx.save();
  ctx.translate(sx, sy);
  ctx.rotate(ship.angle);
  // Engine flame while thrusting.
  if (ship.thrusting) {
    ctx.fillStyle = '#fb923c';
    ctx.beginPath();
    ctx.moveTo(-SHIP.radius, 6);
    ctx.lineTo(-SHIP.radius - 16 - Math.random() * 8, 0);
    ctx.lineTo(-SHIP.radius, -6);
    ctx.closePath();
    ctx.fill();
  }
  // The ship: a white dart with a cyan cockpit, readable at a glance.
  ctx.fillStyle = '#f8fafc';
  ctx.beginPath();
  ctx.moveTo(SHIP.radius + 6, 0);
  ctx.lineTo(-SHIP.radius, 9);
  ctx.lineTo(-SHIP.radius + 5, 0);
  ctx.lineTo(-SHIP.radius, -9);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = COLORS.accent;
  ctx.beginPath();
  ctx.arc(4, 0, 3.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawMinimap(game) {
  const mini = game.els.mini.getContext('2d');
  const mw = game.els.mini.width;
  const mh = game.els.mini.height;
  const kx = mw / WORLD.width;
  const ky = mh / WORLD.height;
  mini.fillStyle = 'rgba(5, 9, 20, 0.9)';
  mini.fillRect(0, 0, mw, mh);
  for (const site of game.world.sites) {
    mini.globalAlpha = site.visited ? 0.35 : 1;
    mini.fillStyle = site.color;
    mini.beginPath();
    mini.arc(site.x * kx, site.y * ky, site.visited ? 3 : 4.5, 0, Math.PI * 2);
    mini.fill();
  }
  mini.globalAlpha = 1;
  // Viewport rectangle + the ship.
  const cam = game.camera || { x: 0, y: 0 };
  mini.strokeStyle = 'rgba(226, 232, 240, 0.5)';
  mini.lineWidth = 1;
  mini.strokeRect(cam.x * kx, cam.y * ky, VIEW_W * kx, VIEW_H * ky);
  mini.fillStyle = '#ffffff';
  mini.beginPath();
  mini.arc(game.ship.x * kx, game.ship.y * ky, 4, 0, Math.PI * 2);
  mini.fill();
}

// The DOM HUD: bars, figures, the discovery log, and the dock button.
export function updateHud(game) {
  const els = game.els;
  els.fuelFill.style.width = `${(game.fuel / FUEL.max) * 100}%`;
  els.fuelText.textContent = `${Math.round(game.fuel)} / ${FUEL.max}`;
  els.fuelFill.style.background = game.fuel < 25 ? COLORS.hull : COLORS.fuel;
  els.hullFill.style.width = `${(game.hull / HULL.max) * 100}%`;
  els.hullText.textContent = `${Math.round(game.hull)} / ${HULL.max}`;
  els.resText.textContent = `${game.resources} / ${MISSION.target}`;
  const t = Math.max(0, Math.ceil(game.timeLeft));
  els.timeText.textContent = `${String(Math.floor(t / 60)).padStart(2, '0')}:${String(t % 60).padStart(2, '0')}`;
  els.logList.innerHTML = game.log.length
    ? game.log.map((line) => `<li>${line}</li>`).join('')
    : '<li class="dim">No discoveries yet — fly to a site and click it to scan.</li>';

  // Dock button: only when a fresh site is close enough to dock.
  const near = game.phase === 'playing'
    ? nearestSite(game.world.sites, game.ship.x, game.ship.y, MISSION.dockRange)
    : null;
  const dockable = near && !near.visited;
  els.dockBtn.classList.toggle('hidden', !dockable);
  if (dockable) els.dockBtn.textContent = `⬇ DOCK — ${near.name} (E)`;
}
