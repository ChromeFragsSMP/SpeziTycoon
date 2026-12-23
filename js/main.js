// Oberfläche: verbindet Spiellogik, Szene und Bedienelemente.
import * as E from './economy.js';
import { PRODUCERS, CHANNELS, UPGRADES, GOALS, RIVALS, ATTACKS, FLAVOURS, PLACES, SEASONS } from './data.js';
import { createScene, createArt, spotOf } from './scene.js';

const SAVE_KEY = 'spezi-tycoon';
const $ = (id) => document.getElementById(id);
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

// ---------- Zahlen ----------
const UNITS = [[1e18, 'Trio.'], [1e15, 'Brd.'], [1e12, 'Bio.'], [1e9, 'Mrd.'], [1e6, 'Mio.']];
const nf = (d) => new Intl.NumberFormat('de-DE', { minimumFractionDigits: d, maximumFractionDigits: d });
const NF = [nf(0), nf(1), nf(2)];
function num(v, small = 0) {
  for (const [size, unit] of UNITS) if (v >= size) return `${NF[2].format(v / size)} ${unit}`;
  return NF[v < 100 ? small : 0].format(v);
}
const eur = (v) => (v < 0 ? '−' : '') + `${num(Math.abs(v), 2)} €`;
const pct = (v) => `${NF[0].format(v * 100)} %`;
const perSec = (v) => `${num(v, 1)}/s`;

// ---------- Spielstand ----------
let storageOk = true;
function save() {
  try { localStorage.setItem(SAVE_KEY, JSON.stringify({ ...state, savedAt: Date.now() })); } catch { storageOk = false; }
}
function read() {
  try { return JSON.parse(localStorage.getItem(SAVE_KEY)); } catch { return null; }
}
const saved = read();
let state = E.loadGame(saved);
let buyAmount = 1;

// ---------- Aufbau ----------
const paintArt = createArt($('art'));
const scene = createScene($('scene'), $('map'), reduced, { onPick: pick, onHero: fill });
const cards = [];

function addCard(parent, name, desc, onBuy) {
  const el = document.createElement('button');
  el.className = 'item';
  el.innerHTML = '<b></b><span class="n"></span><span class="d"></span><span class="cost"></span>';
  el.querySelector('b').textContent = name;
  el.querySelector('.d').textContent = desc;
  el.onclick = () => { onBuy(); render(); };
  parent.append(el);
  return { el, n: el.querySelector('.n'), d: el.querySelector('.d'), cost: el.querySelector('.cost') };
}

const amountFor = (id) => (buyAmount === 'max' ? Math.max(1, E.maxAffordable(state, id)) : buyAmount);

const ITEMS = [...PRODUCERS, ...CHANNELS];
function buyItem(item) {
  const before = E.nextMilestone(state, item.id);
  const n = amountFor(item.id);
  if (!E.buy(state, item.id, n)) return;
  blip(220);
  scene.show(item.id, `+${n}`);
  if (E.nextMilestone(state, item.id) !== before) { say(`${item.name}: ${before} Stück! Leistung verdoppelt.`, true); scene.burst(14); }
}
function buyUpgrade(u) {
  if (!E.buyUpgrade(state, u.id)) return;
  blip(330);
  say(`${u.name}: ${u.desc}.`);
  render();
  scene.show(spotOf(u.id), 'Neu!');
}
// Bei jedem Anzeigen neu bestimmt: Engpass, empfohlener Kauf und die nächsten Verbesserungen
const TIPS = {
  price: ['run', 'Du verkaufst mit Verlust. Heb den Preis an.'],
  recipe: ['run', 'Das Rezept trifft den Geschmack nicht mehr.'],
  produce: ['produce', 'Kunden wollen mehr, als du abfüllst.'],
  sell: ['sell', 'Du füllst mehr ab, als du verkaufst.'],
  improve: ['improve', 'Alles läuft rund. Zeit für Verbesserungen.'],
};
let advice = { need: 'produce', item: null };
let nextUpgrades = [];

