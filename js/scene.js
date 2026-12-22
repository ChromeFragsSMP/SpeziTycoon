// Der gezeichnete Fabrikhof. Bekommt den Spielstand und zeigt, was davon sichtbar ist.
import { production, owned, seasonProgress, season } from './economy.js';
import { SEASONS, RIVALS, ATTACKS, FLAVOURS } from './data.js';
import { BACKDROPS, backdropSvg, skyDefs } from './backdrops.js';

const BELT_Y = 402;
// Gezeichnet wird für 1200 × 460. Breitere Fenster zeigen links und rechts mehr Landschaft (WIDE_X bis WIDE_X + WIDE).
const WIDE_X = -660;
const WIDE = 2520;
const COLOURS = [ // Himmel oben, Himmel unten, ferne Hügel, nahe Hügel, Wiese
  ['#ffb03a', '#ffe3a1', '#e9a552', '#9fae3f', '#7f9636'],
  ['#ff9a1f', '#ffdc7a', '#ec9a3c', '#8ea53a', '#6f8c30'],
  ['#e9772a', '#ffc879', '#cf7a3d', '#b87428', '#96601f'],
  ['#c9907c', '#ffe6cf', '#e8c9b8', '#f4e7dc', '#fff6ec'],
];

const bottle = (id, w) => `<symbol id="${id}" viewBox="0 0 60 200" overflow="visible">
  <path d="M22 14h16v40c0 18 18 24 18 48v82c0 9-5 14-13 14H17c-8 0-13-5-13-14v-82c0-24 18-30 18-48z" fill="#7a3415"/>
  <path d="M38 14v40c0 18 18 24 18 48v82c0 9-5 14-13 14h-8c8 0 11-5 11-14v-80c0-24-16-30-16-50V14z" fill="#4c1b0c"/>
  <path d="M13 104c0-14 8-22 12-32" stroke="#e89a55" stroke-width="4" fill="none" stroke-linecap="round"/>
  <rect x="4" y="112" width="52" height="56" fill="var(--l3)"/><path d="M4 140q13-14 26 0t26 0v18q-13 14-26 0t-26 0z" fill="var(--l1)"/><path d="M4 150q13-14 26 0t26 0v18H4z" fill="var(--l2)"/>
  <rect x="18" y="4" width="24" height="13" rx="3" fill="#ffd23f"/><path d="M34 4h5a3 3 0 0 1 3 3v7a3 3 0 0 1-3 3h-5z" fill="#d99a12"/>${w || ''}</symbol>`;

const tank = (x, label, fill, dark) => `<g transform="translate(${x} 208)">
  <path d="M14 150v42M66 150v42" stroke="#3b1610" stroke-width="8"/>
  <rect width="80" height="160" rx="22" fill="#f1e2cd"/><path d="M52 0h6a22 22 0 0 1 22 22v116a22 22 0 0 1-22 22h-6z" fill="#cdb39a"/>
  <rect x="14" y="26" width="34" height="96" rx="8" fill="#3b1610"/>
  <g clip-path="url(#glass)"><rect class="${label}" x="14" y="26" width="34" height="96" fill="${fill}"/></g>
  <path d="M20 34v78" stroke="#fff" stroke-opacity=".45" stroke-width="4" stroke-linecap="round"/>
  <text x="40" y="146" text-anchor="middle" font-size="17" font-weight="700" fill="${dark}">${label === 'cola' ? 'Cola' : 'Orange'}</text></g>`;

const person = (x, y, shirt, hair) => `<g transform="translate(${x} ${y})"><path d="M-7 0v-22h14V0" fill="#3b1610"/><path d="M-12-20q0-26 12-26t12 26z" fill="${shirt}"/><circle cy="-54" r="11" fill="#f2b98c"/><path d="M-11-54a11 11 0 0 1 22 0q-10-7-22 0z" fill="${hair}"/><path d="M8-36l12-6" stroke="#f2b98c" stroke-width="5" stroke-linecap="round"/><rect x="17" y="-55" width="7" height="17" rx="2" fill="#7a3415"/></g>`;

