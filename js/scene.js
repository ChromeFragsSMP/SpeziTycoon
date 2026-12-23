// Das Firmengelände von schräg oben. Bekommt den Spielstand und zeigt, was davon zu sehen ist.
import { production, owned, season } from './economy.js';
import { SEASONS, RIVALS, ATTACKS, FLAVOURS, PRODUCERS, CHANNELS, UPGRADES } from './data.js';
import { at, poly, line, cyl, stand, person, mix, onLeft, flat } from './iso.js';
import { BUILDINGS, EXTRAS, AT_OFFICE, AT_HERO, OFFICE, office, LANDS, MARK, truck } from './buildings.js';
import { BACKDROPS, backdropSvg, skyDefs } from './backdrops.js';

// Der Ausschnitt, der immer ganz zu sehen ist. Größere Fenster zeigen ringsum mehr Landschaft.
const VIEW = { x: -60, y: -80, w: 1620, h: 870 };
const CENTER = [750, 400];
const HERO = { x: 0, y: -1.9 };
const LEVELS = [1, 5, 10, 25, 50, 100]; // Stückzahlen, ab denen ein Gebäude wächst
const GRASS = ['#a9b84a', '#93a93c', '#c8923f', '#f3e8de'];
const LEAVES = ['#7f9a34', '#6f8c30', '#c0561f', '#c9d2bd'];
const SVG_NS = 'http://www.w3.org/2000/svg';

const place = (x, y) => { const [a, b] = at(x, y); return [CENTER[0] + a, CENTER[1] + b]; };
const levelOf = (n) => LEVELS.filter((l) => n >= l).length;
const ITEM_IDS = [...PRODUCERS, ...CHANNELS].map((i) => i.id);
const upgradeOf = Object.fromEntries(UPGRADES.flatMap((u) => Object.keys(u.mul || {}).filter((k) => k.startsWith('item:')).map((k) => [k.slice(5), u.id])));

/** Wohin der Blick geht, wenn eine Verbesserung gekauft wurde. */
export function spotOf(id) {
  if (BUILDINGS[id] || EXTRAS[id]) return id;
  if (AT_OFFICE.includes(id)) return 'office';
  if (AT_HERO.includes(id)) return 'hero';
  return Object.keys(upgradeOf).find((item) => upgradeOf[item] === id) ?? 'office';
}

const BOTTLE = `<symbol id="b" viewBox="0 0 60 200" overflow="visible">
  <path d="M22 14h16v40c0 18 18 24 18 48v82c0 9-5 14-13 14H17c-8 0-13-5-13-14v-82c0-24 18-30 18-48z" fill="#7a3415"/>
  <path d="M38 14v40c0 18 18 24 18 48v82c0 9-5 14-13 14h-8c8 0 11-5 11-14v-80c0-24-16-30-16-50V14z" fill="#4c1b0c"/>
  <path d="M13 104c0-14 8-22 12-32" stroke="#e89a55" stroke-width="4" fill="none" stroke-linecap="round"/>
  <rect x="4" y="112" width="52" height="56" fill="var(--l3)"/><path d="M4 140q13-14 26 0t26 0v18q-13 14-26 0t-26 0z" fill="var(--l1)"/><path d="M4 150q13-14 26 0t26 0v18H4z" fill="var(--l2)"/>
  <rect x="18" y="4" width="24" height="13" rx="3" fill="#ffd23f"/><path d="M34 4h5a3 3 0 0 1 3 3v7a3 3 0 0 1-3 3h-5z" fill="#d99a12"/></symbol>`;

/** Postkarten der Standorte und die Flasche als Vorlage für alle Bilder der Seite. */
export function createArt(svg) {
  svg.innerHTML = `<defs>${skyDefs()}${BOTTLE}${backdropSvg()}</defs>`;
  const colours = [ // Himmel oben, Himmel unten, fern, mittel, nah
    ['#ffb03a', '#ffe3a1', '#e9a552', '#9fae3f', '#7f9636'], ['#ff9a1f', '#ffdc7a', '#ec9a3c', '#8ea53a', '#6f8c30'],
    ['#e9772a', '#ffc879', '#cf7a3d', '#b87428', '#96601f'], ['#c9907c', '#ffe6cf', '#e8c9b8', '#f4e7dc', '#fff6ec'],
  ];
  return (now) => {
    for (let i = 0; i < 5; i++) {
      for (const el of svg.querySelectorAll('.f' + i)) {
        const id = el.closest('[data-place]')?.dataset.place ?? el.parentNode.id.slice(4);
        el.setAttribute(i < 2 ? 'stop-color' : 'fill', BACKDROPS[id].palette?.[i] ?? colours[now][i]);
      }
    }
  };
}

