import test from 'node:test';
import assert from 'node:assert/strict';
import * as E from '../js/economy.js';
import { PRODUCERS, CHANNELS, UPGRADES, GOALS } from '../js/data.js';

function seeded(seed) {
  return () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };
}

test('von Hand gefüllte Flaschen werden verkauft und bringen die Marge', () => {
  const s = E.newGame();
  for (let i = 0; i < 5; i++) E.fillByHand(s);
  for (let i = 0; i < 300; i++) E.tick(s, 0.1, () => 0.5);
  assert.ok(Math.abs(s.sold - 5) < 1e-6);
  assert.ok(Math.abs(s.money - 5 * 0.75) < 1e-6);
});

test('Kaufen kostet Geld, zu wenig Geld ändert nichts', () => {
  const s = E.newGame();
  assert.equal(E.buy(s, 'topf'), false);
  assert.equal(E.owned(s, 'topf'), 0);
  s.money = 10;
  assert.equal(E.buy(s, 'topf'), true);
  assert.equal(s.money, 0);
  assert.ok(Math.abs(E.priceOf(s, 'topf') - 11.5) < 1e-9);
});

test('maxAffordable ist genau die größte bezahlbare Menge', () => {
  for (const money of [9, 10, 100, 1234, 1e6]) {
    const s = E.newGame();
    s.money = money;
    const n = E.maxAffordable(s, 'topf');
    if (n) assert.ok(E.priceOf(s, 'topf', n) <= money + 1e-6);
    assert.ok(E.priceOf(s, 'topf', n + 1) > money);
  }
});

test('passendes Rezept und niedriger Preis erhöhen die Nachfrage', () => {
  const s = E.newGame();
  s.mix = s.taste;
  const best = E.demand(s);
  assert.ok(E.demand({ ...s, mix: s.taste + 25 }) < best);
  assert.ok(E.demand({ ...s, price: 2 }) < best);
});

test('Lager läuft nicht über', () => {
  const s = E.newGame();
  const rng = seeded(3);
  s.own = { stand: 1, presse: 20 };
  for (let i = 0; i < 6000; i++) {
    E.tick(s, 0.1, rng);
  }
  assert.ok(s.stock <= E.storage({ ...s, event: null }) + 1e-6);
});

test('angenommene Bestellung wird erfüllt, ungenutzte verfällt', () => {
  const mk = () => ({
    ...E.newGame(), own: { stand: 50, presse: 1 },
    order: { buyer: 'Test', amount: 60, price: 2, left: 40, filled: 0, accepted: false },
  });
  const yes = mk();
  E.acceptOrder(yes);
  for (let i = 0; i < 450; i++) E.tick(yes, 0.1, () => 0.5);
  assert.equal(yes.orders, 1);
  const no = mk();
  for (let i = 0; i < 450; i++) E.tick(no, 0.1, () => 0.5);
  assert.equal(no.orders, 0);
  assert.equal(no.order, null);
});

test('Spielstand übersteht Speichern und beschädigte Daten', () => {
  const s = E.newGame();
  s.money = 42;
  s.upgrades = ['oma', 'gibt-es-nicht'];
  const l = E.loadGame(JSON.parse(JSON.stringify(s)));
  assert.equal(l.money, 42);
  assert.deepEqual(l.upgrades, ['oma']);
  assert.equal(E.loadGame({ money: null }).money, 0);
  assert.equal(E.loadGame('kaputt').money, 0);
});

test('Offline-Verdienst ist gedeckelt', () => {
  const mk = () => ({ ...E.newGame(), own: { stand: 5, topf: 5 } });
  const a = E.applyOffline(mk(), 4 * 3600);
  const b = E.applyOffline(mk(), 400 * 3600);
  assert.ok(a.profit > 0);
  assert.equal(a.profit, b.profit);
  assert.equal(E.applyOffline(mk(), -50).profit, 0);
});

// Durchschnittlicher Spieler: klickt mäßig, kauft den Engpass, trifft den Geschmack nur ungefähr.
export function playthrough(seed, maxSeconds, log) {
  const s = E.newGame();
  const rng = seeded(seed);
  const times = [];
  for (let i = 0; i < maxSeconds * 5 && s.goal < GOALS.length; i++) {
    const t = i / 5;
    if (i % 2 === 0 && t < 900) E.fillByHand(s);
    if (i % 100 === 0) s.mix = Math.round(s.taste + (rng() - 0.5) * 24);
    if (i % 5 === 0) {
      const u = UPGRADES.find((x) => !s.upgrades.includes(x.id) && x.cost <= s.money);
      if (u) E.buyUpgrade(s, u.id);
      const list = E.production(s) < E.demand(s) ? PRODUCERS : CHANNELS;
      // Spart bis zu 90 Sekunden auf die lohnendste Anschaffung, statt nur Kleinkram zu kaufen.
      const budget = s.money + Math.max(0, E.profitRate({ ...s, stock: 0 })) * 90;
      const best = list.filter((x) => E.priceOf(s, x.id) <= budget)
        .sort((a, b) => b.rate / E.priceOf(s, b.id) - a.rate / E.priceOf(s, a.id))[0];
      if (best) E.buy(s, best.id);
      const g = GOALS[s.goal];
      if (g?.metric.startsWith('own:')) E.buy(s, g.metric.slice(4));
      if (s.goal >= 4) E.startAd(s);
      E.acceptOrder(s);
    }
    for (const n of E.tick(s, 0.2, rng)) if (n.type === 'goal') { times.push(t); log?.(t, n.text); }
    assert.ok(s.money >= 0 && Number.isFinite(s.money));
  }
  return { s, times };
}

test('das Spiel ist in vernünftiger Zeit durchspielbar', () => {
  for (const seed of [1, 2, 3]) {
    const { s, times } = playthrough(seed, 3 * 3600);
    assert.equal(s.goal, GOALS.length);
    assert.ok(times[1] < 180, 'erste Maschinen in unter drei Minuten');
    assert.ok(times.at(-1) > 20 * 60, 'nicht in ein paar Minuten vorbei');
  }
});
