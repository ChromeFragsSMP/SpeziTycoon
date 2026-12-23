import test from 'node:test';
import assert from 'node:assert/strict';
import * as E from '../js/economy.js';
import { PRODUCERS, CHANNELS, UPGRADES, GOALS, RIVALS, FLAVOURS, PLACES } from '../js/data.js';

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

const shareSum = (s) => Object.values(s.rivals).reduce((a, b) => a + b, s.share);

test('Konkurrenz erscheint erst mit dem Kiosk, Marktanteile ergeben immer 100 %', () => {
  const s = E.newGame();
  const rng = seeded(7);
  E.tick(s, 0.1, rng);
  assert.equal(s.rivals, null);
  assert.equal(E.shareFactor(s), 1);
  s.own.kiosk = 1;
  for (let i = 0; i < 9000; i++) {
    E.tick(s, 0.1, rng);
    if (i % 700 === 0) { s.money = 1e5; E.counter(s); }
    assert.ok(Math.abs(shareSum(s) - 1) < 1e-6);
  }
});

test('gutes Rezept gewinnt Marktanteile, Wucher kostet sie', () => {
  const run = (change) => {
    const s = { ...E.newGame(), own: { kiosk: 1 } };
    for (let i = 0; i < 1200; i++) { s.mix = s.taste; Object.assign(s, change); E.tick(s, 0.1, () => 0.5); }
    return s.share;
  };
  assert.ok(run({ price: 0.8 }) > 0.28);
  assert.ok(run({ price: 2.5 }) < 0.15);
});

test('Übernahme braucht Geld und Marktanteil, am Ende steht das Monopol', () => {
  const s = { ...E.newGame(), own: { kiosk: 1 } };
  E.tick(s, 0.1, () => 0.5);
  s.money = 0;
  assert.equal(E.canTakeOver(s, 'brause'), 'geld');
  s.money = 1e9;
  s.share = 0.1;
  s.rivals.brause = 0.4;
  assert.equal(E.takeOver(s, 'brause'), false);
  s.share = 0.4;
  s.rivals.brause = 0.1;
  for (const r of RIVALS) assert.equal(E.takeOver(s, r.id), true);
  E.tick(s, 0.1, () => 0.5);
  assert.equal(s.share, 1);
  assert.equal(s.attack, null);
});

test('Spielstand aus älteren Versionen behält sein Ziel', () => {
  const old = (goal) => { const s = { ...E.newGame(), version: 1, goal }; delete s.rivals; delete s.share; return E.loadGame(s); };
  assert.equal(GOALS[old(8).goal].text, 'Verkaufe 50.000 Flaschen');
  assert.equal(GOALS[old(13).goal].text, 'Starte den Export');
  assert.equal(GOALS[old(15).goal].text, 'Eröffne einen zweiten Standort');
  assert.equal(GOALS[E.loadGame({ ...E.newGame(), version: 2, goal: 11 }).goal].text, 'Verkaufe 250.000 Flaschen');
  assert.equal(E.loadGame({ ...E.newGame(), goal: 11 }).goal, 11);
});

test('Stückzahl und Einzelverbesserungen verdoppeln die Leistung', () => {
  const s = E.newGame();
  s.own.topf = 24;
  assert.equal(E.production(s), 12);
  s.own.topf = 25;
  assert.equal(E.production(s), 25);
  s.upgrades.push('toepfe');
  assert.equal(E.production(s), 75);
});

test('Sorten: kaufen, wählen, zur Jahreszeit passend', () => {
  const s = E.newGame();
  assert.equal(E.pickFlavour(s, 'zitrone'), false);
  assert.equal(s.flavour, 'original');
  s.money = 4000;
  assert.equal(E.pickFlavour(s, 'zitrone'), true);
  assert.equal(s.money, 0);
  s.time = 100; // Sommer
  const lemon = E.demand(s);
  E.pickFlavour(s, 'original');
  assert.equal(s.money, 0);
  assert.ok(lemon > E.demand(s));
  s.upgrades.push('sommelier');
  E.tick(s, 0.1, () => 0.5);
  assert.equal(s.flavour, 'zitrone');
});