// Freie Flächen für Bäume, Häuser oder Krater, einmal ausgewürfelt und dann immer gleich.
function wildSpots() {
  const taken = [...Object.values(BUILDINGS).map((b) => [b.x, b.y, 3.5]), ...Object.values(EXTRAS).map((e) => [e.x, e.y, 1.9]), [OFFICE.x, OFFICE.y, 3.4], [MARK.x, MARK.y, 5.2], [EXTRAS.bio.x, EXTRAS.bio.y, 3.2]];
  const spots = [];
  let seed = 7;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let gx = -60; gx < 62; gx += 2.7) {
    for (let gy = -56; gy < 58; gy += 2.7) {
      const x = gx + rnd() * 1.6, y = gy + rnd() * 1.6, size = 0.75 + rnd() * 0.5, lucky = rnd() < 0.5;
      const [sx, sy] = place(x, y);
      if (sx < -420 || sx > 1920 || sy < -520 || sy > 1260 || !lucky) continue;
      if ((y > -3.4 && y < 3.4) || (y > 6.4 && y < 9.6)) continue;
      if (taken.some(([a, b, r]) => Math.abs(a - x) < r && Math.abs(b - y) < r)) continue;
      // Hohes direkt vor einem Betrieb würde ihn verdecken.
      const blocks = taken.some(([a, b]) => { const d = x + y - a - b; return d > 0 && d < 11 && Math.abs(x - y - a + b) < 5.5; });
      spots.push({ x, y, size, blocks });
    }
  }
  return spots;
}

