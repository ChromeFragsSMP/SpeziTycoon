// Reine Spiellogik: kein DOM, kein Speicher. Zufall kommt als rng von außen, damit Tests reproduzierbar sind.
import {
  PRODUCERS, CHANNELS, UPGRADES, SEASONS, EVENTS, GOALS, BUYERS, RIVALS, ATTACKS,
  FLAVOURS, FLAVOUR_BONUS, PLACES, MILESTONES,
  COST_GROWTH, BASE_INGREDIENT_COST, SEASON_SECONDS,
} from './data.js';

export const AD_SECONDS = 30;
export const AD_COOLDOWN = 90;
export const ORDER_SECONDS = 40;
const SHARE_INERTIA = 60; // Sekunden, in denen Kunden größtenteils umgewöhnt sind
export const STOCK_BONUS = 0.05; // je Aktie
export const IPO_FROM = 1e14; // Gewinn, ab dem die Börse sich interessiert
const MAX_OFFLINE_SECONDS = 4 * 3600;
const OFFLINE_EFFICIENCY = 0.5;

const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
const ITEMS = [...PRODUCERS, ...CHANNELS];

export function newGame() {
  return {
    version: 3,
    company: 'Mein Spezi-Werk',
    money: 0, stock: 0, time: 0,
    price: 1, mix: 50,
    taste: 56, tasteTarget: 56,
    own: { stand: 1 },
    upgrades: [],
    flavours: ['original'], flavour: 'original',
    places: ['alpen'], place: 'alpen', // place ist nur die Kulisse, wirksam sind alle
    stocks: 0, ipos: 0, // Aktien überdauern den Börsengang
    goal: 0,
    sold: 0, earned: 0, clicks: 0, ads: 0, orders: 0,
    adLeft: 0, adCooldown: 0,
    event: null, order: null, nextEvent: 50, nextOrder: 75,
    // Marktanteile von 0 bis 1. rivals bleibt null, bis der erste Kiosk die Konkurrenz weckt.
    share: 1, rivals: null, takeovers: 0, attack: null, nextAttack: 45,
  };
}

// Position der Ziele aus Version 1 in der heutigen Liste
const GOALS_V1 = [0, 1, 2, 3, 4, 5, 6, 7, 9, 10, 11, 12, 14, 15, 17, 18];
// In Version 3 kam an Position 11 das Sortenziel hinzu.
const fromV2 = (goal) => (goal >= 11 ? goal + 1 : goal);

/** Ergänzt fehlende Felder, damit ältere Spielstände nach Updates weiter laden. */
export function loadGame(raw) {
  if (!raw || typeof raw !== 'object' || !Number.isFinite(raw.money)) return newGame();
  const s = { ...newGame(), ...raw };
  if (raw.version === 1) s.goal = fromV2(GOALS_V1[raw.goal] ?? 0);
  if (raw.version === 2) s.goal = fromV2(raw.goal);
  s.version = 3;
  s.own = { ...raw.own };
  const known = (ids, list) => (Array.isArray(ids) ? ids : []).filter((id) => list.some((x) => x.id === id));
  s.upgrades = known(raw.upgrades, UPGRADES);
  s.flavours = [...new Set(['original', ...known(raw.flavours, FLAVOURS)])];
  s.places = [...new Set(['alpen', ...known(raw.places, PLACES)])];
  if (!s.flavours.includes(s.flavour)) s.flavour = 'original';
  if (!s.places.includes(s.place)) s.place = 'alpen';
  return s;
}

export const owned = (s, id) => s.own[id] || 0;
const byId = (list) => new Map(list.map((x) => [x.id, x]));
const UPGRADE = byId(UPGRADES);
const FLAVOUR = byId(FLAVOURS);
const PLACE = byId(PLACES);
export const hasFlag = (s, flag) => s.upgrades.some((id) => UPGRADE.get(id).flag === flag);
export const season = (s) => SEASONS[Math.floor(s.time / SEASON_SECONDS) % SEASONS.length];
export const seasonProgress = (s) => (s.time % SEASON_SECONDS) / SEASON_SECONDS;

