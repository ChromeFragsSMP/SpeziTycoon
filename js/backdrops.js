// Kulissen der Standorte. Alles hinter dem Fabrikhof, gezeichnet auf 1200 × 460, Horizont bei etwa y = 366.
//
// Klassen f0 bis f4 bekommen die Farben der Jahreszeit: Himmel oben, Himmel unten, fern, mittel, nah.
// far und near werden links und rechts gespiegelt fortgesetzt, mark (Wahrzeichen) gibt es nur einmal.
// palette ersetzt die Jahreszeitenfarben, null lässt die jeweilige Farbe stehen.

const R = (x, y, w, h, fill, more = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}"${more}/>`;
const windows = (x, y, cols, rows, dx, dy, fill, w = 6, h = 8) => {
  let d = '';
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) d += `M${x + c * dx} ${y + r * dy}h${w}v${h}h-${w}z`;
  return `<path d="${d}" fill="${fill}"/>`;
};

const HILLS = '<path class="f3" d="M0 300q150-70 330-20t380-14 490 10v120H0z"/>';
const MEADOW = '<path class="f4" d="M0 340q300-26 600-8t600-4v132H0z"/>';

// Häuserzeile aus [Breite, Höhe, Dachart]: 0 flach, 1 Giebel, 2 Treppengiebel
function row(base, cls, houses) {
  let x = 0;
  let d = '';
  for (const [w, h, roof] of houses) {
    const y = base - h;
    d += roof === 1 ? `M${x} ${base}V${y + 22}l${w / 2}-22 ${w / 2} 22V${base}z`
      : roof === 2 ? `M${x} ${base}V${y + 24}h${w / 5}v-12h${w / 5}v-12h${w / 5}v12h${w / 5}v12h${w / 5}V${base}z`
        : `M${x} ${base}V${y}h${w}V${base}z`;
    x += w;
  }
  return `<path class="${cls}" d="${d}"/>`;
}

const crane = (x) => `<g transform="translate(${x} 0)" fill="none" stroke="#b5321f" stroke-width="7"><path d="M10 336V214M58 336V214M10 250h48M10 290l48-40M-72 206H112"/><path d="M34 206v-44M34 164L-66 204M34 164l74 40" stroke-width="3"/><path d="M-44 208v34" stroke="#57251a" stroke-width="2"/><path d="M-58 242h28v14h-28z" fill="#f7941d" stroke="none"/></g>`;

const palm = (x, y, k = 1) => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M0 0q-8-50 6-96" fill="none" stroke="#8a4a35" stroke-width="9"/><path d="M6-96q-34-26-58 6 30-12 58-6zM6-96q34-28 60 4-32-10-60-4zM6-96q-26-6-40 34 14-26 40-34zM6-96q30-4 42 32-16-24-42-32zM6-96q-10-32 14-46 0 26-14 46z" fill="#6d8a2c"/><circle cx="2" cy="-92" r="5" fill="#57251a"/><circle cx="11" cy="-90" r="5" fill="#57251a"/></g>`;

const pyramid = (x, top, half) => `<path d="M${x} ${top}L${x + half} 346H${x - half}z" fill="#f2c063"/><path d="M${x} ${top}L${x + half} 346H${x + half * 0.3}z" fill="#c98434"/><path d="M${x} ${top}l${half * 0.13} ${(346 - top) * 0.13}H${x - half * 0.13}z" fill="#fff0c4"/>`;