for (const [list, box, unit] of [[PRODUCERS, 'produce', 'Flaschen'], [CHANNELS, 'sell', 'Verkäufe']]) {
  list.forEach((item) => {
    const c = addCard($(box).querySelector('.list'), item.name, '', () => {
      buyItem(item);
    });
    const track = document.createElement('i');
    const fillEl = document.createElement('u');
    track.append(fillEl);
    c.el.append(track);
    cards.push(() => {
      const n = amountFor(item.id);
      const cost = E.priceOf(state, item.id, n);
      c.el.hidden = !E.known(state, list).includes(item);
      c.el.classList.toggle('tip', advice.item === item);
      const own = E.owned(state, item.id);
      const goal = E.nextMilestone(state, item.id);
      const count = own ? own + (goal ? `<small>/ ${goal}</small>` : '') : '';
      if (c.n.innerHTML !== count) c.n.innerHTML = count;
      const text = `+${num(E.unitRate(state, item), 1)} ${unit} pro s${own ? '' : `. ${item.desc}`}`;
      if (c.d.textContent !== text) c.d.textContent = text;
      track.hidden = !own || !goal;
      fillEl.style.transform = `scaleX(${goal ? own / goal : 1})`;
      c.cost.textContent = (n > 1 ? `${n}× ` : '') + eur(cost);
      c.el.disabled = state.money < cost;
    });
  });
}
for (const u of UPGRADES) {
  const c = addCard($('improve').querySelector('.list'), u.name, u.desc, () => {
    buyUpgrade(u);
  });
  c.cost.textContent = eur(u.cost);
  c.n.remove();
  c.el.style.gridTemplateColumns = 'minmax(0,1fr) auto';
  c.d.style.gridRow = 2;
  c.cost.style.gridRow = '1 / 3';
  c.cost.style.gridColumn = 2;
  cards.push(() => {
    c.el.hidden = !nextUpgrades.includes(u);
    c.el.disabled = state.money < u.cost;
  });
}

// Sorten und Standorte: Karten mit Bild
function addPick(parent, art, name, desc, onPick) {
  const el = document.createElement('button');
  el.className = 'pick';
  el.innerHTML = `${art}<b></b><span class="d"></span><span class="cost"></span>`;
  el.querySelector('b').textContent = name;
  el.querySelector('.d').textContent = desc;
  el.onclick = () => { onPick(); render(); };
  parent.append(el);
  return { el, cost: el.querySelector('.cost') };
}

const percent = (f) => `${f > 1 ? '+' : '−'}${Math.round(Math.abs(f - 1) * 100)} %`;
for (const f of FLAVOURS) {
  const [a, b, c3] = f.colours;
  const art = `<svg viewBox="0 0 200 130" aria-hidden="true" style="--l1:${a};--l2:${b};--l3:${c3}"><rect width="200" height="130" fill="${a}"/><path d="M0 84q50-40 100 0t100 0v46H0z" fill="${b}"/><use href="#b" x="78" y="10" width="44" height="146"/></svg>`;
  const p = addPick($('flavours').querySelector('.list'), art, f.name, '', () => {
    const isNew = !state.flavours.includes(f.id);
    if (!E.pickFlavour(state, f.id)) return;
    blip(300);
    scene.show('hero');
    if (isNew) { say(`Neu im Sortiment: ${f.name}!`, true); scene.burst(20); }
  });
  const text = p.el.querySelector('.d');
  cards.push(() => {
    const has = state.flavours.includes(f.id);
    const now = f.seasons[SEASONS.indexOf(E.season(state))];
    const t = `${f.desc}. ${E.season(state).name}: ${now === 1 ? 'normale Nachfrage' : percent(now)}`;
    if (text.textContent !== t) text.textContent = t;
    p.el.setAttribute('aria-pressed', state.flavour === f.id);
    p.el.disabled = !has && state.money < f.cost;
    p.cost.textContent = state.flavour === f.id ? 'Wird abgefüllt' : has ? 'Umstellen' : eur(f.cost);
  });
}
for (const pl of PLACES) {
  const art = `<svg viewBox="330 90 460 290" aria-hidden="true"><use href="#bd-${pl.id}"/></svg>`;
  const effect = pl.factor > 1 ? ` Alles mal ${pl.factor.toLocaleString('de-DE')}.` : '';
  const p = addPick($('places').querySelector('.list'), art, pl.name, `${pl.desc.replace(/\.$/, '')}.${effect}`, () => {
    const isNew = !state.places.includes(pl.id);
    if (!E.visitPlace(state, pl.id)) return;
    blip(260);
    if (isNew) { say(`Werk ${pl.name} eröffnet! Produktion und Nachfrage steigen.`, true, 7); scene.burst(40); }
  });
  cards.push(() => {
    const has = state.places.includes(pl.id);
    p.el.classList.toggle('far', !has);
    p.el.setAttribute('aria-pressed', state.place === pl.id);
    p.el.disabled = !has && state.money < pl.cost;
    p.cost.textContent = state.place === pl.id ? 'Du bist hier' : has ? 'Hinreisen' : eur(pl.cost);
  });
}