function multiplier(s, key) {
  let m = 1;
  for (const id of s.upgrades) m *= UPGRADE.get(id).mul?.[key] ?? 1;
  m *= FLAVOUR.get(s.flavour).mul?.[key] ?? 1;
  if (key === 'production' || key === 'demand') {
    for (const id of s.places) m *= PLACE.get(id).factor;
    m *= 1 + s.stocks * STOCK_BONUS;
  }
  const e = s.event && EVENTS.find((x) => x.id === s.event.id);
  return m * (e?.mul[key] ?? 1);
}

/** Leistung eines einzelnen Stücks, samt Verdopplungen durch Stückzahl. */
export const unitRate = (s, item) => item.rate * multiplier(s, 'item:' + item.id)
  * 2 ** MILESTONES.filter((m) => owned(s, item.id) >= m).length;
export const nextMilestone = (s, id) => MILESTONES.find((m) => owned(s, id) < m);
export const worth = (s) => multiplier(s, 'worth');

const sumRates = (s, list) => list.reduce((t, x) => (owned(s, x.id) ? t + owned(s, x.id) * unitRate(s, x) : t), 0);

export const production = (s) => sumRates(s, PRODUCERS) * multiplier(s, 'production');
export const ingredientCost = (s) => BASE_INGREDIENT_COST * multiplier(s, 'cost');
export const margin = (s) => s.price - ingredientCost(s);
export const storage = (s) => (100 + 30 * production(s)) * multiplier(s, 'storage');

/** 0,35 bis 1,3: wie gut das Rezept den aktuellen Geschmack trifft. */
export const appeal = (s) => clamp(1.3 - ((s.mix - s.taste) / 20) ** 2, 0.35, 1.3);
export const priceFactor = (s) => Math.exp(-1.1 * (s.price / multiplier(s, 'worth') - 1));

const seasonIndex = (s) => SEASONS.indexOf(season(s));
export const flavourFactor = (s) => FLAVOUR.get(s.flavour).seasons[seasonIndex(s)] * (1 + (s.flavours.length - 1) * FLAVOUR_BONUS);

/** Wählt eine vorhandene Sorte oder kauft sie und stellt gleich darauf um. */
export function pickFlavour(s, id) {
  const f = FLAVOUR.get(id);
  if (!s.flavours.includes(id)) {
    if (s.money < f.cost) return false;
    s.money -= f.cost;
    s.flavours.push(id);
  }
  s.flavour = id;
  return true;
}

function bestFlavour(s) {
  // Eine höhere Zahlungsbereitschaft zählt ungefähr so viel wie entsprechend mehr Kundschaft.
  const value = (id) => FLAVOUR.get(id).seasons[seasonIndex(s)] * (FLAVOUR.get(id).mul?.worth ?? 1);
  return s.flavours.reduce((a, b) => (value(b) > value(a) ? b : a));
}

/** Reist an einen vorhandenen Standort oder eröffnet ihn. */
export function visitPlace(s, id) {
  const p = PLACE.get(id);
  if (!s.places.includes(id)) {
    if (s.money < p.cost) return false;
    s.money -= p.cost;
    s.places.push(id);
  }
  s.place = id;
  return true;
}

/** Aktien, die ein Börsengang jetzt brächte. */
export const stocksOnOffer = (s) => Math.floor(10 * (s.earned / IPO_FROM) ** 0.3) * (s.earned >= IPO_FROM ? 1 : 0);

/** Neuanfang mit dauerhaftem Bonus. Ziele, Firmenname und Aktien bleiben. */
export function goPublic(s) {
  const gain = stocksOnOffer(s);
  if (!gain) return null;
  return { ...newGame(), company: s.company, goal: s.goal, stocks: s.stocks + gain, ipos: s.ipos + 1 };
}

/** 1 bei einem Viertel des Marktes, 2,2 beim Monopol. */
export const shareFactor = (s) => (s.rivals ? 0.6 + 1.6 * s.share : 1);
const attackOf = (s) => s.attack && ATTACKS.find((a) => a.id === s.attack.type);