export const BACKDROPS = {
  alpen: {
    far: `<path class="f2" d="M0 262l90-70 60 40 110-112 84 76 60-44 116 96 90-62 100 60 120-104 90 72 80-50 100 76 100-70v240H0z"/>
      <path d="M260 120l84 76-34-8-22 18-20-30-40 22zM830 142l46 37-22-2-16 16-22-18-26 8z" fill="#fff3d9" opacity=".8"/>`,
    near: HILLS,
    mark: '<g transform="translate(404 206)"><path d="M0 70V20h20v50zM20 70V44l26-12 26 12v26z" fill="#fff3d9"/><path d="M-3 20q-3-12 8-17 3-3 5-17 2 14 5 17 11 5 8 17z" fill="#8a4a35"/><path d="M18 46l28-15 28 15z" fill="#a83a22"/></g>',
    front: MEADOW,
  },

  hamburg: {
    far: row(330, 'f2', [[70, 90, 1], [50, 120, 2], [80, 84, 0], [54, 128, 1], [66, 96, 2], [90, 76, 0], [48, 118, 1], [72, 100, 2], [60, 86, 1], [84, 110, 0], [52, 132, 2], [76, 92, 1], [64, 112, 1], [88, 80, 0], [56, 124, 2], [70, 98, 1], [60, 116, 2], [60, 88, 1]]),
    near: `<path class="f3" d="M0 322q300-12 600-4t600-4v60H0z"/>`,
    // Michel, Elbphilharmonie, Containerschiff und Kräne
    mark: `<path d="M392 330V196h44v134z" fill="#c4623a"/><path d="M420 196h16v134h-16z" fill="#96401f"/><path d="M386 188h56v10h-56zM398 188v-30h32v30z" fill="#fff3d9"/><path d="M394 158q0-22 20-26 20 4 20 26z" fill="#5f8f7c"/><path d="M414 134V96" stroke="#5f8f7c" stroke-width="5"/><circle cx="414" cy="214" r="10" fill="#fff3d9"/>
      <path d="M150 330v-62h150v62z" fill="#a83a22"/><path d="M150 268v-74q18 22 38 0 20-30 42 0 18 20 34-8 16-26 36-10v92z" fill="#fff3d9"/><path d="M262 188q18-28 38-12v92h-38z" fill="#e3cba6"/>${windows(162, 214, 9, 4, 15, 13, '#e9a552', 7, 6)}${windows(164, 282, 9, 3, 15, 14, '#7d2415', 6, 7)}
      ${crane(930)}${crane(1080)}`,
    front: `<path d="M-1200 330h3600v40h-3600z" fill="#5d8f97"/><path d="M-1200 330h3600v5h-3600z" fill="#8fb9b4"/><path d="M0 346h60M150 354h80M420 348h70M560 356h90M760 346h60M900 356h100M1100 348h70" stroke="#8fb9b4" stroke-width="3" stroke-linecap="round"/>
      <g class="ship"><path d="M500 330h236l-14 26H518z" fill="#7d2415"/><path d="M520 316h30v14h-30zM584 316h30v14h-30zM648 302h30v28h-30z" fill="#f7941d"/><path d="M552 302h30v28h-30zM616 316h30v14h-30z" fill="#d3202f"/><path d="M584 302h30v14h-30zM520 302h30v14h-30zM616 302h30v14h-30z" fill="#ffd23f"/><path d="M690 286h32v44h-32z" fill="#fff3d9"/><path d="M694 292h24v7h-24z" fill="#3b1610"/></g>`,
  },

  berlin: {
    palette: [null, null, null, '#c8713a', null],
    far: row(340, 'f2', [[90, 120, 0], [60, 150, 0], [80, 104, 1], [110, 134, 0], [56, 168, 0], [84, 112, 0], [70, 140, 1], [100, 118, 0], [64, 156, 0], [90, 108, 0], [76, 146, 0], [120, 122, 0], [60, 160, 0], [80, 110, 1], [60, 130, 0]]),
    near: `${row(346, 'f3', [[100, 74, 0], [90, 88, 1], [110, 70, 0], [96, 84, 0], [104, 92, 1], [100, 72, 0], [92, 86, 0], [108, 76, 1], [100, 90, 0], [96, 70, 0], [104, 84, 1], [100, 78, 0]])}${windows(14, 292, 40, 2, 30, 22, '#ffe08a', 9, 12)}`,
    // Fernsehturm und Brandenburger Tor
    mark: `<path d="M406 346l7-196h8l7 196z" fill="#f1e2cd"/><path d="M417 150h4l7 196h-9z" fill="#b99a80"/><path d="M412 118h10l-3-88h-4z" fill="#d3202f"/><path d="M414 92h6v14h-6zM415 58h4v14h-4z" fill="#fff"/><circle cx="417" cy="138" r="24" fill="#d9cfc4"/><path d="M417 114a24 24 0 0 1 0 48q16-24 0-48z" fill="#a89a8d"/><path d="M393 136h48v6h-48z" fill="#8a4a35"/>
      <path d="M906 346v-86h96v86h-10v-74h-12v74h-10v-74h-11v74h-10v-74h-11v74h-10v-74h-12v74z" fill="#f2cf8f"/><path d="M898 248h112v14H898zM910 234h88v14h-88z" fill="#f2cf8f"/><path d="M898 258h112v5H898z" fill="#c08a45"/><path d="M936 234v-10q18-16 36 0v10z" fill="#5f8f7c"/><path d="M954 222v-16" stroke="#5f8f7c" stroke-width="4"/>`,
    front: MEADOW,
  },

  kairo: {
    palette: [null, null, '#e8a850', '#dd9440', '#c97f34'],
    far: '<path class="f2" d="M0 306q180-44 380-14t400-20 420 20v80H0z"/>',
    near: '<path class="f3" d="M0 326q200-34 420-8t420-10 360 6v60H0z"/>',
    mark: `${pyramid(500, 118, 210)}${pyramid(250, 182, 142)}${pyramid(985, 150, 172)}
      <g fill="#a8602a"><path d="M744 330q-3-26 14-30 10-20 22 0 14-18 24 4 12 4 14-14l-2-18 16-2 6 7-10 5q0 34-20 36l2 26h-5l-4-24h-36l-2 24h-5l1-26q-9 0-10 12z"/></g>`,
    front: `<path class="f4" d="M0 340q300-26 600-8t600-4v132H0z"/>${palm(190, 366, 1.15)}${palm(168, 370, 0.8)}${palm(906, 366, 1.05)}${palm(1180, 368, 1.2)}`,
    noSnow: true,
  },

  newyork: {
    palette: [null, null, null, '#bf6636', null],
    far: `${row(346, 'f2', [[70, 190, 0], [50, 240, 0], [64, 170, 0], [80, 214, 0], [46, 262, 0], [72, 186, 0], [60, 226, 0], [84, 160, 0], [52, 248, 0], [70, 200, 0], [58, 232, 0], [76, 176, 0], [48, 256, 0], [80, 192, 0], [62, 220, 0], [70, 168, 0], [54, 244, 0], [104, 180, 0]])}`,
    near: `${row(352, 'f3', [[84, 120, 0], [60, 156, 0], [96, 104, 0], [70, 140, 0], [90, 112, 0], [56, 164, 0], [100, 98, 0], [74, 148, 0], [86, 118, 0], [64, 152, 0], [94, 106, 0], [78, 136, 0], [58, 160, 0], [92, 110, 0], [98, 128, 0]])}${windows(10, 268, 74, 5, 16, 16, '#ffe08a', 6, 8)}`,
    // Wolkenkratzer mit Spitze und Freiheitsstatue
    mark: `<path d="M374 350V170h14v-34h12v-24h28v24h12v34h14v180z" fill="#e7b27a"/><path d="M428 112v24h12v34h14v180h-22V112z" fill="#a8602a"/><path d="M405 112l7-22h4l7 22z" fill="#e7b27a"/><path d="M414 92V44" stroke="#8a4a35" stroke-width="4"/>${windows(382, 182, 5, 10, 14, 16, '#7d3a1c', 5, 9)}
      <path d="M936 352v-46h58v46zM944 306v-16h42v16z" fill="#e3cba6"/><path d="M972 306v-16h14v16h8v46h-22z" fill="#b99a80"/><path d="M948 290q2-60 12-76h12q12 18 13 76z" fill="#6fa08c"/><path d="M970 214h2q12 18 13 76h-12z" fill="#4b7a68"/><circle cx="966" cy="205" r="9" fill="#6fa08c"/><path d="M954 199l-6-10 9 5 1-12 6 10 4-11 3 11 8-8-3 11 8-2-7 7z" fill="#6fa08c"/><path d="M960 222l-20-48" stroke="#6fa08c" stroke-width="8"/><path d="M931 164h16l-3 11h-10z" fill="#4b7a68"/><path d="M939 164q-9-10 1-22 8 12-1 22z" fill="#ffd23f"/>`,
    front: MEADOW,
  },

  mond: {
    palette: ['#1d0f1f', '#6a3147', '#8d7f86', '#a99ca0', '#c4b8b6'],
    far: `<path class="f2" d="M0 300l70-34 60 14 80-52 90 58 90-20 70-40 110 66 90-34 70 20 100-62 90 60 80-22 100 40 100-28v120H0z"/>`,
    near: '<path class="f3" d="M0 320q160-30 340-6t360-8 500 10v60H0z"/>',
    // Erde, Landefähre und Flagge
    mark: `<g transform="translate(34 6)"><circle cx="372" cy="128" r="62" fill="#3f86a8"/><path d="M330 98q22-26 50-24 8 14-12 20 14 10-2 22-20 4-24 22-16-8-12-40zM384 128q24-10 40 4-2 26-24 42-22-10-16-46z" fill="#8aa04a"/><path d="M372 66a62 62 0 0 1 0 124q44-62 0-124z" fill="#23455e" opacity=".45"/><path d="M322 126q26-10 54-2M356 156q24-8 50 2" stroke="#fff" stroke-width="5" stroke-linecap="round" fill="none" opacity=".75"/></g>
      <g transform="translate(944 262)"><path d="M10 40l-18 46M62 40l18 46M22 40l-6 40M50 40l6 40" stroke="#5c4d52" stroke-width="5"/><path d="M-14 86h14M72 86h14" stroke="#5c4d52" stroke-width="5"/><path d="M0 24h72v20H0z" fill="#d99a12"/><path d="M12 24q-4-32 24-34 28 2 24 34z" fill="#f1e2cd"/><path d="M38-10q26 4 22 34H44z" fill="#b99a80"/><circle cx="30" cy="8" r="7" fill="#3b1610"/></g>`,
    front: `<path class="f4" d="M0 340q300-26 600-8t600-4v132H0z"/><g fill="#a3969a"><ellipse cx="150" cy="352" rx="54" ry="8"/><ellipse cx="560" cy="348" rx="70" ry="7"/><ellipse cx="1100" cy="350" rx="60" ry="8"/></g>`,
    noSnow: true,
    stars: true,
  },
};