// Marktanteile: Balken und Übernahmen
const shareBars = [{ id: null, colour: '' }, ...RIVALS].map((r) => {
  const el = document.createElement('div');
  if (r.colour) el.style.background = r.colour;
  $('shares').append(el);
  return { el, id: r.id };
});
for (const r of RIVALS) {
  const c = addCard($('market').querySelector('.list'), r.name, '', () => {
    if (E.takeOver(state, r.id)) { blip(260); say(`${r.name} gehört jetzt dir. Die Belegschaft lernt das Mischen.`, true, 7); }
  });
  const key = document.createElement('span');
  key.className = 'key';
  key.style.background = r.colour;
  c.el.querySelector('b').prepend(key);
  cards.push(() => {
    const can = E.canTakeOver(state, r.id);
    c.el.disabled = can !== 'ja';
    c.n.textContent = can === 'weg' ? '' : pct(state.rivals[r.id]);
    c.cost.textContent = can === 'weg' ? 'Übernommen' : eur(r.cost);
    c.d.textContent = `${r.desc}. ${{ weg: 'Produziert jetzt für dich.', anteil: 'Übernahme erst, wenn du mehr Marktanteil hast.', geld: 'Käuflich, sobald die Kasse reicht.' }[can] ?? 'Übernahme möglich.'}`;
  });
}

// ---------- Meldungen und Ton ----------
let tickerLeft = 0;
function say(text, hot = false, seconds = 5) {
  $('ticker').textContent = text;
  $('ticker').classList.toggle('hot', hot);
  tickerLeft = seconds;
}

let audio = null;
function blip(freq) {
  if (!audio) return;
  const o = audio.createOscillator();
  const g = audio.createGain();
  const t = audio.currentTime;
  o.frequency.setValueAtTime(freq, t);
  o.frequency.exponentialRampToValueAtTime(freq * 2.2, t + 0.07);
  g.gain.setValueAtTime(0.12, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + 0.12);
  o.connect(g).connect(audio.destination);
  o.start(t);
  o.stop(t + 0.13);
}

function ask(title, text, yes, no, onYes) {
  const d = $('dialog');
  d.querySelector('h2').textContent = title;
  d.querySelector('p').textContent = text;
  $('dlgYes').textContent = yes;
  $('dlgNo').textContent = no || '';
  $('dlgNo').hidden = !no;
  d.returnValue = '';
  d.onclose = () => { if (d.returnValue === 'yes') onYes?.(); };
  if (!d.open) d.showModal();
}

