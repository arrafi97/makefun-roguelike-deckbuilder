// The Spice Route map: 8 rows of island ports from the home harbour to the
// Monsoon King's strait. Rows branch; each node links to 1-2 nodes in the
// next row, so every run sails a different road. The last row is the boss,
// which ends the run one way or the other.
export const NODE_TYPES = {
  battle: { icon: '⚔', label: 'Battle' },
  elite:  { icon: '💀', label: 'Elite' },
  rest:   { icon: '🏝', label: 'Rest Island' },
  market: { icon: '🧺', label: 'Spice Market' },
  event:  { icon: '❓', label: 'Strange Waters' },
  boss:   { icon: '🌀', label: 'THE MONSOON KING' },
  start:  { icon: '⚓', label: 'Home Harbour' },
};

const ROW_PLAN = [
  ['battle', 'battle', 'battle'],
  ['battle', 'event', 'battle', 'market'],
  ['battle', 'rest', 'battle', 'event'],
  ['elite', 'battle', 'market', 'battle'],
  ['battle', 'event', 'rest', 'battle'],
  ['elite', 'battle', 'battle', 'rest'],
  ['rest', 'market', 'rest'],
  ['boss'],
];

export function generateMap(rng) {
  const rows = ROW_PLAN.map((types, r) =>
    types.map((type, i) => ({
      id: `${r}-${i}`, row: r, col: i, type,
      x: types.length === 1 ? 0.5 : 0.13 + (0.74 * i) / (types.length - 1) + (r % 2 ? 0.035 : -0.035),
      y: 0.905 - r * (0.80 / (ROW_PLAN.length - 1)),
      next: [], visited: false, current: false,
    })));
  for (let r = 0; r < rows.length - 1; r++) {
    for (const node of rows[r]) {
      const below = rows[r + 1];
      // Link to the nearest node(s) in the next row, sometimes two.
      const sorted = [...below].sort((a, b) => Math.abs(a.x - node.x) - Math.abs(b.x - node.x));
      node.next.push(sorted[0].id);
      if (sorted[1] && rng() < 0.55) node.next.push(sorted[1].id);
    }
    // Guarantee every next-row node is reachable from somewhere.
    for (const target of rows[r + 1]) {
      if (!rows[r].some((n) => n.next.includes(target.id))) {
        const nearest = [...rows[r]].sort((a, b) => Math.abs(a.x - target.x) - Math.abs(b.x - target.x))[0];
        nearest.next.push(target.id);
      }
    }
  }
  return rows;
}

export function nodeById(rows, id) {
  for (const row of rows) for (const n of row) if (n.id === id) return n;
  return null;
}