test('Standorte wirken alle zugleich, egal welcher zu sehen ist', () => {
  const s = E.newGame();
  s.own.topf = 2;
  s.money = 1e15;
  for (const p of PLACES) assert.equal(E.visitPlace(s, p.id), true);
  const all = PLACES.reduce((m, p) => m * p.factor, 1);
  assert.ok(Math.abs(E.production(s) - all) < 1e-6);
  E.visitPlace(s, 'alpen');
  assert.ok(Math.abs(E.production(s) - all) < 1e-6);
});

test('Börsengang behält Name, Ziele und Aktien, sonst nichts', () => {
  const s = E.newGame();
  assert.equal(E.goPublic(s), null);
  Object.assign(s, { earned: E.IPO_FROM, money: 5, company: 'X', goal: 9, stocks: 3 });
  const n = E.goPublic(s);
  assert.equal(n.stocks, 13);
  assert.equal(n.company, 'X');
  assert.equal(n.goal, 9);
  assert.equal(n.money, 0);
  n.own.topf = 2;
  assert.ok(Math.abs(E.production(n) - (1 + 13 * E.STOCK_BONUS)) < 1e-9);
});

test('beschädigte Sorten und Standorte im Spielstand werden bereinigt', () => {
  const s = E.loadGame({ ...E.newGame(), flavours: ['quatsch'], flavour: 'quatsch', places: null, place: 'atlantis' });
  assert.deepEqual([s.flavours, s.flavour, s.places, s.place], [['original'], 'original', ['alpen'], 'alpen']);
});

// Durchschnittlicher Spieler: klickt mäßig, kauft den Engpass, trifft den Geschmack nur ungefähr.
export function playthrough(seed, maxSeconds, log) {
  let s = E.newGame();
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
      E.counter(s);
      for (const r of RIVALS) E.takeOver(s, r.id);
      s.price = Math.round(E.worth(s) * 1.05 * 20) / 20;
      for (const f of FLAVOURS) if (!s.flavours.includes(f.id)) E.pickFlavour(s, f.id);
      const now = Math.floor(s.time / 90) % 4;
      s.flavour = s.flavours.reduce((a, b) => {
        const v = (id) => FLAVOURS.find((f) => f.id === id).seasons[now];
        return v(b) > v(a) ? b : a;
      });
      for (const p of PLACES) if (!s.places.includes(p.id)) { E.visitPlace(s, p.id); break; }
      if (s.goal === GOALS.length - 1 && E.stocksOnOffer(s)) s = E.goPublic(s);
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
    assert.ok(times.at(-1) > 40 * 60, 'nicht in ein paar Minuten vorbei');
  }
});

test('Ratgeber nennt den Engpass und einen bekannten Kauf', () => {
  const s = E.newGame();
  assert.equal(E.bottleneck(s), 'produce');
  assert.deepEqual(E.known(s, PRODUCERS).map((p) => p.id), ['topf']);
  assert.equal(E.bestBuy(s, PRODUCERS).id, 'topf');
  s.own.linie = 3;
  s.mix = s.taste;
  assert.equal(E.bottleneck(s), 'sell');
  assert.equal(E.known(s, PRODUCERS).at(-1).id, 'halle');
  assert.ok(E.known(s, CHANNELS).includes(E.bestBuy(s, CHANNELS)));
  s.money = 1e18;
  for (const p of PRODUCERS) s.own[p.id] = 20;
  assert.ok(E.unitRate(s, E.bestBuy(s, PRODUCERS)) > E.production(s) * 0.01, 'keine Kleinigkeiten für Großkonzerne');
  s.mix = s.taste > 50 ? 0 : 100;
  assert.equal(E.bottleneck(s), 'recipe');
  s.price = 0;
  assert.equal(E.bottleneck(s), 'price');
});