// ---------- Bedienung ----------
function fill() {
  const n = E.fillByHand(state);
  if (n > 0) {
    scene.pop(`+${num(n)}`);
    scene.burst(1);
    blip(420 + Math.random() * 120);
    scene.squeeze();
  } else say('Das Lager ist voll. Erst verkaufen, dann abfüllen.');
  render();
}
$('fill').onclick = fill;
$('fill').onkeydown = (e) => { if (e.repeat) e.preventDefault(); }; // Dauerdruck auf Enter wäre ein Gratis-Autoklicker

// Angetipptes Gebäude: kleine Tafel mit Ausbau direkt auf der Karte
let chosen = null;
function pick(id) {
  const u = UPGRADES.find((x) => x.id === id);
  if (u) { say(`${u.name}: ${u.desc}.`); scene.show(id); return; }
  chosen = ITEMS.find((x) => x.id === id) ?? null;
  if (chosen) showTab(PRODUCERS.includes(chosen) ? 'produce' : 'sell');
  if (id === 'office') say(`${state.company}: ${num(Math.floor(state.sold))} Flaschen verkauft.`);
  scene.select(chosen?.id);
  render();
}
const upgradeFor = (item) => UPGRADES.find((u) => u.mul?.['item:' + item.id]);
$('inspectClose').onclick = () => { pick(null); $('fill').focus({ preventScroll: true }); };
$('inspectBuy').onclick = () => { buyItem(chosen); render(); };
$('inspectUp').onclick = () => buyUpgrade(upgradeFor(chosen));
const zoom = (f) => { const z = scene.zoomBy(f); $('zoomOut').hidden = z <= 1; $('zoomIn').disabled = z >= 3; };
$('zoomIn').onclick = () => zoom(1.5);
$('zoomOut').onclick = () => { zoom(1 / 1.5); if ($('zoomOut').hidden) $('zoomIn').focus({ preventScroll: true }); };

$('company').oninput = (e) => { state.company = e.target.value; };
$('company').onchange = (e) => { if (!e.target.value.trim()) e.target.value = state.company = E.newGame().company; };
$('mix').oninput = (e) => { state.mix = +e.target.value; render(); };
$('price').oninput = (e) => { state.price = +e.target.value; render(); };
$('ad').onclick = () => { if (E.startAd(state)) { say('Der Werbespot läuft. Doppelte Nachfrage!'); blip(300); } render(); };
$('counterBtn').onclick = () => {
  const rival = RIVALS.find((r) => r.id === state.attack?.rival);
  if (E.counter(state)) { say(`${rival.name} zieht sich zurück. Einige Kunden bleiben bei dir.`); blip(300); }
  render();
};
$('orderBtn').onclick = () => { if (E.acceptOrder(state)) say('Bestellung angenommen. Der übrige Verkauf pausiert, bis sie gepackt ist.'); render(); };
for (const b of document.querySelectorAll('[data-amount]')) {
  b.onclick = () => {
    buyAmount = b.dataset.amount === 'max' ? 'max' : +b.dataset.amount;
    for (const x of document.querySelectorAll('[data-amount]')) x.setAttribute('aria-pressed', x === b);
    render();
  };
}
function showTab(tab) {
  const shop = document.querySelector('.shop');
  if (shop.dataset.show === tab) return;
  shop.dataset.show = tab;
  shop.scrollTop = 0;
  for (const x of document.querySelectorAll('[data-tab]')) x.setAttribute('aria-pressed', x.dataset.tab === tab);
  // Am Handy scrollt die ganze Seite: neue Liste von oben zeigen
  const above = shop.getBoundingClientRect().top - document.querySelector('nav').getBoundingClientRect().bottom;
  if (above < 0) scrollBy(0, above);
}
$('tip').onclick = () => {
  showTab(TIPS[advice.need][0]);
  document.querySelector('.item.tip')?.scrollIntoView({ block: 'nearest', behavior: reduced ? 'auto' : 'smooth' });
};
for (const b of document.querySelectorAll('[data-tab]')) b.onclick = () => showTab(b.dataset.tab);
$('sound').onclick = () => {
  if (audio) { audio.close(); audio = null; } else { try { audio = new AudioContext(); } catch { /* ohne Ton spielbar */ } }
  $('sound').setAttribute('aria-pressed', !!audio);
  $('sound').textContent = audio ? 'Ton ausschalten' : 'Ton einschalten';
  blip(440);
};
$('ipoBtn').onclick = () => {
  const gain = E.stocksOnOffer(state);
  ask('An die Börse?', `Du bekommst ${num(gain)} Aktien. Dafür beginnst du wieder am Klapptisch: Geld, Maschinen, Sorten und Standorte sind weg. Ziele und Aktien bleiben.`, 'Börsengang', 'Noch nicht', () => {
    const next = E.goPublic(state);
    if (!next) return;
    state = next;
    pick(null);
    save();
    showTab('produce');
    syncInputs();
    render();
    scene.burst(50);
    say('Die Glocke läutet. Zurück an den Klapptisch, aber mit Aktionären.', true, 8);
  });
};
$('reset').onclick = () => ask('Firma auflösen?', 'Geld, Maschinen, Aktien und Fortschritt gehen verloren. Das lässt sich nicht rückgängig machen.', 'Auflösen', 'Weitermachen', () => {
  state = E.newGame();
  pick(null);
  showTab('produce');
  save();
  syncInputs();
  render();
});

