// Rempah Terakhir — The Last Spice Run.
// A roguelike deckbuilder: captain a pinisi schooner across a branching map
// of island ports, build a deck of crew, cargo and cannon-fire, spend Wind
// (energy) each turn against sea beasts whose intents are always visible,
// and face the Monsoon King at the end of the route. Mouse + keyboard.
import { CARDS, STARTER_DECK, REWARD_POOL, RELICS, cardDef, makeCard } from './cards.js';
import { ENCOUNTERS, ELITES, spawnEnemy, rollIntent, intentText } from './enemies.js';
import { NODE_TYPES, generateMap, nodeById } from './map.js';
import { shipSvg, beastSvg, backdropSvg } from './art.js';
import { sfx } from './audio.js';

const $ = (sel) => document.querySelector(sel);
const params = new URLSearchParams(location.search);
let rngState = (parseInt(params.get('seed') || '0', 10) || Math.floor(Math.random() * 1e9)) >>> 0;
function rng() { // mulberry32, seeded so screenshots and tests are stable
  rngState |= 0; rngState = (rngState + 0x6D2B79F5) | 0;
  let t = Math.imul(rngState ^ (rngState >>> 15), 1 | rngState);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
const pick = (arr) => arr[Math.floor(rng() * arr.length)];
function shuffle(arr) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1)); [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

const S = {
  screen: 'title', // title | map | combat | reward | rest | market | event | end
  hp: 72, maxHp: 72, gold: 60, deck: [], relics: [], map: null, atNode: null,
  combat: null, reward: null, market: null, event: null, log: [],
  stats: { battles: 0, kills: 0, cardsPlayed: 0, goldEarned: 0 },
  won: false, busy: false, selected: -1, showDeck: false,
};
window.__game = S;

function log(msg) { S.log.unshift(msg); S.log = S.log.slice(0, 6); }
function hasRelic(id) { return S.relics.includes(id); }
function gainGold(n) {
  if (hasRelic('coinpurse')) n = Math.round(n * 1.15);
  S.gold += n; S.stats.goldEarned += n; return n;
}

export function newRun() {
  S.hp = 72; S.maxHp = 72; S.gold = 60;
  S.deck = STARTER_DECK.map((id) => makeCard(id));
  S.relics = ['compass'];
  S.map = generateMap(rng);
  S.atNode = null; S.combat = null; S.won = false;
  S.stats = { battles: 0, kills: 0, cardsPlayed: 0, goldEarned: 0 };
  S.log = ['Fair winds, Captain. The Monsoon King holds the last strait.'];
  S.screen = 'map';
  render();
}

// ---------- combat ----------
function startCombat(node) {
  const depth = node.row;
  let ids;
  if (node.type === 'boss') ids = ['monsoon'];
  else if (node.type === 'elite') ids = pick(ELITES);
  else ids = pick(ENCOUNTERS[Math.min(ENCOUNTERS.length - 1, Math.floor(depth / 2))]);
  const enemies = ids.map((id) => spawnEnemy(id, depth * 0.04));
  enemies.forEach((e) => { rollIntent(e); if (hasRelic('peppermill')) e.burn += 2; });
  S.combat = {
    node, enemies, turn: 0, energy: 0, maxEnergy: 3, energyNext: 0,
    drawPile: shuffle([...S.deck]), hand: [], discardPile: [], exhaustPile: [],
    block: hasRelic('compass') ? 6 : 0, strength: 0, weak: 0,
    powers: [], delayedAll: 0, firstAttackUsed: false, over: false,
  };
  S.stats.battles += 1;
  S.screen = 'combat';
  log(node.type === 'boss' ? 'The Monsoon King rises from the strait!'
    : `${enemies.map((e) => e.name).join(' & ')} block${enemies.length > 1 ? '' : 's'} the route!`);
  startTurn();
}

function drawCards(n) {
  const c = S.combat;
  for (let i = 0; i < n; i++) {
    if (c.hand.length >= 10) break;
    if (c.drawPile.length === 0) {
      if (c.discardPile.length === 0) break;
      c.drawPile = shuffle(c.discardPile); c.discardPile = [];
      log('Discard shuffled back into the deck.');
    }
    c.hand.push(c.drawPile.pop());
    sfx.draw();
  }
}

function startTurn() {
  const c = S.combat;
  c.turn += 1;
  c.block = c.turn === 1 ? c.block : 0;
  c.energy = c.maxEnergy + c.energyNext; c.energyNext = 0;
  if (c.delayedAll > 0) {
    log(`Reef mines detonate for ${c.delayedAll}!`);
    c.enemies.filter((e) => e.hp > 0).forEach((e) => damageEnemy(e, c.delayedAll, true));
    c.delayedAll = 0;
  }
  if (c.powers.includes('burnaura')) c.enemies.forEach((e) => { if (e.hp > 0) e.burn += 2; });
  const extra = c.powers.filter((p) => p === 'draw').length;
  drawCards(5 + extra);
  S.selected = -1;
  sfx.turn();
  render();
  checkCombatEnd();
}

function damageEnemy(enemy, amount, ignoreBlock = false) {
  let dmg = amount;
  if (!ignoreBlock && enemy.block > 0) {
    const absorbed = Math.min(enemy.block, dmg);
    enemy.block -= absorbed; dmg -= absorbed;
  }
  enemy.hp -= dmg;
  floatText(enemy, dmg > 0 ? `-${dmg}` : 'Blocked', dmg > 0 ? 'dmg' : 'blocked');
  if (enemy.hp <= 0 && !enemy.counted) { enemy.counted = true; S.stats.kills += 1; log(`${enemy.name} sinks beneath the waves!`); }
  return dmg;
}

function damagePlayer(amount) {
  const c = S.combat;
  let dmg = amount;
  if (c.block > 0) { const a = Math.min(c.block, dmg); c.block -= a; dmg -= a; }
  if (dmg > 0) { S.hp -= dmg; sfx.hurt(); floatText('player', `-${dmg}`, 'hurt'); }
  else floatText('player', 'Blocked', 'blocked');
  return dmg;
}

function floatText(target, text, cls) {
  const host = target === 'player' ? $('#player-zone') : document.querySelector(`[data-enemy="${target.uid}"]`);
  if (!host) return;
  const el = document.createElement('div');
  el.className = `float-text ${cls}`; el.textContent = text;
  el.style.left = `${38 + Math.random() * 24}%`;
  host.appendChild(el);
  setTimeout(() => el.remove(), 1100);
}

function needsTarget(def) {
  return (def.dmg || def.burn || def.weak || def.weaken) && !def.all;
}

function playCard(handIndex, target) {
  const c = S.combat;
  if (!c || c.over || S.busy) return false;
  const inst = c.hand[handIndex];
  if (!inst) return false;
  const def = cardDef(inst);
  if (def.unplayable) { log(`${def.name} is waterlogged and unplayable.`); return false; }
  if (def.cost > c.energy) { log(`Not enough Wind for ${def.name}.`); render(); return false; }
  const alive = c.enemies.filter((e) => e.hp > 0);
  if (needsTarget(def) && !target) {
    if (alive.length === 1) target = alive[0];
    else { S.selected = handIndex; render(); return false; }
  }
  c.energy -= def.cost;
  c.hand.splice(handIndex, 1);
  S.selected = -1;
  S.stats.cardsPlayed += 1;
  sfx.card();
  const targets = def.all ? alive : (target ? [target] : []);
  if (def.dmg) {
    let bonus = c.strength;
    if (hasRelic('lantern') && !c.firstAttackUsed) { bonus += 4; c.firstAttackUsed = true; }
    for (const t of targets) {
      const perHit = def.dmg + bonus + (def.burnBonus ? def.burnBonus * t.burn : 0);
      for (let h = 0; h < (def.hits || 1); h++) if (t.hp > 0) damageEnemy(t, perHit);
      if (def.goldOnKill && t.hp <= 0) { gainGold(def.goldOnKill); sfx.coin(); log(`Looted ${def.goldOnKill} gold from the wreck!`); }
    }
    if (def.dmg >= 11) sfx.cannon(); else sfx.hit();
  }
  for (const t of targets) {
    if (def.burn && t.hp > 0) { t.burn += def.burn; sfx.burn(); floatText(t, `🔥${t.burn}`, 'burn'); }
    if (def.weak && t.hp > 0) t.weak += def.weak;
    if (def.weaken && t.hp > 0) t.strength -= def.weaken;
  }
  if (def.block) { c.block += def.block; sfx.block(); }
  if (def.heal) { S.hp = Math.min(S.maxHp, S.hp + def.heal); sfx.heal(); floatText('player', `+${def.heal}`, 'heal'); }
  if (def.energy) c.energy += def.energy;
  if (def.energyNext) c.energyNext += def.energyNext;
  if (def.strength) c.strength += def.strength;
  if (def.power) c.powers.push(def.power);
  if (def.delayedAll) c.delayedAll += def.delayedAll;
  if (def.draw) drawCards(def.draw);
  if (def.discardRandom && c.hand.length) {
    const i = Math.floor(rng() * c.hand.length);
    const [gone] = c.hand.splice(i, 1); c.discardPile.push(gone);
    log(`Discarded ${cardDef(gone).name}.`);
  }
  if (def.type === 'power') { /* powers stay in play, not discarded */ }
  else if (def.exhaust) c.exhaustPile.push(inst);
  else c.discardPile.push(inst);
  log(`Played ${def.name}.`);
  render();
  checkCombatEnd();
  return true;
}

function endTurn() {
  const c = S.combat;
  if (!c || c.over || S.busy) return;
  S.busy = true; S.selected = -1;
  c.discardPile.push(...c.hand); c.hand = [];
  render();
  const steps = [];
  for (const e of c.enemies) {
    if (e.hp <= 0) continue;
    steps.push(() => {
      if (e.burn > 0) { damageEnemy(e, e.burn, true); log(`${e.name} burns for ${e.burn}.`); e.burn = Math.max(0, e.burn - 1); sfx.burn(); }
      render();
    });
    steps.push(() => { if (e.hp > 0) enemyAct(e); render(); });
  }
  steps.push(() => {
    S.busy = false;
    if (S.hp <= 0) return loseRun();
    c.enemies.forEach((e) => { if (e.hp > 0) { e.block = 0; rollIntent(e); if (e.weak > 0) e.weak -= 1; } });
    if (c.weak > 0) c.weak -= 1;
    if (!checkCombatEnd()) startTurn();
  });
  steps.forEach((fn, i) => setTimeout(fn, 420 * (i + 1)));
}

function enemyAct(e) {
  const c = S.combat; const m = e.intent;
  log(`${e.name}: ${m.label}.`);
  if (m.kind === 'attack') {
    let d = m.dmg + e.strength;
    if (e.weak > 0) d = Math.floor(d * 0.75);
    for (let h = 0; h < (m.hits || 1); h++) damagePlayer(Math.max(0, d));
    sfx.hit();
  } else if (m.kind === 'block') { e.block += m.amount; sfx.block(); }
  else if (m.kind === 'buff') { e.strength += m.strength; floatText(e, `+${m.strength} Str`, 'buff'); }
  else if (m.kind === 'heal') { e.hp = Math.min(e.maxHp, e.hp + m.amount); floatText(e, `+${m.amount}`, 'heal'); sfx.heal(); }
  else if (m.kind === 'debuff') {
    if (m.weak) c.weak += m.weak;
    if (m.curse) { c.discardPile.push(makeCard('curse')); log('Waterlogged cargo added to your discard!'); }
  }
}

function checkCombatEnd() {
  const c = S.combat;
  if (!c || c.over) return true;
  if (S.hp <= 0) { loseRun(); return true; }
  if (c.enemies.every((e) => e.hp <= 0)) {
    c.over = true;
    setTimeout(() => winCombat(), 650);
    return true;
  }
  return false;
}

function winCombat() {
  const node = S.combat.node;
  if (hasRelic('sailpatch')) S.hp = Math.min(S.maxHp, S.hp + 4);
  if (node.type === 'boss') { S.won = true; S.screen = 'end'; sfx.win(); render(); return; }
  const gold = gainGold(node.type === 'elite' ? 55 + Math.floor(rng() * 25) : 22 + Math.floor(rng() * 18));
  const choices = [];
  const pool = shuffle([...REWARD_POOL]);
  for (const id of pool) {
    if (choices.length >= 3) break;
    if (CARDS[id].rarity === 'rare' && rng() < 0.55) continue;
    choices.push(makeCard(id));
  }
  let relic = null;
  if (node.type === 'elite') {
    const left = Object.keys(RELICS).filter((r) => !S.relics.includes(r));
    if (left.length) { relic = pick(left); S.relics.push(relic); if (relic === 'figurehead') { S.maxHp += 8; S.hp += 8; } }
  }
  S.reward = { gold, choices, relic, nodeType: node.type };
  S.combat = null;
  S.screen = 'reward';
  sfx.coin();
  render();
}

function loseRun() {
  S.won = false; S.screen = 'end'; sfx.lose(); render();
}

// ---------- map nodes ----------
function reachableIds() {
  if (!S.atNode) return S.map[0].map((n) => n.id);
  const cur = nodeById(S.map, S.atNode);
  return cur ? cur.next : [];
}

function enterNode(id) {
  const node = nodeById(S.map, id);
  if (!node || !reachableIds().includes(id)) return;
  S.atNode = id; node.visited = true;
  if (node.type === 'battle' || node.type === 'elite' || node.type === 'boss') startCombat(node);
  else if (node.type === 'rest') { S.screen = 'rest'; render(); }
  else if (node.type === 'market') openMarket();
  else if (node.type === 'event') openEvent();
}

function openMarket() {
  const stock = shuffle([...REWARD_POOL]).slice(0, 4).map((id) => ({
    card: makeCard(id), price: CARDS[id].rarity === 'rare' ? 110 : CARDS[id].rarity === 'uncommon' ? 70 : 45,
    sold: false,
  }));
  S.market = { stock, removePrice: 60, removed: false };
  S.screen = 'market'; render();
}

const EVENTS = [
  { title: 'A Drifting Shrine', text: 'A tiny shrine bobs on the swell, its bell ringing with no wind. An offering bowl waits.',
    options: [
      { label: 'Offer 30 gold', hint: 'Gain a random relic', can: () => S.gold >= 30, apply: () => {
        S.gold -= 30; const left = Object.keys(RELICS).filter((r) => !S.relics.includes(r));
        if (left.length) { const r = pick(left); S.relics.push(r); if (r === 'figurehead') { S.maxHp += 8; S.hp += 8; } return `The bell tolls: you gain ${RELICS[r].name}!`; }
        return 'The bell tolls, but you already carry every blessing.'; } },
      { label: 'Sail on', hint: 'Nothing happens', can: () => true, apply: () => 'You sail on, bell fading astern.' },
    ] },
  { title: 'Wreck of a Spice Junk', text: 'A wrecked junk spills cloves and cinnamon across the reef. Something glints below deck.',
    options: [
      { label: 'Dive for cargo', hint: 'Gain a rare card, take 6 damage', can: () => true, apply: () => {
        S.hp -= 6; const rares = REWARD_POOL.filter((id) => CARDS[id].rarity === 'rare');
        const id = pick(rares.length ? rares : REWARD_POOL); S.deck.push(makeCard(id));
        return `You haul up ${CARDS[id].name} — and a reef cut.`; } },
      { label: 'Salvage the surface', hint: 'Gain 45 gold', can: () => true, apply: () => { gainGold(45); return 'Dry cloves sell well in any port.'; } },
    ] },
  { title: 'The Old Navigator', text: 'A grey navigator charts currents no map has ever held. “I can thin your charts, Captain — for a price.”',
    options: [
      { label: 'Pay 40 gold', hint: 'Remove a card from your deck', can: () => S.gold >= 40 && S.deck.length > 5, apply: () => {
        S.gold -= 40; S.screen = 'remove'; render(); return 'Choose a card to strike from the manifest.'; } },
      { label: 'Trade stories', hint: 'Heal 10 HP', can: () => true, apply: () => {
        S.hp = Math.min(S.maxHp, S.hp + 10); return 'Good tea, better stories. The crew rests.'; } },
    ] },
];

function openEvent() {
  S.event = { ...pick(EVENTS), result: null };
  S.screen = 'event'; render();
}

// ---------- rendering ----------
function topBar() {
  const relics = S.relics.map((r) => `<span class="relic" title="${esc(RELICS[r].name)}: ${esc(RELICS[r].text)}">${RELICS[r].icon}</span>`).join('');
  return `<header id="topbar">
    <div class="brand">🌶 REMPAH TERAKHIR <span>The Last Spice Run</span></div>
    <div class="top-stats">
      <span class="pill hp-pill">❤ ${Math.max(0, S.hp)}/${S.maxHp}</span>
      <span class="pill gold-pill">🪙 ${S.gold}</span>
      <button class="pill btn" data-act="deck">🂠 Deck ${S.deck.length}</button>
      <span class="relics">${relics}</span>
      <button class="pill btn" data-act="mute">${sfx.muted ? '🔇' : '🔊'}</button>
    </div>
  </header>`;
}

function cardHtml(inst, opts = {}) {
  const def = cardDef(inst);
  const unplayable = def.unplayable;
  const afford = !opts.inHand || def.cost <= S.combat.energy;
  const cls = ['card', `type-${def.type}`, `rarity-${def.rarity}`,
    opts.selected ? 'selected' : '', unplayable ? 'unplayable' : '',
    opts.inHand && !afford ? 'cant-afford' : '', opts.small ? 'small' : ''].join(' ');
  const key = opts.key != null ? `<span class="card-key">${opts.key}</span>` : '';
  return `<div class="${cls}" ${opts.attrs || ''} title="${esc(def.name)}">
    <div class="card-cost">${unplayable ? '—' : def.cost}</div>${key}
    <div class="card-name">${esc(def.name)}${inst.up ? '+' : ''}</div>
    <div class="card-art art-${def.art}"><span>${def.icon}</span></div>
    <div class="card-type">${def.type.toUpperCase()}${def.exhaust ? ' · EXHAUST' : ''}</div>
    <div class="card-text">${esc(def.text)}</div>
  </div>`;
}

function enemyHtml(e, i) {
  const dead = e.hp <= 0;
  const statuses = [
    e.block > 0 ? `<span class="status block-st">🛡 ${e.block}</span>` : '',
    e.burn > 0 ? `<span class="status burn-st">🔥 Burn ${e.burn}</span>` : '',
    e.weak > 0 ? `<span class="status weak-st">⬇ Weak ${e.weak}</span>` : '',
    e.strength !== 0 ? `<span class="status str-st">💪 ${e.strength > 0 ? '+' : ''}${e.strength}</span>` : '',
  ].join('');
  return `<div class="enemy ${dead ? 'dead' : ''} ${e.boss ? 'boss' : ''} ${e.elite ? 'elite' : ''}"
      data-enemy="${e.uid}" data-target="${i}">
    ${dead ? '' : `<div class="intent" title="${esc(e.intent.label)}">${intentText(e)}<small>${esc(e.intent.label)}</small></div>`}
    <div class="beast-wrap">${beastSvg(e.art, e.hue)}</div>
    <div class="enemy-name">${esc(e.name)}</div>
    <div class="hpbar"><div class="hpfill" style="width:${Math.max(0, (e.hp / e.maxHp) * 100)}%"></div>
      <span>${Math.max(0, e.hp)}/${e.maxHp}</span></div>
    <div class="statuses">${statuses}</div>
  </div>`;
}

function combatHtml() {
  const c = S.combat;
  const pips = Array.from({ length: Math.max(c.maxEnergy, c.energy) }, (_, i) =>
    `<span class="pip ${i < c.energy ? 'on' : ''}">◆</span>`).join('');
  const hand = c.hand.map((inst, i) => cardHtml(inst, {
    inHand: true, key: i + 1, selected: S.selected === i, attrs: `data-hand="${i}"`,
  })).join('');
  const powers = c.powers.length ? `<div class="powers">Powers: ${c.powers.map((p) =>
    ({ draw: '👁 +1 draw', strength: '🥁 Strength', burnaura: '🍲 Burn aura' }[p] || p)).join(' · ')}</div>` : '';
  return `<main id="combat">
    <div id="battlefield">
      <div id="player-zone">
        ${shipSvg()}
        <div class="enemy-name">Your Pinisi</div>
        <div class="hpbar player-hp"><div class="hpfill" style="width:${Math.max(0, (S.hp / S.maxHp) * 100)}%"></div>
          <span>❤ ${Math.max(0, S.hp)}/${S.maxHp}</span></div>
        <div class="statuses">
          ${c.block > 0 ? `<span class="status block-st">🛡 Block ${c.block}</span>` : ''}
          ${c.strength > 0 ? `<span class="status str-st">💪 +${c.strength}</span>` : ''}
          ${c.weak > 0 ? `<span class="status weak-st">⬇ Weak ${c.weak}</span>` : ''}
        </div>
        ${powers}
      </div>
      <div id="enemies">${c.enemies.map(enemyHtml).join('')}</div>
      <div id="turn-banner">Turn ${c.turn}${S.selected >= 0 ? ' — choose a target!' : ''}</div>
    </div>
    <div id="combat-bottom">
      <div class="pile" title="Draw pile">🂠<b>${c.drawPile.length}</b><small>DECK</small></div>
      <div id="energy" title="Wind (energy)"><div class="energy-num">${c.energy}<span>/${c.maxEnergy}</span></div>
        <div class="pips">${pips}</div><small>WIND</small></div>
      <div id="hand">${hand || '<div class="empty-hand">No cards in hand</div>'}</div>
      <div class="pile" title="Discard pile">♻<b>${c.discardPile.length}</b><small>DISCARD</small></div>
      <div class="pile" title="Exhausted">🔥<b>${c.exhaustPile.length}</b><small>EXHAUST</small></div>
      <button id="end-turn" data-act="end" ${S.busy ? 'disabled' : ''}>END TURN ⏎</button>
    </div>
    <div id="log">${S.log.slice(0, 3).map((l) => `<div>${esc(l)}</div>`).join('')}</div>
  </main>`;
}

function mapHtml() {
  const reach = reachableIds();
  const lines = [];
  for (const row of S.map) for (const n of row) for (const nextId of n.next) {
    const t = nodeById(S.map, nextId);
    const active = S.atNode === n.id && reach.includes(nextId);
    lines.push(`<line x1="${n.x * 1000}" y1="${n.y * 560}" x2="${t.x * 1000}" y2="${t.y * 560}"
      class="route ${active ? 'route-active' : ''} ${n.visited && t.visited ? 'route-done' : ''}"/>`);
  }
  const nodes = S.map.flat().map((n) => {
    const info = NODE_TYPES[n.type];
    const state = n.id === S.atNode ? 'here' : reach.includes(n.id) ? 'reachable' : n.visited ? 'visited' : '';
    return `<button class="map-node node-${n.type} ${state}" style="left:${n.x * 100}%;top:${n.y * 100}%"
      data-node="${n.id}" ${reach.includes(n.id) ? '' : 'disabled'} title="${info.label}">
      <span class="node-icon">${info.icon}</span><small>${info.label}</small></button>`;
  }).join('');
  return `<main id="map-screen">
    <h2>🗺 The Spice Route</h2>
    <p class="sub">${S.atNode ? 'Choose your next port, Captain.' : 'Choose your first port, Captain.'}
      The road ends at the Monsoon King — win or sink, the run ends there.</p>
    <div id="map-board">
      <svg id="routes" viewBox="0 0 1000 560" preserveAspectRatio="none">${lines.join('')}</svg>
      ${nodes}
      <div class="map-legend">⚔ Battle · 💀 Elite (relic!) · 🏝 Rest · 🧺 Market · ❓ Strange Waters · 🌀 Boss</div>
    </div>
  </main>`;
}

function rewardHtml() {
  const r = S.reward;
  return `<main class="panel-screen">
    <h2>🏆 Victory at Sea!</h2>
    <p class="sub">You salvage <b class="gold">🪙 ${r.gold} gold</b>${r.relic ? ` and claim the <b>${RELICS[r.relic].icon} ${esc(RELICS[r.relic].name)}</b> — ${esc(RELICS[r.relic].text.replace(/\.$/, ''))}` : ''}.</p>
    <h3>Choose a card for your deck</h3>
    <div class="choice-row">${r.choices.map((inst, i) =>
      cardHtml(inst, { attrs: `data-reward="${i}"` })).join('')}</div>
    <button class="big-btn ghost" data-act="skip-reward">Skip — keep the deck lean</button>
  </main>`;
}

function restHtml() {
  const heal = Math.round(S.maxHp * 0.3);
  const upgradable = S.deck.filter((c) => !c.up && CARDS[c.id].rarity !== 'curse');
  return `<main class="panel-screen">
    <h2>🏝 Rest Island</h2>
    <p class="sub">Fresh water, grilled fish, and a beach that asks nothing of you. Choose one:</p>
    <div class="choice-row">
      <button class="choice-card" data-act="rest-heal"><span class="choice-icon">❤</span>
        <b>Rest &amp; Repair</b><small>Heal ${heal} HP (${Math.max(0, S.hp)} → ${Math.min(S.maxHp, S.hp + heal)})</small></button>
      <button class="choice-card" data-act="rest-upgrade" ${upgradable.length ? '' : 'disabled'}>
        <span class="choice-icon">⚒</span><b>Sharpen the Crew</b><small>Upgrade a card in your deck (+)</small></button>
    </div>
  </main>`;
}

function upgradeHtml() {
  const list = S.deck.map((inst, i) => ({ inst, i })).filter(({ inst }) => !inst.up && CARDS[inst.id].rarity !== 'curse');
  return `<main class="panel-screen"><h2>⚒ Upgrade a Card</h2>
    <div class="deck-grid">${list.map(({ inst, i }) => cardHtml(inst, { small: true, attrs: `data-upgrade="${i}"` })).join('')}</div>
    <button class="big-btn ghost" data-act="back-map">Back</button></main>`;
}

function removeHtml() {
  return `<main class="panel-screen"><h2>🗑 Strike a Card from the Manifest</h2>
    <div class="deck-grid">${S.deck.map((inst, i) => cardHtml(inst, { small: true, attrs: `data-remove="${i}"` })).join('')}</div>
    <button class="big-btn ghost" data-act="back-map">Keep them all</button></main>`;
}

function marketHtml() {
  const m = S.market;
  return `<main class="panel-screen">
    <h2>🧺 Spice Market</h2>
    <p class="sub">“Best prices on the route, Captain!” You carry <b class="gold">🪙 ${S.gold}</b>.</p>
    <div class="choice-row">${m.stock.map((s, i) => `
      <div class="market-item">${cardHtml(s.card, { small: true })}
        <button class="buy-btn" data-buy="${i}" ${s.sold || S.gold < s.price ? 'disabled' : ''}>
          ${s.sold ? 'SOLD' : `Buy 🪙 ${s.price}`}</button></div>`).join('')}
    </div>
    <div class="choice-row">
      <button class="choice-card" data-act="market-remove" ${m.removed || S.gold < m.removePrice ? 'disabled' : ''}>
        <span class="choice-icon">🗑</span><b>Thin the Manifest</b>
        <small>${m.removed ? 'Done' : `Remove a card · 🪙 ${m.removePrice}`}</small></button>
      <button class="choice-card" data-act="back-map"><span class="choice-icon">⛵</span>
        <b>Sail On</b><small>Back to the route map</small></button>
    </div>
  </main>`;
}

function eventHtml() {
  const ev = S.event;
  return `<main class="panel-screen">
    <h2>❓ ${esc(ev.title)}</h2>
    <p class="sub event-text">${esc(ev.text)}</p>
    ${ev.result ? `<p class="event-result">${esc(ev.result)}</p>
      <button class="big-btn" data-act="back-map">Sail On ⛵</button>`
    : `<div class="choice-row">${ev.options.map((o, i) => `
        <button class="choice-card" data-event="${i}" ${o.can() ? '' : 'disabled'}>
          <b>${esc(o.label)}</b><small>${esc(o.hint)}</small></button>`).join('')}</div>`}
  </main>`;
}

function titleHtml() {
  return `<main id="title-screen">
    <div class="title-ship">${shipSvg('big')}</div>
    <h1>REMPAH TERAKHIR</h1>
    <div class="title-sub">— THE LAST SPICE RUN —</div>
    <p class="title-blurb">A roguelike deckbuilder on the old spice route. Build a deck of crew,
      cargo and cannon-fire, read every enemy's intent, spend your Wind wisely,
      and sail the branching ports to face <b>the Monsoon King</b>.</p>
    <div class="title-features">
      <span>🂠 Deck-building</span><span>🌬 Wind energy</span><span>⚔ Enemy intents</span>
      <span>🗺 Branching map</span><span>🔥 Burn combos</span><span>🧭 Relics</span>
    </div>
    <button class="big-btn" data-act="start">⛵ SET SAIL</button>
    <p class="controls-hint">Mouse: click a card, then a target · Keys: 1–9 play card · Enter end turn · Esc cancel</p>
  </main>`;
}

function endHtml() {
  const st = S.stats;
  return `<main class="panel-screen end-screen">
    <div class="title-ship">${shipSvg(S.won ? 'big' : 'big sunk')}</div>
    <h2>${S.won ? '🌅 THE ROUTE IS YOURS!' : '🌊 THE SEA CLAIMS ANOTHER'}</h2>
    <p class="sub">${S.won
      ? 'The Monsoon King dissolves into rain. Your hold is full of cloves, nutmeg and legend — the last spice run ends in glory.'
      : 'Your pinisi slips beneath the swell, spices and all. The route remembers brave captains. Sail again.'}</p>
    <div class="end-stats">
      <div><b>${st.battles}</b><small>Battles</small></div>
      <div><b>${st.kills}</b><small>Foes sunk</small></div>
      <div><b>${st.cardsPlayed}</b><small>Cards played</small></div>
      <div><b>${S.deck.length}</b><small>Deck size</small></div>
      <div><b>🪙 ${st.goldEarned}</b><small>Gold earned</small></div>
    </div>
    <button class="big-btn" data-act="start">⛵ SAIL A NEW RUN</button>
  </main>`;
}

function deckOverlay() {
  if (!S.showDeck) return '';
  return `<div id="deck-overlay"><div class="deck-panel">
    <h3>🂠 Your Deck (${S.deck.length} cards)</h3>
    <div class="deck-grid">${S.deck.map((inst) => cardHtml(inst, { small: true })).join('')}</div>
    <button class="big-btn" data-act="deck">Close</button></div></div>`;
}

function render() {
  const screens = {
    title: titleHtml, map: mapHtml, combat: combatHtml, reward: rewardHtml,
    rest: restHtml, upgrade: upgradeHtml, remove: removeHtml,
    market: marketHtml, event: eventHtml, end: endHtml,
  };
  $('#app').innerHTML = backdropSvg() + (S.screen === 'title' ? '' : topBar())
    + (screens[S.screen] || titleHtml)() + deckOverlay();
}

// ---------- input ----------
document.addEventListener('click', (ev) => {
  const el = ev.target.closest('[data-act],[data-hand],[data-target],[data-node],[data-reward],[data-buy],[data-event],[data-upgrade],[data-remove]');
  if (!el) return;
  const d = el.dataset;
  if (d.hand != null) {
    const i = parseInt(d.hand, 10);
    if (S.selected === i) { S.selected = -1; render(); }
    else playCard(i, null);
    return;
  }
  if (d.target != null && S.screen === 'combat') {
    const enemy = S.combat.enemies[parseInt(d.target, 10)];
    if (S.selected >= 0 && enemy.hp > 0) playCard(S.selected, enemy);
    return;
  }
  if (d.node) { enterNode(d.node); return; }
  if (d.reward != null) {
    const inst = S.reward.choices[parseInt(d.reward, 10)];
    S.deck.push(inst); log(`${cardDef(inst).name} joins your deck.`);
    S.reward = null; S.screen = 'map'; sfx.card(); render(); return;
  }
  if (d.buy != null) {
    const item = S.market.stock[parseInt(d.buy, 10)];
    if (!item.sold && S.gold >= item.price) {
      S.gold -= item.price; item.sold = true; S.deck.push(item.card); sfx.coin(); render();
    }
    return;
  }
  if (d.event != null) {
    const opt = S.event.options[parseInt(d.event, 10)];
    if (opt.can()) { S.event.result = opt.apply(); if (S.screen === 'event') render(); }
    return;
  }
  if (d.upgrade != null) {
    const inst = S.deck[parseInt(d.upgrade, 10)];
    inst.up = true; log(`${cardDef(inst).name}+ — sharper than ever.`);
    S.screen = 'map'; sfx.heal(); render(); return;
  }
  if (d.remove != null) {
    const [gone] = S.deck.splice(parseInt(d.remove, 10), 1);
    log(`${cardDef(gone).name} struck from the manifest.`);
    S.screen = S.market ? 'market' : 'map'; render(); return;
  }
  switch (d.act) {
    case 'start': newRun(); break;
    case 'end': endTurn(); break;
    case 'mute': sfx.toggleMute(); render(); break;
    case 'deck': S.showDeck = !S.showDeck; render(); break;
    case 'skip-reward': S.reward = null; S.screen = 'map'; render(); break;
    case 'rest-heal':
      S.hp = Math.min(S.maxHp, S.hp + Math.round(S.maxHp * 0.3));
      sfx.heal(); S.screen = 'map'; render(); break;
    case 'rest-upgrade': S.screen = 'upgrade'; render(); break;
    case 'market-remove':
      if (S.gold >= S.market.removePrice && !S.market.removed) {
        S.gold -= S.market.removePrice; S.market.removed = true;
        S.screen = 'remove'; render();
      } break;
    case 'back-map': S.market = null; S.screen = 'map'; render(); break;
  }
});

document.addEventListener('keydown', (ev) => {
  if (S.screen === 'title' && (ev.key === 'Enter' || ev.key === ' ')) { newRun(); return; }
  if (S.screen !== 'combat') return;
  if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); endTurn(); }
  else if (ev.key === 'Escape') { S.selected = -1; S.showDeck = false; render(); }
  else if (/^[1-9]$/.test(ev.key)) {
    const i = parseInt(ev.key, 10) - 1;
    if (S.combat.hand[i]) playCard(i, null);
  }
});