export function demand(s) {
  return sumRates(s, CHANNELS) * multiplier(s, 'demand') * appeal(s) * priceFactor(s)
    * season(s).demand * flavourFactor(s) * (s.adLeft > 0 ? 2 * multiplier(s, 'ad') : 1)
    * shareFactor(s) * (attackOf(s)?.demand ?? 1);
}

export const profitRate = (s) => Math.min(s.stock > 1 ? Infinity : production(s), demand(s)) * margin(s);

export function clickYield(s) {
  return multiplier(s, 'click') + (hasFlag(s, 'clickShare') ? production(s) * 0.05 : 0);
}

export function fillByHand(s) {
  const n = Math.min(clickYield(s), Math.max(0, storage(s) - s.stock));
  s.stock += n;
  s.clicks++;
  return n;
}

export function priceOf(s, id, count = 1) {
  const item = ITEMS.find((x) => x.id === id);
  return item.cost * COST_GROWTH ** owned(s, id) * (COST_GROWTH ** count - 1) / (COST_GROWTH - 1);
}

export function maxAffordable(s, id) {
  const next = priceOf(s, id, 1);
  if (s.money < next) return 0;
  return Math.floor(Math.log(1 + s.money * (COST_GROWTH - 1) / next) / Math.log(COST_GROWTH) + 1e-9);
}

export function buy(s, id, count = 1) {
  const cost = priceOf(s, id, count);
  if (count < 1 || s.money + 1e-6 < cost) return false;
  s.money = Math.max(0, s.money - cost);
  s.own[id] = owned(s, id) + count;
  return true;
}

export function buyUpgrade(s, id) {
  const u = UPGRADES.find((x) => x.id === id);
  if (s.upgrades.includes(id) || s.money < u.cost) return false;
  s.money -= u.cost;
  s.upgrades.push(id);
  return true;
}

/** Ein Spot kostet rund zwölf Sekunden Umsatz und wächst deshalb mit der Firma mit. */
export const adCost = (s) => Math.max(20, Math.round(sumRates(s, CHANNELS) * multiplier(s, 'demand') * s.price * 12));

export function startAd(s) {
  const cost = adCost(s);
  if (s.adLeft > 0 || s.adCooldown > 0 || s.money < cost) return false;
  s.money -= cost;
  s.adLeft = AD_SECONDS;
  s.adCooldown = AD_SECONDS + AD_COOLDOWN;
  s.ads++;
  return true;
}

/** Ab der Annahme gehen alle Flaschen zuerst in die Bestellung, der normale Verkauf pausiert so lange. */
export function acceptOrder(s) {
  if (!s.order || s.order.accepted) return false;
  s.order.accepted = true;
  return true;
}

function workOnOrder(s, dt, news) {
  const o = s.order;
  if (o.accepted) {
    const n = Math.min(s.stock, o.amount - o.filled);
    s.stock -= n;
    o.filled += n;
    if (o.filled >= o.amount - 1e-6) {
      const profit = o.amount * (o.price - ingredientCost(s));
      s.money += profit;
      s.earned += profit;
      s.sold += o.amount;
      s.orders++;
      s.order = null;
      news.push({ type: 'delivered', text: `${o.buyer} ist zufrieden.`, reward: profit });
      return;
    }
  }
  o.left -= dt;
  if (o.left <= 0) {
    if (o.accepted) news.push({ type: 'late', text: 'Zu spät geliefert. Die Flaschen gehen zurück ins Lager.' });
    s.stock += o.filled;
    s.order = null;
  }
}

export const activeRivals = (s) => (s.rivals ? RIVALS.filter((r) => r.id in s.rivals) : []);

export function canTakeOver(s, id) {
  const r = RIVALS.find((x) => x.id === id);
  if (!s.rivals || !(id in s.rivals)) return 'weg';
  if (s.share < s.rivals[id]) return 'anteil';
  return s.money < r.cost ? 'geld' : 'ja';
}

/** Die Kundschaft der übernommenen Firma wechselt komplett zum Spieler. */
export function takeOver(s, id) {
  if (canTakeOver(s, id) !== 'ja') return false;
  s.money -= RIVALS.find((x) => x.id === id).cost;
  s.share += s.rivals[id];
  delete s.rivals[id];
  s.takeovers++;
  if (s.attack?.rival === id) s.attack = null;
  return true;
}

