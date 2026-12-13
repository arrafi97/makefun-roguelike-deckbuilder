// Card catalogue for Rempah Terakhir. Every card is plain data; combat.js
// interprets the effect fields. `up` is the upgraded (+) version's overrides.
export const CARD_TYPES = { attack: 'Attack', skill: 'Skill', power: 'Power' };

export const CARDS = {
  cutlass:   { name: 'Cutlass Slash', cost: 1, type: 'attack', icon: '⚔', art: 'blade', rarity: 'starter',
               text: 'Deal 6 damage.', dmg: 6, up: { dmg: 9, text: 'Deal 9 damage.' } },
  broadside: { name: 'Broadside!', cost: 2, type: 'attack', icon: '💥', art: 'cannon', rarity: 'common',
               text: 'Deal 11 damage.', dmg: 11, up: { dmg: 15, text: 'Deal 15 damage.' } },
  hull:      { name: 'Patch the Hull', cost: 1, type: 'skill', icon: '🛡', art: 'hull', rarity: 'starter',
               text: 'Gain 5 Block.', block: 5, up: { block: 8, text: 'Gain 8 Block.' } },
  sailcloth: { name: 'Sailcloth Guard', cost: 1, type: 'skill', icon: '⛵', art: 'sail', rarity: 'common',
               text: 'Gain 7 Block. Draw 1 card.', block: 7, draw: 1,
               up: { block: 10, text: 'Gain 10 Block. Draw 1 card.' } },
  pepper:    { name: 'Pepper Bomb', cost: 1, type: 'attack', icon: '🌶', art: 'pepper', rarity: 'common',
               text: 'Deal 4 damage. Apply 3 Burn.', dmg: 4, burn: 3,
               up: { burn: 5, text: 'Deal 4 damage. Apply 5 Burn.' } },
  clovefire: { name: 'Clove Fire', cost: 1, type: 'attack', icon: '🔥', art: 'fire', rarity: 'common',
               text: 'Deal 3 damage to ALL enemies. Apply 2 Burn to all.', dmg: 3, burn: 2, all: true,
               up: { dmg: 5, text: 'Deal 5 damage to ALL enemies. Apply 2 Burn to all.' } },
  nutmeg:    { name: 'Nutmeg Surge', cost: 0, type: 'skill', icon: '🌰', art: 'spice', rarity: 'uncommon',
               text: 'Gain 1 Wind. Exhaust.', energy: 1, exhaust: true,
               up: { energy: 2, text: 'Gain 2 Wind. Exhaust.' } },
  tailwind:  { name: 'Tailwind', cost: 0, type: 'skill', icon: '🌬', art: 'wind', rarity: 'common',
               text: 'Draw 2 cards. Exhaust.', draw: 2, exhaust: true,
               up: { draw: 3, text: 'Draw 3 cards. Exhaust.' } },
  doubletap: { name: 'Twin Harpoons', cost: 1, type: 'attack', icon: '🎯', art: 'harpoon', rarity: 'common',
               text: 'Deal 4 damage twice.', dmg: 4, hits: 2,
               up: { dmg: 6, text: 'Deal 6 damage twice.' } },
  anchor:    { name: 'Drop Anchor', cost: 2, type: 'attack', icon: '⚓', art: 'anchor', rarity: 'uncommon',
               text: 'Deal 14 damage. Enemy loses 2 Strength.', dmg: 14, weaken: 2,
               up: { dmg: 18, text: 'Deal 18 damage. Enemy loses 2 Strength.' } },
  rum:       { name: 'Captain’s Rum', cost: 1, type: 'skill', icon: '🍶', art: 'rum', rarity: 'uncommon',
               text: 'Heal 6 HP. Exhaust.', heal: 6, exhaust: true,
               up: { heal: 10, text: 'Heal 10 HP. Exhaust.' } },
  lookout:   { name: 'Crow’s Nest', cost: 1, type: 'power', icon: '🔭', art: 'lookout', rarity: 'uncommon',
               text: 'Power: draw 1 extra card each turn.', power: 'draw', up: { cost: 0 } },
  drums:     { name: 'War Drums', cost: 1, type: 'power', icon: '🥁', art: 'drums', rarity: 'uncommon',
               text: 'Power: gain 1 Strength.', power: 'strength', strength: 1,
               up: { strength: 2, text: 'Power: gain 2 Strength.' } },
  galley:    { name: 'Spice Galley', cost: 2, type: 'power', icon: '🍲', art: 'galley', rarity: 'rare',
               text: 'Power: at turn start, apply 2 Burn to ALL enemies.', power: 'burnaura',
               up: { cost: 1 } },
  monsoon:   { name: 'Call the Monsoon', cost: 3, type: 'attack', icon: '🌀', art: 'storm', rarity: 'rare',
               text: 'Deal 9 damage to ALL enemies twice.', dmg: 9, hits: 2, all: true,
               up: { dmg: 12, text: 'Deal 12 damage to ALL enemies twice.' } },
  boarding:  { name: 'Boarding Party', cost: 2, type: 'attack', icon: '🏴‍☠', art: 'boarding', rarity: 'uncommon',
               text: 'Deal 8 damage. If it kills, gain 20 gold.', dmg: 8, goldOnKill: 20,
               up: { dmg: 12, text: 'Deal 12 damage. If it kills, gain 20 gold.' } },
  chart:     { name: 'Old Sea Chart', cost: 1, type: 'skill', icon: '🗺', art: 'chart', rarity: 'common',
               text: 'Draw 2 cards. Discard 1 random card.', draw: 2, discardRandom: 1,
               up: { draw: 3, text: 'Draw 3 cards. Discard 1 random card.' } },
  ironwood:  { name: 'Ironwood Planks', cost: 2, type: 'skill', icon: '🪵', art: 'planks', rarity: 'common',
               text: 'Gain 13 Block.', block: 13, up: { block: 17, text: 'Gain 17 Block.' } },
  flare:     { name: 'Signal Flare', cost: 0, type: 'attack', icon: '✨', art: 'flare', rarity: 'common',
               text: 'Deal 3 damage. Draw 1 card.', dmg: 3, draw: 1,
               up: { dmg: 5, text: 'Deal 5 damage. Draw 1 card.' } },
  krakenink: { name: 'Kraken Ink', cost: 1, type: 'skill', icon: '🦑', art: 'ink', rarity: 'uncommon',
               text: 'Apply 2 Weak. Gain 6 Block.', weak: 2, block: 6,
               up: { weak: 3, block: 8, text: 'Apply 3 Weak. Gain 8 Block.' } },
  cinnamon:  { name: 'Cinnamon Blade', cost: 1, type: 'attack', icon: '🗡', art: 'blade2', rarity: 'uncommon',
               text: 'Deal 5 damage. +3 per Burn on the enemy.', dmg: 5, burnBonus: 3,
               up: { dmg: 7, burnBonus: 4, text: 'Deal 7 damage. +4 per Burn on the enemy.' } },
  fullsail:  { name: 'Full Sail!', cost: 1, type: 'skill', icon: '🚩', art: 'flag', rarity: 'rare',
               text: 'Gain 2 Wind next turn. Draw 1 card.', energyNext: 2, draw: 1,
               up: { energyNext: 3, text: 'Gain 3 Wind next turn. Draw 1 card.' } },
  reefmine:  { name: 'Reef Mine', cost: 1, type: 'skill', icon: '💣', art: 'mine', rarity: 'uncommon',
               text: 'Gain 4 Block. Next turn deal 10 damage to ALL.', block: 4, delayedAll: 10,
               up: { delayedAll: 14, text: 'Gain 4 Block. Next turn deal 14 damage to ALL.' } },
  curse:     { name: 'Waterlogged', cost: 1, type: 'skill', icon: '💧', art: 'curse', rarity: 'curse',
               text: 'Unplayable. Soggy cargo.', unplayable: true, up: {} },
};