const stars = `<g fill="#fff3d9">${Array.from({ length: 110 }, (_, i) => `<circle cx="${(i * 379) % 2520 - 660}" cy="${(i * 71) % 250 + 4}" r="${1 + (i % 4) * 0.5}"/>`).join('')}</g>`;
const mirror = (id) => `<use href="#${id}" transform="scale(-1 1)"/><use href="#${id}" transform="translate(2400) scale(-1 1)"/>`;

/** Eine Kulisse je Standort; die inneren Gruppen dienen auch den Postkarten als Vorlage. */
export const backdropSvg = () => Object.entries(BACKDROPS).map(([id, b]) => `<g class="backdrop" data-place="${id}"><g id="bd-${id}">
  <rect x="-1200" width="3600" height="460" fill="url(#sky-${id})"/>${b.stars ? stars : ''}
  ${b.stars ? '' : `<circle class="sun" cx="700" cy="150" r="66" fill="#fff3c4"/>`}
  <g id="far-${id}">${b.far}</g>${mirror('far-' + id)}
  ${id === 'kairo' ? b.mark : ''}<g id="near-${id}">${b.near}</g>${mirror('near-' + id)}
  ${id === 'kairo' ? '' : b.mark}<g id="front-${id}">${b.front}</g>${b.front.includes('f4') ? mirror('front-' + id) : ''}</g></g>`).join('');

export const skyDefs = () => Object.keys(BACKDROPS).map((id) => `<linearGradient id="sky-${id}" x2="0" y2="1"><stop class="f0"/><stop class="f1" offset="1"/></linearGradient>`).join('');