// ---------- Anzeige ----------
let artSeason = -1;
const set = (id, text) => { const el = $(id); if (el.textContent !== text) el.textContent = text; };
const bar = (id, part) => { $(id).style.transform = `scaleX(${Math.min(1, Math.max(0, part || 0))})`; };

function syncInputs() {
  $('company').value = state.company;
  $('mix').value = state.mix;
  $('price').value = state.price;
}

function render() {
  const s = state;
  const prod = E.production(s);
  const dem = E.demand(s);
  set('money', eur(s.money));
  set('rate', eur(E.profitRate(s)));
  const room = E.storage(s);
  set('stock', room < 1e5 ? `${num(Math.floor(s.stock + 1e-6))} / ${num(room)}` : `${NF[0].format(Math.min(100, s.stock / room * 100))} % voll`);
  set('fillInfo', `+${num(E.clickYield(s))}`);

  set('season', E.season(s).name);
  bar('seasonBar', E.seasonProgress(s));

  set('mixOut', `${s.mix} % Cola, ${100 - s.mix} % Orange`);
  $('tasteZone').hidden = !E.hasFlag(s, 'showTaste');
  $('tasteZone').style.left = `${s.taste}%`;
  $('price').max = Math.max(3.5, Math.ceil(E.worth(s) * 2.5));
  if (document.activeElement !== $('price')) $('price').value = s.price;
  const m = E.margin(s);
  set('priceOut', `${NF[2].format(s.price)} €, davon ${NF[2].format(m)} € Gewinn`);

  set('prod', perSec(prod));
  set('dem', perSec(dem));
  const need = E.bottleneck(s);
  const list = { produce: PRODUCERS, sell: CHANNELS }[need];
  advice = { need, item: list ? E.bestBuy(s, list) : null };
  set('tipText', prod ? TIPS[need][1] : 'Fülle Flaschen ab, bis es für den Einkochtopf reicht.');

  const cost = E.adCost(s);
  $('ad').disabled = s.adCooldown > 0 || s.money < cost;
  set('ad', s.adLeft > 0 ? `Läuft noch ${Math.ceil(s.adLeft)} s` : s.adCooldown > 0 ? `Pause: ${Math.ceil(s.adCooldown)} s` : `Werbespot: ${eur(cost)}`);
  set('adInfo', `${s.upgrades.includes('jingle') ? 'Verdreifacht' : 'Verdoppelt'} ${E.AD_SECONDS} Sekunden lang die Nachfrage.`);

  $('order').hidden = !s.order;
  if (s.order) {
    const o = s.order;
    set('orderTitle', `${o.buyer} bestellt ${num(o.amount)} Flaschen.`);
    set('orderText', o.accepted ? `Verpackt: ${num(Math.floor(o.filled))}. Noch ${Math.ceil(o.left)} s.` : `${NF[2].format(o.price)} € pro Stück, noch\u00a0${Math.ceil(o.left)}\u00a0s.`);
    bar('orderBar', o.accepted ? o.filled / o.amount : o.left / E.ORDER_SECONDS);
    $('orderBtn').disabled = o.accepted;
    set('orderBtn', o.accepted ? 'Wird gepackt' : 'Annehmen');
  }

  $('attack').hidden = !s.attack;
  if (s.attack) {
    const a = ATTACKS.find((x) => x.id === s.attack.type);
    const price = E.counterCost(s);
    set('attackName', RIVALS.find((r) => r.id === s.attack.rival).name);
    set('attackText', a.text);
    bar('attackBar', s.attack.left / a.seconds);
    set('counterBtn', `Kontern: ${eur(price)}`);
    $('counterBtn').disabled = s.money < price;
  }

  $('flavours').hidden = !E.owned(s, 'kiosk') && s.flavours.length < 2;
  $('places').hidden = !E.owned(s, 'halle') && s.places.length < 2 && !s.stocks;
  const gain = E.stocksOnOffer(s);
  $('ipoBtn').disabled = !gain;
  set('ipoBtn', gain ? `${num(gain)} Aktien ausgeben` : 'Noch nicht möglich');
  set('ipoText', `${s.stocks ? `Du hältst ${num(s.stocks)} Aktien: Produktion und Nachfrage +${num(s.stocks * E.STOCK_BONUS * 100)} %. ` : ''}Ein Börsengang startet die Firma neu und bringt Aktien, die Produktion und Nachfrage dauerhaft um je ${E.STOCK_BONUS * 100} % steigern.${gain ? '' : ` Möglich ab ${eur(E.IPO_FROM)} Gewinn.`}`);

  $('market').hidden = !s.rivals;
  if (s.rivals) {
    for (const b of shareBars) {
      const share = b.id ? s.rivals[b.id] ?? 0 : s.share;
      b.el.hidden = share <= 0;
      b.el.style.width = `${share * 100}%`;
      const label = b.id ? (share > 0.08 ? pct(share) : '') : `Du ${pct(share)}`;
      if (b.el.textContent !== label) b.el.textContent = label;
    }
  }

  const g = GOALS[s.goal];
  const v = g ? E.goalValue(s, g.metric) : 1;
  set('goalText', g ? g.text : 'Alle Ziele erreicht. Du bist Spezi-Baron.');
  set('goalInfo', g ? `${num(Math.floor(v))} von ${num(g.target)}` : '');
  bar('goalBar', g ? v / g.target : 1);

  set('totals', `${num(Math.floor(s.sold))} Flaschen verkauft, ${eur(s.earned)} verdient.${storageOk ? '' : ' Achtung: Dieser Browser speichert den Spielstand nicht.'}`);
  nextUpgrades = UPGRADES.filter((u) => !s.upgrades.includes(u.id)).slice(0, 6);
  for (const update of cards) update();

  // Punkt am Reiter: dort wartet etwas Einmaliges, das jetzt geht
  const mark = (tab, on) => document.querySelector(`[data-tab=${tab}]`).classList.toggle('new', on);
  mark('improve', nextUpgrades.some((u) => s.money >= u.cost));
  mark('run', !$('flavours').hidden && FLAVOURS.some((f) => !s.flavours.includes(f.id) && s.money >= f.cost));
  mark('firm', RIVALS.some((r) => E.canTakeOver(s, r.id) === 'ja') || (!$('places').hidden && PLACES.some((p) => !s.places.includes(p.id) && s.money >= p.cost)));

  $('inspect').hidden = !chosen;
  if (chosen) {
    const n = amountFor(chosen.id);
    const own = E.owned(s, chosen.id);
    const next = E.nextMilestone(s, chosen.id);
    const cost = E.priceOf(s, chosen.id, n);
    const u = upgradeFor(chosen);
    set('inspectName', chosen.name + (own ? ` ${own}` : ''));
    set('inspectText', own ? `Zusammen +${num(own * E.unitRate(s, chosen), 1)} ${PRODUCERS.includes(chosen) ? 'Flaschen' : 'Verkäufe'} pro s.${next ? ` Noch ${next - own} bis zur Verdopplung.` : ''}` : `${chosen.desc}.`);
    set('inspectBuy', `${own ? 'Ausbauen' : 'Bauen'}${n > 1 ? ` ${n}×` : ''}: ${eur(cost)}`);
    $('inspectBuy').disabled = s.money < cost;
    $('inspectUp').hidden = !own || !u || s.upgrades.includes(u.id);
    if (u) set('inspectUp', `${u.name}: ${eur(u.cost)}`);
    $('inspectUp').disabled = !u || s.money < u.cost;
  }
  scene.sync(s, new Set([PRODUCERS, CHANNELS].flatMap((x) => E.known(s, x)).map((x) => x.id)), advice.item?.id);
  const now = SEASONS.indexOf(E.season(s));
  if (now !== artSeason) paintArt(artSeason = now);
}