export const STARTER_DECK = [
  'cutlass', 'cutlass', 'cutlass', 'cutlass', 'broadside',
  'hull', 'hull', 'hull', 'hull', 'pepper',
];

export const REWARD_POOL = Object.keys(CARDS).filter(
  (id) => !['starter', 'curse'].includes(CARDS[id].rarity));

export const RELICS = {
  compass:  { name: 'Brass Compass', icon: '🧭', text: 'Start each battle with 6 Block.' },
  lantern:  { name: 'Storm Lantern', icon: '🏮', text: 'First attack each battle deals +4 damage.' },
  coinpurse:{ name: 'Coin Purse', icon: '👛', text: 'Gain 15% more gold.' },
  sailpatch:{ name: 'Lucky Sailpatch', icon: '🧵', text: 'Heal 4 HP after each battle.' },
  peppermill:{ name: 'Pepper Mill', icon: '⚙', text: 'Enemies start with 2 Burn.' },
  figurehead:{ name: 'Teak Figurehead', icon: '🗿', text: '+8 max HP.' },
};

export function cardDef(instance) {
  const base = CARDS[instance.id];
  return instance.up ? { ...base, ...base.up } : base;
}
export function makeCard(id, up = false) { return { id, up, uid: Math.random().toString(36).slice(2, 9) }; }