export const counterCost = (s) => Math.round(adCost(s) * 0.6 * multiplier(s, 'counter'));

/** Beendet einen Angriff und holt dem Angreifer bis zu drei Prozentpunkte ab. */
export function counter(s) {
  const cost = counterCost(s);
  if (!s.attack || s.money < cost) return false;
  s.money -= cost;
  const gain = Math.min(0.03, s.rivals[s.attack.rival] / 2);
  s.rivals[s.attack.rival] -= gain;
  s.share += gain;
  s.attack = null;
  return true;
}

function runMarket(s, dt, rng, news) {
  if (!s.rivals) {
    if (!owned(s, 'kiosk')) return;
    s.share = 0.25;
    s.rivals = Object.fromEntries(RIVALS.map((r) => [r.id, 0.25]));
    news.push({ type: 'event', text: 'Dein Kiosk fällt auf. Die Konkurrenz nimmt dich ab jetzt ernst.' });
  }
  const rivals = activeRivals(s);
  if (!rivals.length) { s.share = 1; return; }

  // Kunden wandern langsam dorthin, wo Rezept, Preis und Werbung am meisten ziehen.
  const pull = rivals.map((r) => r.pull * (s.attack?.rival === r.id ? attackOf(s).pull : 1));
  const own = appeal(s) * priceFactor(s) * (s.adLeft > 0 ? 1.5 : 1);
  const total = pull.reduce((a, b) => a + b, own);
  const step = Math.min(1, dt / SHARE_INERTIA);
  s.share += (own / total - s.share) * step;
  rivals.forEach((r, i) => { s.rivals[r.id] += (pull[i] / total - s.rivals[r.id]) * step; });

  if (s.attack) {
    s.attack.left -= dt;
    if (s.attack.left <= 0) s.attack = null;
  } else if ((s.nextAttack -= dt) <= 0) {
    const r = rivals[Math.floor(rng() * rivals.length)];
    const a = ATTACKS[Math.floor(rng() * ATTACKS.length)];
    s.attack = { rival: r.id, type: a.id, left: a.seconds };
    s.nextAttack = 60 + rng() * 50;
    news.push({ type: 'attack', text: `${r.name} greift an!` });
  }
}

export function goalValue(s, metric) {
  if (metric === 'share') return s.rivals ? Math.round(s.share * 100) : 0;
  if (metric === 'flavours' || metric === 'places') return s[metric].length;
  return metric.startsWith('own:') ? owned(s, metric.slice(4)) : s[metric];
}

/** Rückmeldung eines Kunden; der einzige Hinweis auf den Geschmack, solange es keine Marktforschung gibt. */
export function review(s, rng = Math.random) {
  const pick = (a) => a[Math.floor(rng() * a.length)];
  const off = s.mix - s.taste;
  if (s.price / multiplier(s, 'worth') > 1.7 && rng() < 0.6) return pick(['Für den Preis erwarte ich Blattgold.', 'Ganz schön teuer, der Spaß.']);
  if (off > 9) return pick(['Schmeckt fast nur nach Cola.', 'Wo ist die Orange geblieben?']);
  if (off < -9) return pick(['Das ist ja reine Limo!', 'Da fehlt mir die Cola.']);
  return pick(['Perfekt gemischt!', 'Noch eine, bitte!', 'Genau so muss das schmecken.']);
}