// Reihenfolge ist Zeichenreihenfolge. Sichtbar wird ein Objekt, sobald der Spieler das Zugehörige besitzt.
const OBJECTS = {
  werk: `<path d="M812 236V96h104v140z" fill="#a83a22"/><path d="M884 96h32v140h-32z" fill="#7d2415"/><path d="M826 112h44v12h-44zm0 26h44v12h-44zm0 26h44v12h-44z" fill="#ffd23f"/><path d="M840 96V40h22v56zM884 96V56h20v40z" fill="#7d2415"/><path d="M836 40h30v9h-30zM880 56h28v8h-28z" fill="#fff3d9"/><g class="smoke" fill="#fff3d9"><circle cx="852" cy="26" r="12"/><circle cx="866" cy="10" r="16"/><circle cx="896" cy="42" r="10"/></g>`,
  halle: `<path d="M640 368V214l64-46v46l64-46v46l64-46v46l64-46v200z" fill="#d95f2b"/><path d="M704 168v46h-64zM768 168v46h-64zM832 168v46h-64zM896 168v46h-64z" fill="#ffe08a"/><path d="M640 214h256v14H640z" fill="#a83a22"/><path d="M858 228h38v140h-38z" fill="#b5451d"/>`,
  export: `<path d="M0 128l66-18q30-34 44-34l-14 32 60-10q18 2 22 12-6 8-26 10L40 142q-28 4-40-14z" fill="#fff3d9" transform="translate(890 -6)"/><path d="M930 124l128-18" stroke="#d3202f" stroke-width="5"/><path d="M976 116l44 34h-14l-54-28z" fill="#cdb39a"/>`,
  kette: `<path d="M1010 368V232h190v136z" fill="#fff3d9"/><path d="M1010 232h190v34h-190z" fill="#d3202f"/><text x="1105" y="256" text-anchor="middle" font-size="20" font-weight="700" fill="#fff">Supermarkt</text><path d="M1028 284h60v84h-60zM1100 284h84v50h-84z" fill="#8a4a35"/><path d="M1058 284v84" stroke="#fff3d9" stroke-width="4"/><path d="M1108 334l34-50h18l-34 50z" fill="#b87a5c"/>`,
  garten: `<g transform="translate(26 0)"><path d="M46 368V270" stroke="#57251a" stroke-width="12"/><circle cx="46" cy="236" r="52" fill="#6d8a2c"/><circle cx="14" cy="258" r="32" fill="#6d8a2c"/><path d="M46 184a52 52 0 0 1 10 103q30-50-10-103z" fill="#4f6b1e"/><path d="M76 344h104v9H76zM88 353l-8 19M168 353l8 19" fill="#8a4a35" stroke="#8a4a35" stroke-width="6"/><path d="M62 362h132v8H62z" fill="#57251a"/><use href="#b" x="100" y="314" width="9" height="30"/><use href="#b" x="138" y="314" width="9" height="30"/></g>`,
  kiosk: `<path d="M222 368V262h106v106z" fill="#fff3d9"/><path d="M296 262h32v106h-32z" fill="#e3cba6"/><path d="M234 288h82v40h-82z" fill="#57251a"/><path d="M208 262l16-34h102l16 34z" fill="#d3202f"/><path d="M235 262l10-34h21l-4 34zM288 262l-4-34h21l10 34z" fill="#fff3d9"/><path d="M228 328h94v8h-94z" fill="#8a4a35"/><rect x="240" y="198" width="70" height="28" rx="5" fill="#3b1610"/><text x="275" y="218" text-anchor="middle" font-size="18" font-weight="700" fill="#ffd23f">Kiosk</text><use href="#b" x="246" y="298" width="9" height="30"/><use href="#b" x="262" y="298" width="9" height="30"/>`,
  // Fußballstadion hinter dem Biergarten
  arena: `<g transform="translate(96 214)"><path d="M0 62q86-34 172 0v84H0z" fill="#e3cba6"/><path d="M0 62q86-34 172 0-86 30-172 0z" fill="#6d8a2c"/><path d="M12 84h12v50H12zM40 90h12v46H40zM68 92h12v46H68zM96 92h12v46H96zM124 90h12v46h-12zM150 84h12v50h-12z" fill="#a83a22"/><path d="M10 58V4M162 58V4" stroke="#57251a" stroke-width="5"/><path d="M-6-8h32v16H-6zM146-8h32v16h-32z" fill="#ffe9b8"/></g>`,
  imbiss: `<path d="M1180 368V150" stroke="#57251a" stroke-width="10"/><path d="M1132 96h92v62h-92z" fill="#ffd23f"/><path d="M1200 96h24v62h-24z" fill="#d99a12"/><path d="M1148 124q28-28 56 0zM1146 129h60v7h-60zM1149 140h54q0 10-10 10h-34q-10 0-10-10z" fill="#a83a22"/>`,
  pipeline: `<path d="M-1200 352H700" stroke="#8a4a35" stroke-width="16"/><path d="M-1200 348H700" stroke="#c4714f" stroke-width="4"/><path d="M-1200 352H700" stroke="#f7941d" stroke-width="16" stroke-dasharray="10 150"/><path d="M-1180 358v12M-1020 358v12M-860 358v12M-700 358v12M-540 358v12M-380 358v12M-220 358v12M-60 358v12M100 358v12M210 358v12M660 358v12" stroke="#57251a" stroke-width="8"/>`,
  luft: `<g class="bob" transform="translate(150 24)"><path d="M20 66q-20-66 34-68 54 2 34 68z" fill="#d3202f"/><path d="M42 66q-12-66 12-68 24 2 12 68z" fill="#fff3d9"/><path d="M96 66q-20-66 34-68 54 2 34 68z" fill="#f7941d"/><path d="M118 66q-12-66 12-68 24 2 12 68z" fill="#fff3d9"/><path d="M26 66l10 30M82 66l-6 30M102 66l6 30M158 66l-10 30" stroke="#57251a" stroke-width="3"/><path d="M10 96h166v16H10z" fill="#8a4a35"/><path d="M10 112h166l-22 14H32z" fill="#57251a"/><use href="#b" x="44" y="62" width="10" height="34"/><use href="#b" x="60" y="62" width="10" height="34"/><use href="#b" x="118" y="62" width="10" height="34"/><use href="#b" x="134" y="62" width="10" height="34"/></g>`,
  orbit: `<g class="rocket" transform="translate(500 44)"><path d="M10 88l-14 26 18-8zM42 88l14 26-18-8z" fill="#a83a22"/><path d="M26 0q22 24 18 62l-4 34H12L8 62Q4 24 26 0z" fill="#fff3d9"/><path d="M26 0q22 24 18 62l-4 34H28q12-50-2-96z" fill="#cdb39a"/><path d="M26 0q12 12 16 28H10Q14 12 26 0z" fill="#d3202f"/><circle cx="25" cy="48" r="8" fill="#3b1610"/><circle cx="25" cy="48" r="5" fill="#8fb9b4"/><path class="flame" d="M14 98h24l-12 34z" fill="#ffd23f"/></g>`,
  station: `<g class="bob" transform="translate(698 22)"><path d="M0 14h40v26H0zM92 14h40v26H92z" fill="#3f6f8f"/><path d="M13 14v26M27 14v26M105 14v26M119 14v26M0 27h40M92 27h40" stroke="#8fb9b4" stroke-width="2"/><path d="M40 27h52" stroke="#57251a" stroke-width="5"/><rect x="50" y="10" width="32" height="34" rx="9" fill="#fff3d9"/><path d="M70 10h3a9 9 0 0 1 9 9v16a9 9 0 0 1-9 9h-3z" fill="#cdb39a"/></g>`,
  abo: `<g class="bob" transform="translate(448 126)"><path d="M8 14h64" stroke="#3b1610" stroke-width="5"/><path d="M-6 8h30M56 8h30" stroke="#3b1610" stroke-width="3"/><rect x="28" y="6" width="24" height="16" rx="5" fill="#d3202f"/><path d="M34 22v10M46 22v10" stroke="#3b1610" stroke-width="2"/><path d="M26 32h28v20H26z" fill="#d99a12"/><path d="M44 32h10v20H44z" fill="#a8740c"/></g>`,
  // Greifarm am Förderband
  robo: `<g transform="translate(900 404)"><path d="M-22 0h44l-6-18h-32z" fill="#3b1610"/><g class="arm"><path d="M0-16l-12-52" stroke="#ffd23f" stroke-width="14" stroke-linecap="round"/><path d="M-12-68l46-22" stroke="#ffd23f" stroke-width="11" stroke-linecap="round"/><path d="M34-90v16M24-74h20M25-74v12M43-74v12" stroke="#3b1610" stroke-width="5" fill="none"/><circle cx="-12" cy="-68" r="9" fill="#a83a22"/><circle cy="-16" r="10" fill="#a83a22"/></g></g>`,
  markt: `<g class="truck"><path d="M914 318h112v66H914z" fill="#fff3d9"/><path d="M914 348q28-20 56 0t56 0v16q-28 20-56 0t-56 0z" fill="var(--l1)"/><path d="M1030 334h34l20 26v24h-54z" fill="#d3202f"/><path d="M1040 342h20l12 18h-32z" fill="#ffe9b8"/><path d="M908 382h178v8H908z" fill="#3b1610"/><g fill="#3b1610"><circle cx="942" cy="390" r="14"/><circle cx="1054" cy="390" r="14"/></g><g fill="#cdb39a"><circle cx="942" cy="390" r="6"/><circle cx="1054" cy="390" r="6"/></g></g>`,
};