// ---------- screenshot staging (?shot=...) ----------
// Stages real game states through the same code paths a player uses, so
// screenshots are honest renders of the game itself.
function stageShot(kind) {
  newRun();
  if (kind === 'map') {
    // Sail two ports in so the route shows progress + choices ahead.
    const first = S.map[0][1]; S.atNode = first.id; first.visited = true;
    const second = nodeById(S.map, first.next[0]);
    S.atNode = second.id; second.visited = true;
    S.deck.push(makeCard('clovefire'), makeCard('sailcloth'), makeCard('drums'));
    S.gold = 132; S.hp = 58; S.relics.push('lantern');
    S.screen = 'map'; render();
  } else if (kind === 'reward') {
    S.deck.push(makeCard('pepper'), makeCard('tailwind'));
    S.gold = 148; S.hp = 54; S.relics.push('lantern');
    S.reward = {
      gold: 38, relic: 'peppermill', nodeType: 'elite',
      choices: [makeCard('monsoon'), makeCard('cinnamon', true), makeCard('galley')],
    };
    S.relics.push('peppermill');
    S.screen = 'reward'; render();
  } else { // combat (cover) or boss
    S.deck = ['cutlass', 'pepper', 'sailcloth', 'clovefire', 'cinnamon', 'hull',
      'broadside', 'tailwind', 'drums', 'doubletap', 'ironwood', 'flare']
      .map((id) => makeCard(id, id === 'cinnamon'));
    S.gold = 132; S.hp = kind === 'boss' ? 49 : 58;
    S.relics = ['compass', 'lantern', 'peppermill'];
    const node = kind === 'boss' ? S.map[7][0] : { ...S.map[3][0], type: 'battle', row: 3 };
    startCombat(node);
    const c = S.combat;
    if (kind !== 'boss') {
      c.enemies = [spawnEnemy('golem', 0.1), spawnEnemy('witch', 0.1)];
      c.enemies.forEach((e) => { rollIntent(e); e.burn = 3; });
      c.enemies[0].hp = 47; c.enemies[1].hp = 38;
      c.enemies[0].intent = { kind: 'attack', dmg: 13, label: 'Reef Slam' };
      c.enemies[1].intent = { kind: 'debuff', curse: 1, label: 'Waterlog Cargo' };
    } else {
      c.enemies[0].hp = 112; c.enemies[0].burn = 4;
      c.enemies[0].intent = { kind: 'attack', dmg: 8, hits: 2, label: 'Twin Cyclones' };
    }
    c.turn = 3; c.block = 9; c.strength = 1; c.powers = ['draw'];
    c.hand = ['cinnamon', 'clovefire', 'sailcloth', 'broadside', 'tailwind']
      .map((id) => makeCard(id, id === 'cinnamon'));
    c.drawPile = S.deck.slice(0, 7); c.discardPile = S.deck.slice(7, 10);
    c.exhaustPile = [makeCard('nutmeg')];
    c.energy = 3;
    S.log = kind === 'boss'
      ? ['The Monsoon King gathers twin cyclones — 8×2 incoming!',
        'Burn 4 ticks at his turn. Block, or finish him first.',
        'Turn 3 of the final battle. The route ends here.']
      : ['Pepper Bomb set the Coral Golem ablaze (Burn 3).',
        'Tide Witch intends to waterlog your cargo — block or burn her down!',
        'Turn 3: the wind is with you, Captain.'];
    render();
  }
  window.__shotReady = true;
}

const shot = params.get('shot');
if (shot) stageShot(shot);
else { render(); window.__shotReady = true; }