/** Ein Zeitschritt. Gibt Meldungen zurück, die die Oberfläche anzeigen kann. */
export function tick(s, dt, rng = Math.random) {
  const news = [];
  const before = Math.floor(s.time / SEASON_SECONDS);
  s.time += dt;
  if (Math.floor(s.time / SEASON_SECONDS) !== before) {
    s.tasteTarget = 30 + rng() * 40;
    news.push({ type: 'season', text: `${season(s).name}: Der Geschmack der Kunden wandelt sich.` });
  }
  s.taste += clamp(s.tasteTarget - s.taste, -dt, dt);

  runMarket(s, dt, rng, news);

  s.stock = Math.max(s.stock, Math.min(storage(s), s.stock + production(s) * dt));
  if (s.order) workOnOrder(s, dt, news);
  const n = Math.min(s.stock, demand(s) * dt);
  s.stock -= n;
  s.sold += n;
  s.money += n * margin(s);
  s.earned += n * margin(s);

  s.adLeft = Math.max(0, s.adLeft - dt);
  s.adCooldown = Math.max(0, s.adCooldown - dt);
  if (hasFlag(s, 'autoAd')) startAd(s);
  if (hasFlag(s, 'autoFlavour')) s.flavour = bestFlavour(s);

  if (s.event) {
    s.event.left -= dt;
    if (s.event.left <= 0) s.event = null;
  } else if ((s.nextEvent -= dt) <= 0) {
    const e = EVENTS[Math.floor(rng() * EVENTS.length)];
    s.event = { id: e.id, left: e.seconds };
    s.nextEvent = 45 + rng() * 50;
    news.push({ type: 'event', text: e.text });
  }

  if (!s.order && (s.nextOrder -= dt) <= 0) {
    // Höchstens 26 Sekunden Produktion bei 40 Sekunden Frist: machbar, auch mit leerem Lager.
    const amount = Math.floor(Math.max(15, production(s) * (12 + rng() * 14)));
    s.order = { buyer: BUYERS[Math.floor(rng() * BUYERS.length)], amount, price: +((s.price * 1.6 + 0.2) * multiplier(s, 'order')).toFixed(2), left: ORDER_SECONDS, filled: 0, accepted: false };
    s.nextOrder = 60 + rng() * 60;
    news.push({ type: 'order', text: 'Großbestellung eingetroffen.' });
  }

  const g = GOALS[s.goal];
  if (g && goalValue(s, g.metric) >= g.target) {
    s.money += g.reward;
    s.goal++;
    news.push({ type: 'goal', text: g.text, reward: g.reward, last: s.goal === GOALS.length });
  }
  return news;
}

/** Verdienst während der Abwesenheit: halbe Leistung, höchstens vier Stunden, ohne Ereignisse und Werbung. */
export function applyOffline(s, seconds) {
  const secs = clamp(seconds || 0, 0, MAX_OFFLINE_SECONDS);
  const calm = { ...s, event: null, adLeft: 0, attack: null };
  const n = Math.min(production(calm), demand(calm)) * secs * (hasFlag(s, 'fullOffline') ? 1 : OFFLINE_EFFICIENCY);
  const profit = Math.max(0, n * margin(calm));
  s.money += profit;
  s.earned += profit;
  s.sold += n;
  return { seconds: secs, bottles: n, profit };
}

// ---------- Ratgeber ----------
/** Alles bis eine Stufe über dem Größten, was man schon besitzt. */
export function known(s, list) {
  const last = list.findLastIndex((item) => owned(s, item.id));
  return list.slice(0, last + 2);
}

/** Wo es gerade klemmt: 'price', 'recipe', 'produce', 'sell' oder 'improve', wenn alles rund läuft. */
export function bottleneck(s) {
  const prod = production(s);
  const dem = demand(s);
  if (margin(s) <= 0) return 'price';
  if (prod > 0 && appeal(s) < 0.8) return 'recipe';
  if (prod < dem * 0.95) return 'produce';
  return dem < prod * 0.95 ? 'sell' : 'improve';
}

/** Meiste Leistung fürs Geld unter dem, was in einer Minute bezahlbar ist und spürbar etwas bringt. */
export function bestBuy(s, list) {
  const budget = s.money + 60 * Math.max(0, profitRate(s));
  const items = known(s, list);
  const inReach = items.filter((item) => priceOf(s, item.id) <= budget);
  const value = (item) => unitRate(s, item) / priceOf(s, item.id);
  if (!inReach.length) return items.reduce((a, b) => (priceOf(s, b.id) < priceOf(s, a.id) ? b : a));
  const noticeable = inReach.filter((item) => unitRate(s, item) > sumRates(s, list) * 0.01);
  if (!noticeable.length) return inReach.reduce((a, b) => (unitRate(s, b) > unitRate(s, a) ? b : a));
  return noticeable.reduce((a, b) => (value(b) > value(a) ? b : a));
}