export function createScene(svg, wrap, reduced, { onPick, onHero }) {
  const spots = wildSpots();
  // Drei Ebenen: hinter dem Förderband, zwischen Band und Straße, vor der Straße. Darin nach Tiefe sortiert.
  const things = [
    ...ITEM_IDS.map((id) => ({ id, ...BUILDINGS[id], kind: 'plot' })),
    ...Object.entries(EXTRAS).map(([id, e]) => ({ id, ...e, kind: 'extra' })),
    { id: 'office', ...OFFICE, kind: 'office' }, { id: 'mark', ...MARK, kind: 'mark' },
    ...spots.map((s, i) => ({ id: 'wild' + i, ...s, kind: 'wild', i })),
  ].sort((a, b) => a.x + a.y - b.x - b.y);
  const layer = (from, to) => things.filter((t) => t.y >= from && t.y < to)
    .map((t) => `<g class="thing ${t.kind}" data-id="${t.id}" transform="translate(${place(t.x, t.y).map((n) => n.toFixed(1)).join(' ')})">${t.kind === 'plot' ? '<g class="lot"></g>' : ''}<g class="body"></g></g>`).join('');
  const strip = (y1, y2, fill, z = 0) => poly(fill, [-75, y1, z], [75, y1, z], [75, y2, z], [-75, y2, z]);
  const [hx, hy] = place(HERO.x, HERO.y);

  svg.innerHTML = `<rect class="ground" x="-1500" y="-1500" width="4500" height="4000"/>
  <g transform="translate(${CENTER})">
    <g class="patches" opacity=".5">${Array.from({ length: 26 }, (_, i) => { const [x, y] = at((i * 17.3) % 70 - 35, (i * 29.9) % 66 - 33); return `<ellipse cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" rx="${70 + (i % 5) * 26}" ry="${30 + (i % 5) * 11}"/>`; }).join('')}</g>
    <g class="water">${poly('#e8cf9c', [17.2, 3.6, 0], [80, 3.6, 0], [80, 80, 0], [17.2, 80, 0])}${poly('#5d8f97', [18, 4.4, 0], [80, 4.4, 0], [80, 80, 0], [18, 80, 0])}${Array.from({ length: 16 }, (_, i) => line('#8fb9b4', 3, [20 + (i * 7) % 19, 6 + (i * 5) % 23, 0], [21.6 + (i * 7) % 19, 6 + (i * 5) % 23, 0])).join('')}</g>
    ${strip(-3, 3, '#dcb884')}${strip(-3, -2.85, '#c49a66')}${strip(2.85, 3, '#c49a66')}
    ${strip(6.9, 9, '#8f7567')}${strip(6.8, 6.95, '#e3cba6')}${strip(8.95, 9.1, '#e3cba6')}
    <path d="M${at(-75, 7.95).join(' ')}L${at(75, 7.95).join(' ')}" stroke="#fff3d9" stroke-width="3" stroke-dasharray="26 30"/>
  </g>
  <g>${layer(-99, -0.6)}</g>
  <g class="tanks" transform="translate(${place(2.8, -4.4)})">${cyl(-0.9, 0, 0, 0.75, 0.25, '#57251a')}${cyl(-0.9, 0, 0.25, 0.8, 2.5, '#f1e2cd')}${cyl(0.95, 0, 0, 0.75, 0.25, '#57251a')}${cyl(0.95, 0, 0.25, 0.8, 2.5, '#f1e2cd')}
    ${[[-0.9, 'cola', '#8a3a1c'], [0.95, 'orange', '#ff9d1f']].map(([x, n, c]) => stand(x, 0, 0.6, `<rect x="-9" y="-42" width="14" height="50" rx="5" fill="#3b1610"/><rect class="lv-${n}" x="-7" width="10" fill="${c}"/>`)).join('')}
    ${line('#8a4a35', 6, [-0.9, 0, 2.8], [-0.9, 0, 3.3], [0.95, 0, 3.3], [0.95, 0, 2.8])}${line('#8a4a35', 6, [0, 0, 3.3], [0, 1.6, 3.3], [-2, 2.2, 3.3])}</g>
  <g class="thing" data-id="hero" transform="translate(${hx} ${hy})"><g class="body">${cyl(0, 0, 0, 1.05, 0.3, '#a83a22', '#fff0d2')}<use href="#b" x="-33" y="-226" width="66" height="220"/>
    <g class="plain"><path d="M-28.600-102h57.200v61h-57.200z" fill="var(--l3)"/><path d="M-28.600-80h57.200v17h-57.200z" fill="var(--l2)"/></g><path class="crown" d="M-19-216l-7-30 14 11 12-19 12 19 14-11-7 30z" fill="#ffd23f" stroke="#b8860b" stroke-width="2.500"/></g></g>
  <g transform="translate(${CENTER})">
    ${onLeft(0.42, -75, 0, 150, 0.32, '#3b1610')}${flat(-75, -0.42, 0.32, 150, 0.84, '#57251a')}${flat(-75, -0.42, 0.33, 150, 0.12, '#8a4a35')}
    <path class="rollers" d="M${at(-75, 0.42, 0.16).join(' ')}L${at(75, 0.42, 0.16).join(' ')}" stroke="#f1e2cd" stroke-width="5" stroke-linecap="round" stroke-dasharray="0 40"/></g>
  <g class="bottles">${'<use href="#b" width="14" height="46"/>'.repeat(44)}</g>
  <g>${layer(-0.6, 7.4)}</g>
  <g class="walkers">${['#6d8a2c', '#d3202f', '#8a4a35', '#ffd23f', '#4a7fa3', '#f7941d', '#5f8f7c', '#9c5f8a'].map((c, i) => `<g>${person(0, 0, c, ['#3b1610', '#c98a2b', '#f1e2cd', '#57251a'][i % 4])}</g>`).join('')}</g>
  <g class="trucks">${['#d3202f', '#f7941d', '#5f8f7c', '#d3202f'].map((c) => `<g>${truck(c)}</g>`).join('')}</g>
  <g>${layer(7.4, 99)}</g>
  <g class="blimp"><ellipse class="blimpShade" cy="150" rx="90" ry="26" fill="#3b1610" opacity=".18"/><path d="M-78 0l-34-22v52z" fill="#fff3d9"/><path d="M-24 30h48l-7 17h-34z" fill="#3b1610"/><ellipse class="hull" rx="108" ry="35"/><path d="M-106 6a108 35 0 0 0 212 0q-106 22-212 0z" fill="#3b1610" opacity=".25"/><text y="7" text-anchor="middle" font-size="22" font-weight="700" fill="#fff"></text></g>
  <g class="snow" fill="#fff">${Array.from({ length: 110 }, (_, i) => `<circle cx="${(i * 263) % 2300 - 400}" cy="${(i * 97) % 1500 - 400}" r="${2.5 + (i % 3)}"/>`).join('')}</g>
  <g class="labels">${ITEM_IDS.map((id) => `<g data-label="${id}"><rect height="24" y="-12" rx="12"/><text y="5" text-anchor="middle" font-size="14" font-weight="700"></text></g>`).join('')}</g>
  <g class="caps"></g><g class="pops"></g>
  <g class="talk"><rect rx="10" height="32" fill="#fff"/><path d="M0 0l9 14 11-14z" fill="#fff"/><text font-size="15" font-weight="600" fill="#3b1610" x="12" y="21"></text></g>`;

  const $ = (q) => svg.querySelector(q);
  const nodes = Object.fromEntries([...svg.querySelectorAll('.thing')].map((g) => [g.dataset.id, { g, body: g.querySelector('.body'), lot: g.querySelector('.lot'), key: null }]));
  const labels = Object.fromEntries([...svg.querySelectorAll('[data-label]')].map((g) => [g.dataset.label, { g, rect: g.querySelector('rect'), text: g.querySelector('text') }]));
  const bottles = [...svg.querySelectorAll('.bottles use')];
  const walkers = [...$('.walkers').children];
  const trucks = [...$('.trucks').children];
  const flakes = [...$('.snow').children];
  const talk = $('.talk');
  talk.style.display = 'none';
  $('.blimp').style.display = 'none';
  let offset = 0;
  let talkLeft = 0;
  let talkers = ['stand'];
  let look = '';
  let snowing = false;
  let first = true;
  let scale = 1;
  let zoom = 1;
  let hovered = null;
  let selected = null;

  // ---------- Ausschnitt, Zoom, Verschieben ----------
  function fit(focusX = 0.5, focusY = 0.5) {
    const W = wrap.clientWidth, H = wrap.clientHeight;
    if (!W || !H) return;
    // Auf schmalen Bildschirmen bleibt die Karte breiter als das Fenster und lässt sich wischen.
    const width = (W >= 700 ? W : Math.max(W, H * VIEW.w / VIEW.h)) * zoom;
    const height = H * zoom;
    scale = Math.min(width / VIEW.w, height / VIEW.h);
    const vw = width / scale, vh = height / scale;
    svg.style.width = width + 'px';
    svg.style.height = height + 'px';
    svg.setAttribute('viewBox', `${VIEW.x + VIEW.w / 2 - vw / 2} ${VIEW.y + VIEW.h / 2 - vh / 2} ${vw} ${vh}`);
    wrap.scrollLeft = width * focusX - W / 2;
    wrap.scrollTop = height * focusY - H / 2;
    for (const id of ITEM_IDS) {
      const b = BUILDINGS[id];
      const [x, y] = place(b.x + 2.2, b.y + 2.2);
      labels[id].g.setAttribute('transform', `translate(${x} ${y - 6}) scale(${1 / scale})`);
    }
  }
  const middle = () => [(wrap.scrollLeft + wrap.clientWidth / 2) / svg.clientWidth || 0.5, (wrap.scrollTop + wrap.clientHeight / 2) / svg.clientHeight || 0.5];
  let size = '';
  new ResizeObserver(() => {
    const now = wrap.clientWidth + 'x' + wrap.clientHeight;
    if (now === size) return;
    const keep = size ? middle() : [0.5, 0.5];
    size = now;
    fit(...keep);
  }).observe(wrap);
  fit();

  let drag = null;
  let dragged = false;
  wrap.addEventListener('pointerdown', (e) => {
    dragged = false;
    if (e.pointerType === 'mouse' && e.button === 0) drag = { x: e.clientX, y: e.clientY, left: wrap.scrollLeft, top: wrap.scrollTop };
  });
  addEventListener('pointermove', (e) => {
    if (!drag) return;
    if (Math.hypot(e.clientX - drag.x, e.clientY - drag.y) > 5) dragged = true;
    wrap.scrollLeft = drag.left - e.clientX + drag.x;
    wrap.scrollTop = drag.top - e.clientY + drag.y;
  });
  addEventListener('pointerup', () => { drag = null; });
  svg.addEventListener('click', (e) => {
    if (dragged) return;
    const id = e.target.closest('[data-id]')?.dataset.id ?? e.target.closest('[data-label]')?.dataset.label;
    if (id === 'hero') onHero(); else if (id) onPick(id);
  });

  svg.addEventListener('pointerover', (e) => { hovered = e.pointerType === 'mouse' ? e.target.closest('.plot')?.dataset.id : null; });

  const bounce = (node) => {
    if (reduced || !node) return;
    node.body.style.transformBox = 'fill-box';
    node.body.style.transformOrigin = '50% 100%';
    node.body.animate([{ transform: 'none' }, { transform: 'scale(1.12,.86)' }, { transform: 'scale(.94,1.12)' }, { transform: 'scale(1.03,.98)' }, { transform: 'none' }], 420);
  };
  const grove = (land, leaf, seed) => [[-1.7, -1.5], [1.2, -1.8], [-0.2, 0.1], [1.6, 1.3], [-1.6, 1.7]].filter((_, i) => (i + Math.round(seed)) % 4)
    .map(([x, y], i) => stand(x, y, 0, `<g transform="scale(1.1)">${land.plants(leaf, 0.8 + i * 0.12, i + Math.abs(Math.round(seed)), true)}</g>`)).join('');
  const lot = (fill, dash) => poly(fill, [-2.6, -2.6], [2.6, -2.6], [2.6, 2.6], [-2.6, 2.6]).replace('/>', dash ? ' stroke="#fff3d9" stroke-width="3" stroke-dasharray="12 9"/>' : '/>');

  return {
    /** Zeigt Besitz, Rezept, Standort und Jahreszeit. Zeichnet nur neu, was sich geändert hat. */
    sync(s, seen, tip) {
      const now = SEASONS.indexOf(season(s));
      const land = LANDS[s.place];
      const leaf = LEAVES[now];
      const newLook = now + s.place;
      if (look !== newLook) {
        look = newLook;
        const ground = land.ground ?? GRASS[now];
        $('.ground').setAttribute('fill', ground);
        $('.patches').setAttribute('fill', mix(ground, '#3b1610', 0.09));
        $('.water').style.display = land.water ? '' : 'none';
        spots.forEach((p, i) => {
          const wet = land.water && p.x > 16.4 && p.y > 2.8;
          nodes['wild' + i].body.innerHTML = wet ? '' : `<g transform="scale(1.15)">${land.plants(leaf, p.size, i, p.blocks)}</g>`;
        });
        nodes.mark.body.innerHTML = land.mark();
        snowing = now === 3 && !land.noSnow;
        $('.snow').style.display = snowing ? '' : 'none';
      }
      if (this.flavour !== s.flavour) {
        this.flavour = s.flavour;
        FLAVOURS.find((f) => f.id === s.flavour).colours.forEach((c, i) => svg.style.setProperty('--l' + (i + 1), c));
      }

      let total = 0;
      for (const id of ITEM_IDS) {
        const n = owned(s, id);
        const node = nodes[id];
        const up = s.upgrades.includes(upgradeOf[id]);
        const key = n ? levelOf(n) + (up ? 'u' : '') + leaf : (seen.has(id) ? 'frei' : 'wild') + newLook;
        total += n;
        if (node.key !== key) {
          node.key = key;
          // Unbekannte Grundstücke sind noch Natur, die beim Erschließen verschwindet.
          const wild = !n && !seen.has(id);
          node.g.classList.toggle('wild', wild);
          node.lot.innerHTML = n ? lot('#e8cba0') : wild ? '' : lot('#ffffff40', true);
          node.body.innerHTML = n ? BUILDINGS[id].draw(levelOf(n), up) : wild ? grove(land, leaf, BUILDINGS[id].x) : stand(0, 0, 0, '<path d="M0 0v-30" stroke="#57251a" stroke-width="5"/><rect x="-26" y="-58" width="52" height="30" rx="4" fill="#fff3d9"/><path d="M0-51v16M-8-43h16" stroke="#d3202f" stroke-width="5" stroke-linecap="round"/>');
          if (!first) bounce(node);
        }
        const l = labels[id];
        const tone = id === tip;
        const text = tone ? 'Tipp' : n && (id === hovered || id === selected) ? String(n) : '';
        if (l.key !== text + tone) {
          l.key = text + tone;
          l.g.style.display = text ? '' : 'none';
          l.text.textContent = text;
          const w = 18 + text.length * 9;
          l.rect.setAttribute('width', w);
          l.rect.setAttribute('x', -w / 2);
          l.rect.setAttribute('fill', tone ? '#ffd23f' : '#3b1610');
          l.text.setAttribute('fill', tone ? '#3b1610' : '#fff3d9');
        }
      }
      for (const id of Object.keys(EXTRAS)) {
        const node = nodes[id];
        const key = s.upgrades.includes(id) ? leaf : '';
        if (node.key === key) continue;
        node.key = key;
        node.g.style.display = key ? '' : 'none';
        node.body.innerHTML = key ? EXTRAS[id].art({ tree: leaf }) : '';
        if (!first) bounce(node);
      }
      const officeKey = s.company + AT_OFFICE.filter((id) => s.upgrades.includes(id));
      if (nodes.office.key !== officeKey) {
        nodes.office.key = officeKey;
        nodes.office.body.innerHTML = office(s.company, (id) => s.upgrades.includes(id));
      }
      $('.plain').style.display = s.upgrades.includes('etikett') ? 'none' : '';
      $('.crown').style.display = s.upgrades.includes('legende') ? '' : 'none';

      for (const [name, part] of [['cola', s.mix / 100], ['orange', 1 - s.mix / 100]]) {
        const h = 46 * part;
        $('.lv-' + name).setAttribute('height', h);
        $('.lv-' + name).setAttribute('y', 6 - h);
      }
      walkers.forEach((p, i) => { p.style.display = total > i * 5 ? '' : 'none'; });
      const fleet = (owned(s, 'markt') ? 1 : 0) + (owned(s, 'kette') ? 1 : 0) + (s.upgrades.includes('spedition') ? 1 : 0) + (owned(s, 'export') ? 1 : 0);
      trucks.forEach((t, i) => { t.style.display = i < fleet ? '' : 'none'; });
      talkers = ['stand', 'kiosk', 'garten', 'markt', 'kette'].filter((id) => owned(s, id));

      const rival = s.attack && RIVALS.find((r) => r.id === s.attack.rival);
      $('.blimp').style.display = rival ? '' : 'none';
      if (rival) {
        $('.hull').setAttribute('fill', rival.colour);
        $('.blimp text').textContent = rival.name;
      }
      first = false;
    },

    /** Bewegung, jedes Bild. */
    animate(s, dt, t) {
      const rate = production(s);
      const visible = rate > 0 ? Math.min(bottles.length, 2 * (3 + Math.floor(Math.log2(1 + rate) * 1.6))) : 0;
      if (!reduced) offset += dt * (rate > 0 ? Math.min(4.5, 1 + 0.4 * Math.log2(1 + rate)) : 0);
      const gap = 88 / Math.max(1, visible);
      bottles.forEach((b, i) => {
        b.style.display = i < visible ? '' : 'none';
        if (i >= visible) return;
        const [x, y] = place((offset + i * gap) % 88 - 44, 0);
        b.setAttribute('transform', `translate(${(x - 7).toFixed(1)} ${(y - 54).toFixed(1)})`);
      });
      $('.rollers').setAttribute('stroke-dashoffset', (-offset * 31.3 % 40).toFixed(1));
      const go = reduced ? 0 : t;
      walkers.forEach((p, i) => {
        const [x, y] = place((go * (0.5 + (i % 3) * 0.12) + i * 7.7) % 62 - 31, 1.5 + (i % 3) * 0.45);
        p.setAttribute('transform', `translate(${x.toFixed(1)} ${(y - Math.abs(Math.sin(go * 6 + i)) * 2.5).toFixed(1)})`);
      });
      trucks.forEach((p, i) => {
        const [x, y] = place((go * 3 + i * 23 + 38) % 92 - 46, 7.95);
        p.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)})`);
      });
      if (snowing && !reduced) {
        flakes.forEach((c, i) => c.setAttribute('transform', `translate(${(Math.sin(t + i) * 14).toFixed(1)} ${(((t * (30 + i % 5 * 8) + i * 97) % 1500) - (i * 97) % 1500).toFixed(1)})`));
      }
      if (s.attack) {
        const done = 1 - s.attack.left / ATTACKS.find((a) => a.id === s.attack.type).seconds;
        $('.blimp').setAttribute('transform', `translate(${reduced ? 1000 : 200 + done * 1150} ${reduced ? 120 : 60 + done * 60})`);
      }
      if (talkLeft > 0 && (talkLeft -= dt) <= 0) talk.style.display = 'none';
    },

    /** Lenkt den Blick auf ein Gebäude: hüpfen lassen, Text aufsteigen, notfalls hinscrollen. */
    show(id, text) {
      const node = nodes[id];
      if (!node) return;
      bounce(node);
      const spot = id === 'hero' ? HERO : BUILDINGS[id] ?? EXTRAS[id] ?? OFFICE;
      const [x, y] = place(spot.x, spot.y);
      if (text) this.pop(text, x, y - 70);
      const view = svg.viewBox.baseVal;
      wrap.scrollTo({ left: (x - view.x) * scale - wrap.clientWidth / 2, top: (y - view.y) * scale - wrap.clientHeight / 2, behavior: reduced ? 'auto' : 'smooth' });
    },

    /** Markiert das Grundstück, das gerade betrachtet wird. */
    select(id) {
      selected = id;
      for (const key of ITEM_IDS) nodes[key].g.classList.toggle('chosen', key === id);
    },

    zoomBy(factor) {
      const keep = middle();
      zoom = Math.min(3, Math.max(1, zoom * factor));
      fit(...keep);
      return zoom;
    },

    squeeze() {
      bounce(nodes.hero);
    },

    say(text) {
      const id = talkers[Math.floor(Math.random() * talkers.length)] ?? 'stand';
      const [x, y] = place(BUILDINGS[id].x, BUILDINGS[id].y);
      const el = talk.querySelector('text');
      el.textContent = text;
      talk.style.display = '';
      talk.querySelector('rect').setAttribute('width', el.getComputedTextLength() + 24);
      talk.querySelector('path').setAttribute('transform', 'translate(12 31)');
      talk.setAttribute('transform', `translate(${x} ${y - 70 - 40 / scale}) scale(${1 / scale})`);
      talkLeft = 4;
    },

    /** Kronkorken fliegen aus der Flasche, zur Feier des Tages auch mehrere. */
    burst(count) {
      if (reduced) return;
      const g = $('.caps');
      const colours = ['#ffd23f', '#d3202f', '#fff3d9', '#f7941d'];
      for (let i = 0; i < count && g.children.length < 60; i++) {
        const el = document.createElementNS(SVG_NS, 'ellipse');
        for (const [k, v] of Object.entries({ cx: hx, cy: hy - 222, rx: 12, ry: 8, fill: colours[i % 4], stroke: '#3b1610', 'stroke-width': 1.5 })) el.setAttribute(k, v);
        el.style.transformBox = 'fill-box';
        el.style.transformOrigin = 'center';
        g.append(el);
        const x = (Math.random() - 0.5) * (count > 1 ? 720 : 220);
        const up = 40 + Math.random() * 70;
        el.animate([
          { transform: 'translate(0,0) rotate(0)', easing: 'cubic-bezier(.2,.7,.5,1)' },
          { transform: `translate(${x / 2}px,${-up}px) rotate(260deg)`, easing: 'cubic-bezier(.5,0,.9,.5)' },
          { transform: `translate(${x}px,${240 + Math.random() * 80}px) rotate(620deg)` },
        ], 900 + Math.random() * 500).onfinish = () => el.remove();
      }
    },

    pop(text, x = hx + 40 + Math.random() * 40, y = hy - 120) {
      const g = $('.pops');
      if (g.children.length > 14) g.firstChild.remove();
      const holder = document.createElementNS(SVG_NS, 'g');
      holder.setAttribute('transform', `translate(${x} ${y}) scale(${1 / scale})`);
      const el = document.createElementNS(SVG_NS, 'text');
      el.textContent = text;
      for (const [k, v] of Object.entries({ 'text-anchor': 'middle', 'font-size': 24, fill: '#fff', stroke: '#3b1610', 'stroke-width': 5, 'paint-order': 'stroke', 'font-family': 'Shrikhand,Georgia,serif' })) el.setAttribute(k, v);
      holder.append(el);
      g.append(holder);
      el.animate([{ opacity: 1 }, { opacity: 1, offset: 0.5 }, { opacity: 0, transform: reduced ? 'none' : 'translateY(-46px)' }], 1000).onfinish = () => holder.remove();
    },
  };
}
