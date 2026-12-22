// Oberfläche: verbindet Spiellogik, Szene und Bedienelemente.
import * as E from './economy.js';
import { PRODUCERS, CHANNELS, UPGRADES, GOALS, RIVALS, ATTACKS } from './data.js';
import { createScene } from './scene.js';

const SAVE_KEY = 'spezi-tycoon';
const $ = (id) => document.getElementById(id);
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

// ---------- Zahlen ----------
const UNITS = [[1e12, 'Bio.'], [1e9, 'Mrd.'], [1e6, 'Mio.']];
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
const scene = createScene($('scene'), reduced);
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

for (const [list, box, unit] of [[PRODUCERS, 'produce', 'Flaschen'], [CHANNELS, 'sell', 'Verkäufe']]) {
  list.forEach((item, i) => {
    const c = addCard($(box).querySelector('.list'), item.name, '', () => {
      if (E.buy(state, item.id, amountFor(item.id))) blip(220);
    });
    c.d.textContent = `+${num(item.rate, 1)} ${unit} pro s. ${item.desc}`;
    cards.push(() => {
      const n = amountFor(item.id);
      const cost = E.priceOf(state, item.id, n);
      // Nur bis zur nächsten unbekannten Stufe zeigen, damit es etwas zu entdecken gibt.
      c.el.hidden = i > 1 && !E.owned(state, item.id) && !E.owned(state, list[i - 1].id) && !E.owned(state, list[i - 2].id);
      c.n.textContent = E.owned(state, item.id) || '';
      c.cost.textContent = (n > 1 ? `${n}× ` : '') + eur(cost);
      c.el.disabled = state.money < cost;
    });
  });
}
for (const u of UPGRADES) {
  const c = addCard($('improve').querySelector('.list'), u.name, u.desc, () => {
    if (E.buyUpgrade(state, u.id)) { blip(330); say(`${u.name} eingeführt.`); }
  });
  c.cost.textContent = eur(u.cost);
  c.n.remove();
  c.el.style.gridTemplateColumns = 'minmax(0,1fr) auto';
  c.d.style.gridRow = 2;
  c.cost.style.gridRow = '1 / 3';
  c.cost.style.gridColumn = 2;
  cards.push(() => {
    const next = UPGRADES.filter((x) => !state.upgrades.includes(x.id)).slice(0, 5);
    c.el.hidden = !next.includes(u);
    c.el.disabled = state.money < u.cost;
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
    blip(420 + Math.random() * 120);
    if (!reduced) scene.hero.animate([{ transform: 'none' }, { transform: 'scale(1.07,.93)' }, { transform: 'scale(.97,1.04)' }, { transform: 'none' }], 200);
  } else say('Das Lager ist voll. Erst verkaufen, dann abfüllen.');
  render();
}
$('fill').onclick = fill;
$('fill').onkeydown = (e) => { if (e.repeat) e.preventDefault(); }; // Dauerdruck auf Enter wäre ein Gratis-Autoklicker
scene.hero.addEventListener('pointerdown', fill);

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
$('orderBtn').onclick = () => { E.acceptOrder(state); render(); };
for (const b of document.querySelectorAll('[data-amount]')) {
  b.onclick = () => {
    buyAmount = b.dataset.amount === 'max' ? 'max' : +b.dataset.amount;
    for (const x of document.querySelectorAll('[data-amount]')) x.setAttribute('aria-pressed', x === b);
    render();
  };
}
function showTab(tab) {
  document.querySelector('.shop').dataset.show = tab;
  for (const x of document.querySelectorAll('[data-tab]')) x.setAttribute('aria-pressed', x.dataset.tab === tab);
}
for (const b of document.querySelectorAll('[data-tab]')) b.onclick = () => showTab(b.dataset.tab);
$('sound').onclick = () => {
  if (audio) { audio.close(); audio = null; } else { try { audio = new AudioContext(); } catch { /* ohne Ton spielbar */ } }
  $('sound').setAttribute('aria-pressed', !!audio);
  $('sound').textContent = audio ? 'Ton ausschalten' : 'Ton einschalten';
  blip(440);
};
$('reset').onclick = () => ask('Firma auflösen?', 'Geld, Maschinen und Fortschritt gehen verloren. Das lässt sich nicht rückgängig machen.', 'Auflösen', 'Weitermachen', () => {
  state = E.newGame();
  showTab('produce');
  save();
  syncInputs();
  render();
});

// ---------- Anzeige ----------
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
  set('stock', `${num(Math.floor(s.stock + 1e-6))} / ${num(E.storage(s))}`);
  set('fillInfo', `+${num(E.clickYield(s))}`);

  set('season', E.season(s).name);
  bar('seasonBar', E.seasonProgress(s));

  set('mixOut', `${s.mix} % Cola, ${100 - s.mix} % Orange`);
  $('tasteZone').hidden = !E.hasFlag(s, 'showTaste');
  $('tasteZone').style.left = `${s.taste}%`;
  const m = E.margin(s);
  set('priceOut', `${NF[2].format(s.price)} €, davon ${NF[2].format(m)} € Gewinn`);

  const top = Math.max(prod, dem, 0.1);
  set('prod', perSec(prod));
  set('dem', perSec(dem));
  bar('prodBar', prod / top);
  bar('demBar', dem / top);

  const cost = E.adCost(s);
  $('ad').disabled = s.adCooldown > 0 || s.money < cost;
  set('ad', s.adLeft > 0 ? `Läuft noch ${Math.ceil(s.adLeft)} s` : s.adCooldown > 0 ? `Pause: ${Math.ceil(s.adCooldown)} s` : `Werbespot: ${eur(cost)}`);
  set('adInfo', `Verdoppelt ${E.AD_SECONDS} Sekunden lang die Nachfrage.`);

  $('order').hidden = !s.order;
  if (s.order) {
    const o = s.order;
    set('orderTitle', `${o.buyer} bestellt ${num(o.amount)} Flaschen.`);
    set('orderText', o.accepted ? `Verpackt: ${num(Math.floor(o.filled))}. Noch ${Math.ceil(o.left)} s.` : `${NF[2].format(o.price)} € pro Stück, Lieferfrist noch ${Math.ceil(o.left)} s. Der übrige Verkauf pausiert solange.`);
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

  $('market').hidden = $('marketTab').hidden = !s.rivals;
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
  set('goalInfo', g ? `${num(Math.floor(v))} von ${num(g.target)}, Prämie ${eur(g.reward)}` : 'Der Betrieb läuft weiter, solange du magst.');
  bar('goalBar', g ? v / g.target : 1);

  set('totals', `${num(Math.floor(s.sold))} Flaschen verkauft, ${eur(s.earned)} verdient.${storageOk ? '' : ' Achtung: Dieser Browser speichert den Spielstand nicht.'}`);
  for (const update of cards) update();
  scene.sync(s);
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
      if (n.last) ask('Spezi-Baron!', `${state.company} hat 25 Millionen Flaschen verkauft und die gesamte Konkurrenz geschluckt. Das Kartellamt lässt grüßen.`, 'Weiter abfüllen');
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
  if ((reviewIn -= dt) <= 0) { reviewIn = 7 + Math.random() * 5; if (state.sold > 5) scene.say(E.review(state)); }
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
