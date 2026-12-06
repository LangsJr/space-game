// STARFALL SALVAGE — tuning constants and the fixed site roster.
// One clear job: every number and name the rest of the game reads.

export const WORLD = { width: 2200, height: 1400, seed: 7 };

export const SHIP = {
  startX: 180,
  startY: 700,
  thrustAccel: 0.35, // px per frame^2 while a thrust key is held
  maxSpeed: 5.2, // px per frame
  drag: 0.99, // velocity kept each frame: visible drift, not a full stop
  radius: 14,
};

export const FUEL = {
  start: 100,
  max: 100,
  thrustBurn: 0.03, // per frame while thrusting
  scanCost: 2, // per scan
  depotRefill: 60, // fuel gained by docking at DEPOT ORION
};

export const HULL = { start: 100, max: 100, derelictDamage: 10 };

export const MISSION = {
  target: 200, // resources needed to complete the mission
  timeLimit: 300, // seconds on the mission clock
  scanRange: 300, // px: a site can be scanned from this far
  dockRange: 80, // px: a site can be docked from this close
};

// The nine sites of the fixed map. kind: 'planet' | 'field' | 'station' | 'anomaly'.
// yield: resources gained on dock (0 for the fuel depot). hazard: hull lost on scan.
export const SITES = [
  { id: 'vesk3', name: 'VESK-3', kind: 'planet', x: 560, y: 320, radius: 46, color: '#2dd4bf', find: 'Crystalline ore', yield: 40, hazard: 0 },
  { id: 'thalea', name: 'THALEA', kind: 'planet', x: 1080, y: 210, radius: 40, color: '#7dd3fc', find: 'Ice water', yield: 35, hazard: 0 },
  { id: 'korv', name: 'KORV PRIME', kind: 'planet', x: 1560, y: 420, radius: 52, color: '#fb923c', find: 'Iron deposits', yield: 30, hazard: 0 },
  { id: 'nereid', name: 'NEREID-9', kind: 'planet', x: 1980, y: 950, radius: 44, color: '#c084fc', find: 'Rare gas', yield: 50, hazard: 0 },
  { id: 'aster', name: 'ASTER BELT', kind: 'field', x: 820, y: 1020, radius: 58, color: '#a8a29e', find: 'Nickel asteroids', yield: 25, hazard: 0 },
  { id: 'ilya', name: 'COMET ILYA', kind: 'field', x: 1730, y: 1180, radius: 34, color: '#e0f2fe', find: 'Comet ice', yield: 20, hazard: 0 },
  { id: 'orion', name: 'DEPOT ORION', kind: 'station', x: 1290, y: 760, radius: 40, color: '#facc15', find: 'Fuel depot', yield: 0, hazard: 0 },
  { id: 'hollow', name: 'THE HOLLOW', kind: 'station', x: 420, y: 1150, radius: 44, color: '#f87171', find: 'Derelict station', yield: 45, hazard: 10 },
  { id: 'whisper', name: 'THE WHISPER', kind: 'anomaly', x: 1980, y: 220, radius: 38, color: '#e879f9', find: 'Strange signal', yield: 30, hazard: 0 },
];

export const COLORS = {
  starfield: '#050914',
  hudPanel: 'rgba(8, 18, 38, 0.82)',
  hudBorder: 'rgba(125, 211, 252, 0.35)',
  text: '#e2e8f0',
  textDim: '#94a3b8',
  accent: '#7dd3fc',
  fuel: '#4ade80',
  hull: '#f87171',
  gold: '#facc15',
};