// ---------- Ablauf ----------
let last = performance.now();
let renderIn = 0;
let saveIn = 5;
let reviewIn = 6;

function handle(news) {
  for (const n of news) {
    if (n.type === 'goal') {
      say(`Ziel erreicht! Prämie: ${eur(n.reward)}`, true, 6);
      blip(520);
      scene.burst(24);
      if (n.last) ask('Spezi-Baron!', `${state.company} hat jedes Ziel erreicht, vom Klapptisch über den Mond bis an die Börse. Mit jedem Börsengang geht es schneller.`, 'Weiter abfüllen');
    } else if (n.type === 'delivered') say(`${n.text} Gewinn: ${eur(n.reward)}`, true);
    else say(n.text, n.type === 'event' || n.type === 'attack', n.type === 'event' ? 8 : 5);
  }
}

function welcomeBack(seconds) {
  if (!(seconds > 60)) return;
  const r = E.applyOffline(state, seconds);
  if (r.profit >= 1) ask('Willkommen zurück', `In deiner Abwesenheit wurden ${num(r.bottles)} Flaschen verkauft. Gewinn: ${eur(r.profit)}.`, 'Kassieren');
}

function frame(now) {
  const elapsed = Math.max(0, (now - last) / 1000);
  last = now;
  if (elapsed > 60) welcomeBack(elapsed); // Tab war im Hintergrund oder Rechner im Schlaf
  else for (let left = elapsed; left > 0; left -= 0.25) handle(E.tick(state, Math.min(left, 0.25)));

  const dt = Math.min(elapsed, 0.1);
  scene.animate(state, dt, now / 1000);
  if (tickerLeft > 0 && (tickerLeft -= dt) <= 0) $('ticker').textContent = '';
  if ((reviewIn -= dt) <= 0) { reviewIn = 14 + Math.random() * 10; if (state.sold > 5) scene.say(E.review(state)); }
  if ((renderIn -= dt) <= 0) { renderIn = 0.1; render(); }
  if ((saveIn -= dt) <= 0) { saveIn = 5; save(); }
  requestAnimationFrame(frame);
}

addEventListener('pagehide', save);
document.addEventListener('visibilitychange', () => { if (document.hidden) save(); });

syncInputs();
render();
if (saved) welcomeBack((Date.now() - saved.savedAt) / 1000);
else say('Der Klapptisch steht. Zeit für die erste Flasche.', false, 8);
requestAnimationFrame(frame);
