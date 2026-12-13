// Enemy roster of the Spice Route: reef pirates, storm beasts and the
// Monsoon King. Each enemy cycles a move pattern; the next move is its
// visible intent, so the player can always plan around it.
// Move kinds: attack (dmg, hits), block, buff (strength), debuff (weak/curse),
// summon, heal.
export const ENEMIES = {
  crab: {
    name: 'Reef Pirate Crab', hp: 34, art: 'crab', hue: 8,
    moves: [
      { kind: 'attack', dmg: 7, label: 'Snap Claws' },
      { kind: 'block', amount: 8, label: 'Shell Up' },
      { kind: 'attack', dmg: 10, label: 'Crush' },
    ],
  },
  eel: {
    name: 'Storm Eel', hp: 28, art: 'eel', hue: 210,
    moves: [
      { kind: 'attack', dmg: 4, hits: 2, label: 'Twin Sparks' },
      { kind: 'debuff', weak: 1, label: 'Static Haze' },
      { kind: 'attack', dmg: 9, label: 'Lightning Bite' },
    ],
  },
  smuggler: {
    name: 'Smuggler Skiff', hp: 40, art: 'skiff', hue: 150,
    moves: [
      { kind: 'attack', dmg: 8, label: 'Fire Muskets' },
      { kind: 'buff', strength: 2, label: 'Raise the Flag' },
      { kind: 'attack', dmg: 6, hits: 2, label: 'Volley' },
    ],
  },
  golem: {
    name: 'Coral Golem', hp: 62, art: 'golem', hue: 330,
    moves: [
      { kind: 'block', amount: 12, label: 'Grow Coral' },
      { kind: 'attack', dmg: 13, label: 'Reef Slam' },
      { kind: 'attack', dmg: 8, label: 'Shards' },
      { kind: 'buff', strength: 2, label: 'Deep Current' },
    ],
  },
  witch: {
    name: 'Tide Witch', hp: 44, art: 'witch', hue: 265,
    moves: [
      { kind: 'debuff', curse: 1, label: 'Waterlog Cargo' },
      { kind: 'attack', dmg: 9, label: 'Hex Wave' },
      { kind: 'heal', amount: 8, label: 'Drink the Tide' },
      { kind: 'attack', dmg: 5, hits: 2, label: 'Undertow' },
    ],
  },
  serpent: {
    name: 'Young Sea Serpent', hp: 55, art: 'serpent', hue: 175,
    moves: [
      { kind: 'attack', dmg: 11, label: 'Coil Strike' },
      { kind: 'attack', dmg: 5, hits: 3, label: 'Fang Flurry' },
      { kind: 'block', amount: 10, label: 'Slip Under' },
    ],
  },
  admiral: {
    name: 'Admiral of Ash', hp: 88, art: 'admiral', hue: 20, elite: true,
    moves: [
      { kind: 'attack', dmg: 12, label: 'Ember Broadside' },
      { kind: 'buff', strength: 3, label: 'Sound the Horn' },
      { kind: 'attack', dmg: 7, hits: 2, label: 'Twin Cannons' },
      { kind: 'block', amount: 14, label: 'Iron Hull' },
    ],
  },
  kraken: {
    name: 'The Reef Kraken', hp: 96, art: 'kraken', hue: 285, elite: true,
    moves: [
      { kind: 'attack', dmg: 6, hits: 3, label: 'Tentacle Lash' },
      { kind: 'debuff', weak: 2, label: 'Ink Cloud' },
      { kind: 'attack', dmg: 16, label: 'Hull Crush' },
      { kind: 'heal', amount: 10, label: 'Feed Below' },
    ],
  },
  monsoon: {
    name: 'THE MONSOON KING', hp: 150, art: 'king', hue: 200, boss: true,
    moves: [
      { kind: 'attack', dmg: 14, label: 'Typhoon Fist' },
      { kind: 'debuff', curse: 1, weak: 1, label: 'Drown the Cargo' },
      { kind: 'attack', dmg: 8, hits: 2, label: 'Twin Cyclones' },
      { kind: 'buff', strength: 3, label: 'Gather the Storm' },
      { kind: 'attack', dmg: 20, label: 'The Great Wave' },
    ],
  },
};

// Encounter tables by map row depth (0 = first ports, higher = deeper).
export const ENCOUNTERS = [
  [['crab'], ['eel'], ['smuggler']],
  [['crab', 'eel'], ['smuggler'], ['eel', 'eel'], ['witch']],
  [['golem'], ['serpent'], ['witch', 'crab'], ['smuggler', 'eel']],
  [['serpent', 'eel'], ['golem', 'crab'], ['witch', 'smuggler']],
];
export const ELITES = [['admiral'], ['kraken']];

export function spawnEnemy(id, depthScale = 0) {
  const def = ENEMIES[id];
  const hp = Math.round(def.hp * (1 + depthScale));
  return {
    uid: Math.random().toString(36).slice(2, 9),
    id, name: def.name, art: def.art, hue: def.hue, elite: !!def.elite, boss: !!def.boss,
    maxHp: hp, hp, block: 0, burn: 0, weak: 0, strength: 0,
    moves: def.moves, moveIndex: Math.floor(Math.random() * def.moves.length),
    intent: null,
  };
}

export function rollIntent(enemy) {
  enemy.intent = enemy.moves[enemy.moveIndex % enemy.moves.length];
  enemy.moveIndex += 1;
  return enemy.intent;
}

export function intentText(enemy) {
  const m = enemy.intent;
  if (!m) return '';
  const str = enemy.strength;
  switch (m.kind) {
    case 'attack': {
      let d = m.dmg + str;
      if (enemy.weak > 0) d = Math.floor(d * 0.75);
      return m.hits > 1 ? `⚔ ${d}×${m.hits}` : `⚔ ${d}`;
    }
    case 'block': return `🛡 ${m.amount}`;
    case 'buff': return `⬆ +${m.strength} Str`;
    case 'debuff': return m.curse ? '💧 Curse' : `⬇ Weak ${m.weak}`;
    case 'heal': return `✚ ${m.amount}`;
    default: return m.label;
  }
}
