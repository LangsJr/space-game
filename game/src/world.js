// STARFALL SALVAGE — the star map: seeded stars, sites and their state.
// One clear job: build the fixed world and answer "what is near the ship".

import { WORLD, SITES } from './config.js';

// mulberry32: a tiny deterministic RNG so the shipped map is the same every run.
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function random() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Build the world: a starfield scattered over the whole map plus the site roster
// with per-site state (scanned? visited?). Same seed, same map, every time.
export function buildWorld() {
  const rand = mulberry32(WORLD.seed);
  const stars = [];
  for (let i = 0; i < 420; i++) {
    stars.push({
      x: rand() * WORLD.width,
      y: rand() * WORLD.height,
      r: 0.6 + rand() * 1.6,
      twinkle: rand() * Math.PI * 2,
    });
  }
  const sites = SITES.map((s) => ({ ...s, scanned: false, visited: false }));
  return { stars, sites };
}

// The nearest site to (x, y) within maxDist, or null.
export function nearestSite(sites, x, y, maxDist) {
  let best = null;
  let bestD = maxDist;
  for (const site of sites) {
    const d = Math.hypot(site.x - x, site.y - y) - site.radius;
    if (d < bestD) {
      bestD = d;
      best = site;
    }
  }
  return best;
}

// A site's label for the log and the info card.
export function siteSummary(site) {
  if (site.kind === 'station' && site.id === 'orion') {
    return `${site.find} — refuels +${60} fuel`;
  }
  if (site.yield > 0) return `${site.find} — about ${site.yield} units`;
  return site.find;
}