export function createScene(svg, reduced) {
  const y = 368;
  svg.innerHTML = `<defs>
    ${skyDefs()}
    <linearGradient id="steel" x2="1"><stop stop-color="#fbeedb"/><stop offset="1" stop-color="#b99a80"/></linearGradient>
    <clipPath id="glass"><rect x="14" y="26" width="34" height="96" rx="8"/></clipPath>${bottle('b')}</defs>
  ${backdropSvg()}
  <g class="blimp"><path d="M96 78l-34-22v52z" fill="#fff3d9"/><path d="M150 108h48l-7 17h-34z" fill="#3b1610"/><ellipse class="hull" cx="178" cy="78" rx="108" ry="35"/><path d="M72 84a108 35 0 0 0 212 0q-106 22-212 0z" fill="#3b1610" opacity=".25"/><text x="178" y="84" text-anchor="middle" font-size="20" font-weight="700" fill="#fff"></text></g>
  <path d="M-1200 366h3600v94h-3600z" fill="#e0bd8d"/><path d="M-1200 366h3600v7h-3600z" fill="#c49a66"/>
  ${['orbit', 'station', 'luft', 'abo', 'pipeline', 'arena', 'imbiss', 'werk', 'halle', 'export', 'kette', 'garten', 'kiosk'].map((k) => `<g data-for="${k}">${OBJECTS[k]}</g>`).join('')}
  <g data-for="stand"><path d="M364 ${y}V262" stroke="#57251a" stroke-width="5"/><path d="M316 276q48-52 96 0z" fill="#ffd23f"/><path d="M348 276q0-26 16-39 16 13 16 39z" fill="#d3202f"/><path d="M326 330h76v9h-76zM332 339v30M396 339v30" fill="#8a4a35" stroke="#8a4a35" stroke-width="5"/><use href="#b" x="338" y="300" width="9" height="30"/><use href="#b" x="352" y="300" width="9" height="30"/><use href="#b" x="378" y="300" width="9" height="30"/></g>
  <g class="queue">${person(306, 376, '#6d8a2c', '#3b1610')}${person(272, 380, '#d3202f', '#c98a2b')}${person(236, 376, '#8a4a35', '#f1e2cd')}${person(200, 380, '#ffd23f', '#57251a')}</g>
  <g class="shed"><path d="M694 ${y}V246h184v122z" fill="#f1c98f"/><path d="M836 246h42v122h-42z" fill="#d6a263"/><path d="M680 250l106-54 106 54v10H680z" fill="#a83a22"/><path d="M786 196l106 54v10h-40z" fill="#7d2415"/>
    <rect x="700" y="264" width="172" height="34" rx="5" fill="#3b1610"/><text class="sign" x="786" y="288" text-anchor="middle" fill="#ffd23f" font-size="20" font-family="Shrikhand,Georgia,serif"></text>
    <path d="M714 ${y}v-58h66v58z" fill="#57251a"/><path d="M714 324h66M714 338h66M714 352h66" stroke="#8a4a35" stroke-width="3"/><rect x="800" y="312" width="50" height="34" fill="#ffe08a"/><path d="M825 312v34M800 329h50" stroke="#8a4a35" stroke-width="4"/></g>
  ${tank(428, 'cola', '#8a3a1c', '#3b1610')}${tank(518, 'orange', '#ff9d1f', '#a34a05')}
  <path d="M468 208v-22h90v22M513 186v-14h110v40" fill="none" stroke="#8a4a35" stroke-width="9" stroke-linejoin="round"/>
  <g data-for="markt">${OBJECTS.markt}</g>
  <g data-for="robo">${OBJECTS.robo}</g>
  <g class="belt"><path d="M-1200 ${BELT_Y}h3600v12h-3600z" fill="#57251a"/><path d="M-1200 ${BELT_Y}h3600v4h-3600z" fill="#8a4a35"/><path d="M-1200 ${BELT_Y + 12}h3600v46h-3600z" fill="#3b1610" opacity=".16"/><path class="rollers" d="M-1200 ${BELT_Y + 8}H2400" stroke="#f1e2cd" stroke-width="5" stroke-linecap="round" stroke-dasharray="0 40"/></g>
  <g class="bottles">${'<use href="#b" width="17" height="56"/>'.repeat(40)}</g>
  <g id="hero"><ellipse cx="640" cy="404" rx="50" ry="9" fill="#3b1610" opacity=".35"/><use href="#b" x="596" y="106" width="88" height="296"/></g>
  <g class="snow" fill="#fff">${Array.from({ length: 90 }, (_, i) => `<circle cx="${(i * 263) % WIDE + WIDE_X}" cy="${(i * 97) % 360}" r="${2 + (i % 3)}"/>`).join('')}</g>
  <g class="caps"></g><g class="pops"></g>
  <g class="talk"><rect rx="12" height="38" fill="#fff"/><path d="M0 0l10 16 12-16z" fill="#fff"/><text font-size="17" font-weight="600" fill="#3b1610"></text></g>`;

  const $ = (q) => svg.querySelector(q);
  const bottles = [...svg.querySelectorAll('.bottles use')];
  const objects = [...svg.querySelectorAll('[data-for]')];
  const people = [...$('.queue').children];
  const talk = $('.talk');
  talk.style.display = 'none';
  let offset = 0;
  let talkLeft = 0;
  let look = '';
  const paint = [0, 1, 2, 3, 4].map((i) => [...svg.querySelectorAll('.f' + i)].map((el) => [el, el.closest('[data-place]')?.dataset.place ?? el.parentNode.id.slice(4)]));
  const backdrops = [...svg.querySelectorAll('.backdrop')];
  const suns = [...svg.querySelectorAll('.sun')];
  const bobbing = [...svg.querySelectorAll('.bob')].map((el) => [el, el.getAttribute('transform')]);
  let snowing = false;

  const fit = () => {
    const width = Math.min(WIDE, Math.max(1200, 460 * svg.clientWidth / Math.max(1, svg.clientHeight)));
    svg.setAttribute('viewBox', `${600 - width / 2} 0 ${width} 460`);
  };
  new ResizeObserver(fit).observe(svg);
  fit();

  return {
    hero: $('#hero'),

    /** Zeigt Besitz, Rezept und Jahreszeit. Reicht ein paar Mal pro Sekunde. */
    sync(s) {
      for (const o of objects) o.style.display = owned(s, o.dataset.for) ? '' : 'none';
      const total = Object.values(s.own).reduce((a, b) => a + b, 0);
      people.forEach((p, i) => { p.style.display = total > i * 6 ? '' : 'none'; });
      const level = (part) => 26 + 96 * (1 - part);
      $('.cola').setAttribute('y', level(s.mix / 100));
      $('.orange').setAttribute('y', level(1 - s.mix / 100));
      const sign = $('.sign');
      if (sign.textContent !== s.company) {
        sign.textContent = s.company;
        sign.setAttribute('font-size', Math.min(22, 270 / Math.max(1, s.company.length)));
      }
      const now = SEASONS.indexOf(season(s));
      // Nur bei einem Wechsel neu einfärben, das betrifft viele Elemente.
      if (look !== now + s.place + s.flavour) {
        look = now + s.place + s.flavour;
        paint.forEach((els, i) => {
          for (const [el, place] of els) el.setAttribute(i < 2 ? 'stop-color' : 'fill', BACKDROPS[place].palette?.[i] ?? COLOURS[now][i]);
        });
        for (const b of backdrops) b.style.display = b.dataset.place === s.place ? '' : 'none';
        snowing = now === 3 && !BACKDROPS[s.place].noSnow;
        $('.snow').style.display = snowing ? '' : 'none';
        FLAVOURS.find((f) => f.id === s.flavour).colours.forEach((c, i) => svg.style.setProperty('--l' + (i + 1), c));
      }
      const rival = s.attack && RIVALS.find((r) => r.id === s.attack.rival);
      $('.blimp').style.display = rival ? '' : 'none';
      if (rival) {
        $('.hull').setAttribute('fill', rival.colour);
        $('.blimp text').textContent = rival.name;
      }
      const p = seasonProgress(s);
      for (const sun of suns) sun.setAttribute('transform', `translate(${(p - 0.5) * 260} ${(p - 0.5) ** 2 * 150})`);
    },

    /** Bewegung, jedes Bild. */
    animate(s, dt, t) {
      const rate = production(s);
      const visible = rate > 0 ? Math.min(bottles.length, 2 * (3 + Math.floor(Math.log2(1 + rate) * 1.6))) : 0;
      if (!reduced) offset += dt * (rate > 0 ? Math.min(150, 30 + 14 * Math.log2(1 + rate)) : 0);
      const gap = WIDE / Math.max(1, visible);
      bottles.forEach((b, i) => {
        b.style.display = i < visible ? '' : 'none';
        if (i < visible) b.setAttribute('transform', `translate(${((offset + i * gap) % WIDE) + WIDE_X} ${BELT_Y - 56})`);
      });
      if (s.attack) {
        const done = 1 - s.attack.left / ATTACKS.find((a) => a.id === s.attack.type).seconds;
        $('.blimp').setAttribute('transform', `translate(${reduced ? 420 : done * 1150 - 60} -14)`);
      }
      $('.rollers').setAttribute('stroke-dashoffset', -offset % 40);
      if (!reduced) {
        if (snowing) for (const [i, c] of [...$('.snow').children].entries()) c.setAttribute('transform', `translate(${Math.sin(t + i) * 12} ${((t * (24 + i % 5 * 6) + i * 97) % 380) - (i * 97) % 360})`);
        $('.smoke').setAttribute('transform', `translate(${Math.sin(t * 0.7) * 5} ${Math.cos(t * 0.5) * 3})`);
        bobbing.forEach(([el, at], i) => el.setAttribute('transform', `${at} translate(${Math.sin(t * 0.6 + i) * 5} ${Math.sin(t * 1.3 + i * 2) * 5})`));
        $('.arm').setAttribute('transform', `rotate(${rate > 0 ? Math.sin(t * 2.4) * 16 : 0} 0 -16)`);
        $('.flame').setAttribute('transform', `translate(26 98) scale(1 ${0.8 + Math.sin(t * 21) * 0.25}) translate(-26 -98)`);
        $('.rocket').setAttribute('transform', `translate(500 ${44 + Math.sin(t * 0.9) * 8})`);
        $('.truck').setAttribute('transform', `translate(0 ${Math.sin(t * 9) * 0.6})`);
      }
      if (talkLeft > 0 && (talkLeft -= dt) <= 0) talk.style.display = 'none';
    },

    say(text) {
      const el = talk.querySelector('text');
      el.textContent = text;
      talk.style.display = '';
      const w = el.getComputedTextLength() + 28;
      talk.querySelector('rect').setAttribute('width', w);
      el.setAttribute('x', 14);
      el.setAttribute('y', 25);
      talk.querySelector('path').setAttribute('transform', 'translate(12 37)');
      talk.setAttribute('transform', 'translate(336 190)');
      talkLeft = 4;
    },

    /** Kronkorken fliegen aus der Flasche, zur Feier des Tages auch mehrere. */
    burst(count) {
      if (reduced) return;
      const g = $('.caps');
      const colours = ['#ffd23f', '#d3202f', '#fff3d9', '#f7941d'];
      for (let i = 0; i < count && g.children.length < 60; i++) {
        const el = document.createElementNS('http://www.w3.org/2000/svg', 'ellipse');
        for (const [k, v] of Object.entries({ cx: 640, cy: 108, rx: 11, ry: 7, fill: colours[i % 4], stroke: '#3b1610', 'stroke-width': 1.5 })) el.setAttribute(k, v);
        el.style.transformBox = 'fill-box';
        el.style.transformOrigin = 'center';
        g.append(el);
        const x = (Math.random() - 0.5) * (count > 1 ? 620 : 200);
        const up = 50 + Math.random() * 60;
        el.animate([
          { transform: 'translate(0,0) rotate(0)', easing: 'cubic-bezier(.2,.7,.5,1)' },
          { transform: `translate(${x / 2}px,${-up}px) rotate(260deg)`, easing: 'cubic-bezier(.5,0,.9,.5)' },
          { transform: `translate(${x}px,310px) rotate(620deg)` },
        ], 900 + Math.random() * 500).onfinish = () => el.remove();
      }
    },

    pop(text) {
      const g = $('.pops');
      if (g.children.length > 14) g.firstChild.remove();
      const el = document.createElementNS('http://www.w3.org/2000/svg', 'text');
      const x = 700 + Math.random() * 60;
      el.textContent = text;
      for (const [k, v] of Object.entries({ x, y: 190, 'font-size': 30, fill: '#fff', stroke: '#3b1610', 'stroke-width': 6, 'paint-order': 'stroke', 'font-family': 'Shrikhand,Georgia,serif' })) el.setAttribute(k, v);
      g.append(el);
      el.animate([{ opacity: 1 }, { opacity: 0, transform: reduced ? 'none' : 'translateY(-70px)' }], 800).onfinish = () => el.remove();
    },
  };
}
