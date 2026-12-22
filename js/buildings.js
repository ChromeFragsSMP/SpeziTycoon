// Alles, was auf dem Gelände steht. Jedes Gebäude wird um seinen Mittelpunkt (0, 0) gezeichnet.
import { at, poly, line, onLeft, onRight, flat, box, gable, cyl, dome, ball, shadow, stand, bottle, wallText, person, mix, dark, lit } from './iso.js';

const CREAM = '#fff0d2', RED = '#d3202f', BRICK = '#c4512e', ROOF = '#a83a22', ORANGE = '#f7941d', YELLOW = '#ffd23f';
const WOOD = '#a5623f', DARK = '#57251a', STEEL = '#e2d6c8', TEAL = '#5f8f7c', BLUE = '#4a7fa3', GLASS = '#ffe08a';

const times = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
/** Reihen und Spalten, hinten zuerst gezeichnet, damit vorne vorne bleibt. */
const grid = (n, cols, dx, dy, f) => Array.from({ length: n }, (_, i) => [i % cols, Math.floor(i / cols)])
  .sort((a, b) => a[0] * dx + a[1] * dy - b[0] * dx - b[1] * dy).map(([c, r]) => f(c * dx, r * dy)).join('');
const windowsL = (y, x, z, cols, rows, dx, dz, w = 0.3, h = 0.4, c = GLASS) => times(cols * rows, (i) => onLeft(y, x + (i % cols) * dx, z + Math.floor(i / cols) * dz, w, h, c));
const windowsR = (x, y, z, cols, rows, dy, dz, d = 0.3, h = 0.4, c = '#d99a3c') => times(cols * rows, (i) => onRight(x, y + (i % cols) * dy, z + Math.floor(i / cols) * dz, d, h, c));

const umbrella = (x, y, a = YELLOW, b = RED) => line(DARK, 3, [x, y, 0], [x, y, 2])
  + stand(x, y, 1.75, `<path d="M-30 0q4-22 30-26 26 4 30 26-30 14-60 0z" fill="${a}"/><path d="M-11 5q0-24 11-31 11 7 11 31-11 2-22 0z" fill="${b}"/><path d="M11 5q0-24-11-31 26 4 30 26-8 4-19 5z" fill="${dark(a)}" opacity=".45"/>`);
const table = (x, y, w = 1.3) => box(x, y, 0, 0.12, 0.6, 0.55, DARK) + box(x + w - 0.12, y, 0, 0.12, 0.6, 0.55, DARK) + box(x, y, 0.55, w, 0.6, 0.1, WOOD);
const crate = (x, y, z = 0, c = ORANGE) => box(x, y, z, 0.62, 0.46, 0.36, c) + onLeft(y + 0.46, x + 0.18, z + 0.2, 0.26, 0.08, DARK);
export const truck = (c = RED) => shadow(0, 0, 1.3) + box(-1.5, -0.55, 0.3, 2, 1.1, 1.25, CREAM) + poly('var(--l1)', [-1.5, 0.55, 0.75], [-0.8, 0.55, 1.05], [-0.2, 0.55, 0.75], [0.5, 0.55, 1.0], [0.5, 0.55, 0.65], [-0.2, 0.55, 0.45], [-0.8, 0.55, 0.75], [-1.5, 0.55, 0.45])
  + box(0.58, -0.5, 0.3, 0.8, 1, 0.95, c) + onRight(1.38, -0.4, 0.75, 0.8, 0.4, '#ffe9b8') + onLeft(0.5, 0.75, 0.75, 0.45, 0.35, '#ffe9b8')
  + [-1, 0.95].map((x) => stand(x, 0.56, 0.22, '<ellipse rx="6.500" ry="8" fill="#3b1610"/><ellipse rx="2.500" ry="3.500" fill="#cdb39a"/>')).join('');
const car = (x, y, c) => stand(x, y, 0, shadow(0, 0, 0.7) + box(-0.75, -0.35, 0.12, 1.5, 0.7, 0.3, c) + box(-0.4, -0.3, 0.42, 0.75, 0.6, 0.25, '#ffe9b8'));
const chimney = (x, y, z, h) => box(x, y, z, 0.5, 0.5, h, BRICK) + box(x - 0.06, y - 0.06, z + h, 0.62, 0.62, 0.14, CREAM);
const arm = (x, y, c = YELLOW) => cyl(x, y, 0, 0.32, 0.3, DARK) + stand(x, y, 0.3, `<g class="arm"><path d="M0 0l-10-32" stroke="${c}" stroke-width="9" stroke-linecap="round"/><path d="M-10-32l28-12" stroke="${dark(c)}" stroke-width="7" stroke-linecap="round"/><path d="M18-44v9M12-35h12M12-35v7M24-35v7" stroke="#3b1610" stroke-width="3" fill="none"/><circle cx="-10" cy="-32" r="5.500" fill="${ROOF}"/><circle r="6" fill="${ROOF}"/></g>`);
const drone = (x, y, z, k = 1) => stand(x, y, z, `<g class="bob"><path d="M-22-6h44" stroke="#3b1610" stroke-width="4"/><ellipse cx="-22" cy="-10" rx="13" ry="3.500" fill="#3b1610" opacity=".55"/><ellipse cx="22" cy="-10" rx="13" ry="3.500" fill="#3b1610" opacity=".55"/><rect x="-9" y="-13" width="18" height="12" rx="4" fill="${RED}"/><path d="M-8 2h16v12H-8z" fill="${YELLOW}"/><path d="M3 2h5v12H3z" fill="#b8860b"/></g>`, k);

// n ist die Ausbaustufe von 1 bis 6, up sagt, ob die passende Verbesserung gekauft ist.
export const BUILDINGS = {
  // ---------- Produktion ----------
  topf: { x: -13, y: -4.6, draw: (n, up) => {
    const c = up ? '#d9813a' : STEEL;
    const k = up ? 1.25 : 1;
    return box(-1.9, -1.9, 0, 2.8, 2, 1.4, CREAM) + gable(-2.05, -2.05, 1.4, 3.1, 2.3, 1.1, ROOF, CREAM) + onLeft(0.1, -1.5, 0, 0.6, 1, DARK) + onLeft(0.1, -0.4, 0.55, 0.8, 0.5, GLASS)
      + grid(Math.min(6, n), 3, 1.15, 1, (x, y) => box(x - 1.35, y + 0.45, 0, 0.75, 0.7, 0.35, DARK) + cyl(x - 0.98, y + 0.8, 0.35, 0.27 * k, 0.42 * k, c, '#8a3a1c') + stand(x - 0.98, y + 0.8, 0.5 + 0.42 * k, '<path class="steam" d="M-4 0q-4-6 0-11M4 0q4-6 0-11" stroke="#fff" stroke-width="2.500" fill="none" stroke-linecap="round" opacity=".8"/>'));
  } },
  presse: { x: -19, y: -4.4, draw: (n, up) => grid(n, 3, 1.5, 1.8, (x, y) => {
    const a = x - 2, b = y - 1.3;
    return box(a, b, 0, 1, 1, 0.5, DARK) + box(a + 0.05, b + 0.1, 0.5, 0.15, 0.2, 1.2, STEEL) + box(a + 0.8, b + 0.1, 0.5, 0.15, 0.2, 1.2, STEEL) + bottle(a + 0.5, b + 0.6, 0.5, 20)
      + stand(0, 0, 0, `<g class="press">${box(a + 0.25, b + 0.3, 1.25, 0.5, 0.5, 0.35, up ? YELLOW : RED)}</g>`) + box(a, b, 1.7, 1, 0.8, 0.28, up ? YELLOW : ROOF);
  }) + (up ? cyl(2.1, 1.7, 0, 0.3, 0.7, TEAL) : '') },
  kessel: { x: 8.5, y: -4.4, draw: (n, up) => grid(n, 3, 1.55, 1.7, (x, y) => {
    const a = x - 1.5, b = y - 0.8;
    return cyl(a, b, 0, 0.58, 0.2, DARK) + cyl(a, b, 0.2, 0.62, 1.7, STEEL) + stand(a, b, 0.75, '<rect x="-7" y="-14" width="9" height="22" rx="4" fill="#3b1610"/><rect x="-5" y="-3" width="5" height="9" rx="2" fill="#f7941d"/>')
      + (up ? box(a - 0.3, b - 0.3, 1.9, 0.6, 0.6, 0.35, RED) + line(YELLOW, 4, [a - 0.5, b, 2.4], [a + 0.5, b, 2.4]) : cyl(a, b, 1.9, 0.2, 0.15, DARK));
  }) + (n > 1 ? line(WOOD, 5, [-1.5, 1.8, 0.2], [2, 1.8, 0.2]) : '') },
  linie: { x: 14.5, y: -4.4, draw: (n, up) => times(Math.min(3, Math.ceil(n / 2)), (i) => {
    const b = i * 1.45 - 1.7;
    return box(-2.4, b, 0, 4.8, 0.65, 0.5, up ? YELLOW : WOOD) + flat(-2.4, b + 0.12, 0.51, 4.8, 0.4, DARK) + times(n > i * 2 + 1 ? 9 : 5, (k) => bottle(-2.1 + k * (n > i * 2 + 1 ? 0.52 : 0.95), b + 0.32, 0.52, 21)) + box(-0.7, b - 0.12, 0.5, 1.2, 0.9, 1, i % 2 ? ORANGE : RED) + onLeft(b + 0.78, -0.45, 0.9, 0.7, 0.35, GLASS);
  }) },
  halle: { x: -7, y: -11.2, draw: (n, up) => {
    const teeth = Math.min(5, 1 + n), w = teeth * 0.95, d = 3.4, x = -w / 2 - (up ? 0.4 : 0), y = -1.7, h = 1.7;
    return box(x, y, 0, w, d, h, BRICK) + times(teeth, (i) => {
      const a = x + i * 0.95;
      return poly(ROOF, [a, y, h], [a + 0.95, y, h], [a + 0.95, y + d, h], [a, y + d, h]) + poly(lit(BRICK), [a, y + d, h], [a + 0.95, y + d, h], [a + 0.95, y + d, h + 0.85])
        + poly(lit(ROOF), [a, y, h], [a + 0.95, y, h + 0.85], [a + 0.95, y + d, h + 0.85], [a, y + d, h]) + onRight(a + 0.95, y, h, d, 0.85, i === teeth - 1 ? GLASS : '#e9b45c');
    }) + times(teeth, (i) => onLeft(y + d, x + 0.25 + i * 0.95, 0.75, 0.45, 0.5, GLASS)) + onRight(x + w, -0.5, 0, 1.1, 1.15, DARK)
      + (up ? box(x + w, y + 0.1, 0, 1.1, 1, 1.2, CREAM) + onLeft(y + 1.1, x + w + 0.25, 0.4, 0.6, 0.45, GLASS) : '');
  } },
  werk: { x: 0, y: -11.2, draw: (n, up) => {
    const h = 1.7 + n * 0.42;
    return box(-1.9, -1.6, 0, 3.4, 3, 1.2, BRICK) + chimney(-1.7, -1.4, 1.2, 1.5 + h * 0.45) + (n > 2 ? chimney(-0.9, -1.5, 1.2, 1.1 + h * 0.45) : '')
      + box(-0.6, -1.3, 1.2, 2, 2.2, h, '#b5432a') + windowsL(0.9, -0.35, 1.5, 3, Math.floor(h / 0.65), 0.6, 0.62, 0.35, 0.32, up ? '#fff3a8' : GLASS) + windowsR(1.4, -1, 1.5, 3, Math.floor(h / 0.65), 0.68, 0.62, 0.4, 0.32)
      + windowsL(1.4, -1.6, 0.4, 5, 1, 0.65, 1) + (up ? stand(0.4, -0.2, 1.2 + h, '<circle r="15" cy="-14" fill="#ffe08a" opacity=".5"/><circle r="6" cy="-14" fill="#fff3a8"/><path d="M0-8V0" stroke="#57251a" stroke-width="3"/>') : '')
      + stand(-1.45, -1.15, 3 + h * 0.45, '<g class="smoke" fill="#fff3d9"><circle cy="-10" r="8"/><circle cx="9" cy="-24" r="11"/><circle cx="24" cy="-40" r="8" opacity=".7"/></g>');
  } },
  robo: { x: 7.5, y: -11.2, draw: (n, up) => box(-2, -2, 0, 3.8, 2, 1.6, STEEL) + flat(-1.7, -1.7, 1.61, 3.2, 1.4, BLUE) + windowsL(0, -1.7, 0.5, 4, 1, 0.9, 1, 0.6, 0.6, '#8fb9b4') + onRight(1.8, -1.5, 0, 1, 1.1, DARK)
      + times(Math.min(4, 1 + Math.floor(n / 2)), (i) => arm(-1.4 + i * 1.05, 1.1, up ? '#f08a9b' : YELLOW)) + (n > 3 ? crate(1.4, 1.3) + crate(1.4, 1.3, 0.36, RED) : '') + (up ? stand(-0.1, -1, 1.6, '<path d="M0 0c-14-10-14-24-6-25 4 0 6 4 6 6 0-2 2-6 6-6 8 1 8 15-6 25z" fill="#f08a9b"/>') : '') },
  pipeline: { x: -4.5, y: -18, draw: (n, up) => {
    const w = up ? 13 : 8;
    return times(Math.min(4, 1 + Math.floor(n / 2)), (i) => shadow(-1.5 + i * 1.25, -0.8, 0.55) + ball(-1.5 + i * 1.25, -0.8, 0.85, 19, i % 2 ? '#8a3a1c' : ORANGE) + line(DARK, 3, [-1.9 + i * 1.25, -0.4, 0], [-1.7 + i * 1.25, -0.4, 0.5]))
      + times(Math.min(3, Math.ceil(n / 2)), (i) => line(dark(WOOD), w + 2, [-2.4, 0.5 + i * 0.6, 0.35], [1.6, 0.5 + i * 0.6, 0.35], [1.6, 2.3 + i * 0.1, 0.35]) + line(['#e07a48', ORANGE, YELLOW][i], w - 2, [-2.4, 0.5 + i * 0.6, 0.45], [1.6, 0.5 + i * 0.6, 0.45], [1.6, 2.3 + i * 0.1, 0.45]))
      + stand(1.9, 0.4, 0.5, `<circle r="9" fill="none" stroke="${RED}" stroke-width="4"/><path d="M-9 0H9M0-9V9" stroke="${RED}" stroke-width="2.500"/>`);
  } },
  luft: { x: 20.5, y: -4.4, draw: (n, up) => {
    const count = Math.min(3, Math.ceil(n / 2));
    return cyl(0, 0, 0, 1.7, 0.15, WOOD, CREAM) + stand(0, 0, 0.15, `<path d="M-14 0l14 7 14-7-14-7z" fill="${RED}"/>`) + line(DARK, 2, [-0.8, 0.8, 0.2], [-0.3, 0.3, 2.6]) + line(DARK, 2, [0.8, -0.8, 0.2], [0.3, -0.3, 2.6])
      + stand(0, 0, 2.6, `<g class="bob">${times(count, (i) => {
        const x = (i - (count - 1) / 2) * 34, c = [RED, ORANGE, TEAL][i];
        return `<path d="M${x - 14}-22L${x - 6} 0M${x + 14}-22L${x + 6} 0" stroke="${DARK}" stroke-width="2"/><path d="M${x} -78q24 2 24 28 0 14-14 30h-20q-14-16-14-30 0-26 24-28z" fill="${c}"/><path d="M${x} -78q24 2 24 28 0 14-14 30h-5q9-26-5-58z" fill="${dark(c)}"/><path d="M${x} -78q7 24 0 58h-7q-9-34 7-58z" fill="${CREAM}"/>`;
      })}<path d="M${-18 - count * 12} 0h${36 + count * 24}l-8 14H${-10 - count * 12}z" fill="${WOOD}"/>${times(2 + count, (i) => `<use href="#b" x="${-16 - count * 6 + i * 13}" y="-22" width="7" height="23"/>`)}${up ? `<path d="M${-22 - count * 12} 20q8 8 16 0t16 0 16 0 16 0" fill="none" stroke="#fff" stroke-width="3"/>` : ''}</g>`);
  } },
  orbit: { x: 3.5, y: -18, draw: (n) => {
    const h = 58 + n * 9;
    return cyl(0, 0, 0, 1.9, 0.2, STEEL, '#cdb39a') + stand(0, 0, 0.21, `<ellipse rx="34" ry="17" fill="none" stroke="${RED}" stroke-width="4"/>`)
      + box(-1.5, -1, 0.2, 0.5, 0.5, 2.4 + n * 0.3, ROOF) + times(4, (i) => line(CREAM, 2, [-1, -0.5, 0.6 + i * 0.6], [-1.5, -0.5, 1.1 + i * 0.6]))
      + stand(0, 0, 0.2, `<g class="hover">${n > 2 ? `<path d="M-24-4v-34q3-10 7-12v46zM24-4v-34q-3-10-7-12v46z" fill="${ORANGE}"/>` : ''}<path d="M-12-8l-14 18 16-6zM12-8l14 18-16-6z" fill="${ROOF}"/><path d="M0-${h}q17 20 14 ${h - 24}l-3 16h-22l-3-16Q-17-${h - 20} 0-${h}z" fill="${CREAM}"/><path d="M0-${h}q17 20 14 ${h - 24}l-3 16H2q9-40-2-${h - 8}z" fill="#cdb39a"/><path d="M0-${h}q9 10 12 23H-12Q-9-${h - 10} 0-${h}z" fill="${RED}"/><circle cy="-${h - 36}" r="6" fill="#3b1610"/><circle cy="-${h - 36}" r="3.500" fill="#8fb9b4"/></g>`);
  } },

  // ---------- Vertrieb ----------
  stand: { x: -6.8, y: 4.4, draw: (n, up) => grid(Math.min(4, Math.ceil(n / 1.5)), 2, 2.3, 2.1, (x, y) => umbrella(x - 1, y - 1.4) + (up ? umbrella(x - 0.1, y - 1.2, ORANGE, CREAM) : '') + table(x - 1.5, y - 1) + times(3, (i) => bottle(x - 1.25 + i * 0.35, y - 0.7, 0.65, 18))) },
  kiosk: { x: -13, y: 4.4, draw: (n, up) => grid(Math.min(4, Math.ceil(n / 1.5)), 2, 2.4, 2.3, (x, y) => {
    const a = x - 2, b = y - 1.8;
    return box(a, b, 0, 1.6, 1.3, 1.5, CREAM) + onLeft(b + 1.3, a + 0.2, 0.7, 1.2, 0.6, DARK) + times(3, (i) => bottle(a + 0.45 + i * 0.35, b + 1.32, 0.72, 14)) + box(a - 0.1, b - 0.1, 1.5, 1.8, 1.5, 0.15, ROOF)
      + times(6, (i) => poly(i % 2 ? CREAM : RED, [a + i * 0.27, b + 1.3, 1.5], [a + 0.27 + i * 0.27, b + 1.3, 1.5], [a + 0.27 + i * 0.27, b + 1.75, 1.2], [a + i * 0.27, b + 1.75, 1.2])) + (up ? box(a + 1.75, b + 0.5, 0, 0.25, 0.7, 0.8, WOOD) + onRight(a + 2, b + 0.55, 0.3, 0.6, 0.45, '#fff') : '');
  }) },
  garten: { x: 0, y: 4.4, draw: (n, up) => tree(-2, -1.7, '#7f9a34') + (n > 3 ? tree(1.9, -1.9, '#7f9a34') : '')
      + (up ? cyl(0.1, -1.6, 0, 0.75, 0.25, WOOD) + person(-0.1, -1.6, RED) + person(0.4, -1.5, TEAL, '#c98a2b') + stand(0.1, -1.6, 1.75, `<path d="M-32 6L0-14 32 6 0 20z" fill="${ROOF}"/><path d="M0-14L32 6 0 20z" fill="${dark(ROOF)}"/>`) : '')
      + grid(n, 3, 1.55, 1.35, (x, y) => table(x - 2.1, y - 0.5, 1.15) + bottle(x - 1.7, y - 0.2, 0.65, 16) + bottle(x - 1.3, y - 0.2, 0.65, 16)) },
  markt: { x: -19.3, y: 4.4, draw: (n, up) => box(-2.2, -2, 0, 3, 2.2, 1.5, '#f2cf8f') + flat(-2, -1.8, 1.51, 2.6, 1.8, '#c98a45') + onLeft(0.2, -2.2, 1.05, 3, 0.45, 'var(--l2)') + wallText(-0.7, 0.2, 1.15, 'l', 12, '#fff', 'Getränke') + onLeft(0.2, -1.9, 0, 0.8, 0.9, DARK) + onLeft(0.2, -0.7, 0.3, 1.2, 0.55, GLASS)
      + times(n, (i) => times(1 + ((i + n) % 3), (k) => crate(-2.1 + (i % 4) * 0.85, 0.65 + Math.floor(i / 4) * 0.7, k * 0.36, [ORANGE, RED, YELLOW][(i + k) % 3])))
      + (up ? line(DARK, 4, [1.8, 0.2, 0], [1.8, 0.2, 1.8]) + stand(1.8, 0.2, 1.8, `<path d="M0-22l6 8 10-3-2 10 9 6-10 4 1 10-10-4-7 8-4-10-10 1 4-10-8-7 10-3-1-10 9 4z" fill="${YELLOW}"/><text y="4" text-anchor="middle" font-size="13" font-weight="700" fill="${RED}">%</text>`) : '') },
  kette: { x: 7, y: 4.6, draw: (n, up) => {
    const w = 3 + Math.min(4, n) * 0.35;
    return box(-2.4, -2.1, 0, w, 2.5, 1.7, CREAM) + box(-2.4, -2.1, 1.7, w, 2.5, 0.45, RED) + wallText(-2.4 + w / 2, 0.4, 1.78, 'l', 14, '#fff', 'Supermarkt') + onLeft(0.4, -2.1, 0.2, w - 1.7, 1, '#b87a5c') + onLeft(0.4, w - 3.7, 0, 0.9, 1.25, DARK)
      + times(Math.min(4, Math.ceil(n / 1.5)), (i) => car(-1.4 + i * 1.25, 1.5, [BLUE, YELLOW, RED, TEAL][i])) + (up ? line(DARK, 4, [2.4, 0.9, 0], [2.4, 0.9, 1.6]) + bottle(2.4, 0.9, 1.5, 46) : '');
  } },
  imbiss: { x: 14, y: 4.6, draw: (n, up) => grid(Math.min(3, Math.ceil(n / 2)), 1, 0, 0, () => '') + box(-2, -1.8, 0, 2.6 + (n > 2 ? 0.8 : 0), 2, 1.3, YELLOW) + box(-2.1, -1.9, 1.3, 2.8 + (n > 2 ? 0.8 : 0), 2.2, 0.25, RED) + windowsL(0.2, -1.8, 0.35, n > 2 ? 4 : 3, 1, 0.8, 1, 0.6, 0.6, '#fff3d9')
      + stand(-0.6, -0.9, 1.55, `<g transform="scale(${1 + n * 0.06})"><path d="M-24 0q0 7 8 7h32q8 0 8-7z" fill="#d99a4c"/><path d="M-26-7h52v7h-52z" fill="#6d3a1c"/><path d="M-27-10q7 6 13 0t13 0 13 0 15 0v4h-54z" fill="#8ea53a"/><path d="M-25-11q3-20 25-20t25 20z" fill="#e8a850"/><path d="M4-31q18 2 21 20H11q2-12-7-20z" fill="#b8752c"/></g>`)
      + times(Math.min(3, Math.ceil(n / 2)), (i) => car(-1.3 + i * 1.7, 1.2, [RED, BLUE, CREAM][i])) + (up ? cyl(1.9, -0.6, 0, 0.5, 1.5, RED, CREAM) + line(CREAM, 5, [1.9, -0.6, 1.5], [2.2, -0.6, 2.3]) : '') },
  export: { x: -9.5, y: 12.2, draw: (n, up) => flat(-2.8, 0.2, 0, 5.6, 1.9, '#a89488') + times(5, (i) => flat(-2.4 + i * 1.1, 1.1, 0.01, 0.6, 0.12, '#fff'))
      + grid(Math.min(6, n), 3, 1.35, 0.95, (x, y) => box(x - 2.4, y - 2.1, 0, 1.2, 0.7, 0.62, [RED, BLUE, ORANGE][Math.round(x + y) % 3])) + (n > 3 ? box(-2.4, -2.1, 0.62, 1.2, 0.7, 0.62, YELLOW) : '')
      + stand(0, 1, 0.45, `<g class="bob">${up ? `<path d="M-50 20q-14 6-26 4M-46 27q-10 6-22 6" stroke="#fff" stroke-width="3" fill="none"/>` : ''}<path d="M4-4L48-34l12 2-30 38z" fill="#e3cba6"/><path d="M-52-34q8-6 16 0l92 46q14 9 8 14-8 5-24-2L-44-16q-8-6-8-18z" fill="${CREAM}"/><path d="M-40-14L40 24q16 7 24 2-3 8-24 1L-38-8z" fill="${RED}"/><path d="M-52-34l-8-22 12 1 16 24z" fill="${RED}"/><path d="M-2 6l-34 32 13 3L26 18z" fill="#cdb39a"/><path d="M48 9l10 5-3 5-10-4z" fill="#3b1610"/></g>`) },
  arena: { x: -1.5, y: 12.4, draw: (n, up) => {
    const h = 0.7 + n * 0.2;
    const [, cy] = at(0, 0, h);
    return cyl(0, 0, 0, 2.5, h, '#e8c998', ROOF) + times(9, (i) => { const a = Math.PI * (0.1 + i * 0.1); return `<path d="M${-85 * Math.cos(a)} ${42 * Math.sin(a) - 4}v${-h * 18}" stroke="${ROOF}" stroke-width="7"/>`; })
      + `<ellipse cy="${cy}" rx="85" ry="42" fill="${CREAM}"/><ellipse cy="${cy}" rx="78" ry="38" fill="${BRICK}"/><ellipse cy="${cy + 4}" rx="62" ry="29" fill="#e9a552"/><ellipse cy="${cy + 8}" rx="50" ry="22" fill="#7f9a34"/><path d="M-25 ${cy - 4}l50 25M12 ${cy - 11}l25 12M-37 ${cy + 7}l25 12" stroke="#fff" stroke-width="1.500"/><ellipse cy="${cy + 8}" rx="11" ry="5.500" fill="none" stroke="#fff" stroke-width="1.500"/>`
      + [[-1.2, -2.3], [2, -1.6]].map(([x, y]) => line(DARK, 4, [x, y, 0.4], [x, y, h + 1.9]) + stand(x, y, h + 1.9, '<rect x="-14" y="-9" width="28" height="14" rx="3" fill="#fff3a8"/>')).join('') + (up ? stand(0, 0, h + 0.9, `<path class="steam" d="M0 0v-16M-22 6l-8-18M22 6l8-18" stroke="${YELLOW}" stroke-width="4" stroke-linecap="round"/><circle cy="-24" r="7" fill="${RED}"/><circle cx="-33" cy="-18" r="6" fill="${ORANGE}"/><circle cx="33" cy="-18" r="6" fill="${CREAM}"/>`) : '');
  } },
  abo: { x: 6.5, y: 12.2, draw: (n, up) => box(-2.2, -2, 0, 2.2, 1.8, 1.2, TEAL) + onLeft(-0.2, -1.9, 0, 1.4, 0.9, DARK) + times(3, (i) => onLeft(-0.2, -1.9, 0.2 + i * 0.25, 1.4, 0.05, WOOD)) + flat(-2, -1.8, 1.21, 1.8, 1.4, up ? YELLOW : '#8fb9a8')
      + times(Math.min(3, 1 + Math.floor(n / 3)), (i) => cyl(-1 + i * 1.6, 1, 0, 0.65, 0.12, DARK, up ? YELLOW : CREAM)) + times(n, (i) => drone(-1.6 + (i % 3) * 1.6, 0.9 - Math.floor(i / 3) * 1.6, 1.4 + (i % 2) * 0.8 + Math.floor(i / 3) * 0.9, 0.7)) },
  station: { x: -4.5, y: 18.6, draw: (n) => dome(-1, -0.9, 0, 1 + n * 0.05, CREAM, 0.75) + onLeft(0.05, -0.7, 0, 0.5, 0.6, DARK) + (n > 2 ? dome(1.2, -1.4, 0, 0.7, STEEL, 0.8) : '') + (n > 4 ? dome(-1.6, 1.1, 0, 0.6, STEEL, 0.8) : '')
      + cyl(0.9, 0.9, 0, 0.35, 0.8, DARK) + stand(0.9, 0.9, 1.3, `<g transform="rotate(-28) scale(${0.85 + n * 0.06})"><ellipse rx="32" ry="18" fill="#cdb39a"/><ellipse cy="-4" rx="32" ry="17" fill="#fff"/><path d="M-10-6L0-30 10-6" stroke="${DARK}" stroke-width="2.500" fill="none"/><circle cy="-31" r="4.500" fill="${RED}"/></g>`) },
};

export function tree(x, y, c, k = 1) {
  return stand(x, y, 0, `<ellipse cx="5" rx="20" ry="8" fill="#3b1610" opacity=".18"/><path d="M-3 0v-20h6V0z" fill="#57251a"/><circle cx="-7" cy="-27" r="13" fill="${c}"/><circle cx="2" cy="-37" r="16" fill="${c}"/><circle cx="9" cy="-27" r="12" fill="${dark(c)}"/><path d="M2-53a16 16 0 0 1 10 28q-1-16-10-28z" fill="${dark(c)}"/>`, k);
}
const pine = (c, k) => `<g transform="scale(${k})"><ellipse cx="4" rx="16" ry="7" fill="#3b1610" opacity=".18"/><path d="M-3 0v-10h6V0z" fill="#57251a"/><path d="M0-58l17 26h-7l13 24h-46l13-24h-7z" fill="${c}"/><path d="M0-58l17 26h-7l13 24H4z" fill="${dark(c)}"/></g>`;
const palm = (k) => `<g transform="scale(${k * 0.62})"><ellipse rx="22" ry="8" fill="#3b1610" opacity=".18"/><path d="M0 0q-8-50 6-90" fill="none" stroke="#8a4a35" stroke-width="9"/><path d="M6-90q-34-26-58 6 30-12 58-6zM6-90q34-28 60 4-32-10-60-4zM6-90q-26-6-40 34 14-26 40-34zM6-90q30-4 42 32-16-24-42-32z" fill="#6d8a2c"/></g>`;

// ---------- Verbesserungen, die als eigenes Objekt auf dem Gelände stehen ----------
const board = (a, b, text, bg, ink) => box(-1.3, 0, 0, 0.15, 0.15, 1, DARK) + box(1.1, 0, 0, 0.15, 0.15, 1, DARK) + box(-1.6, 0, 0.9, 3.1, 0.15, 1.3, bg) + wallText(-0.05, 0.15, 1.62, 'l', 15, ink, a) + wallText(-0.05, 0.15, 1.12, 'l', 12, ink, b) + text;
const barrel = (x, y, z = 0) => cyl(x, y, z, 0.32, 0.62, WOOD, '#8a3a1c');
export const EXTRAS = {
  loeffel: { x: 1.6, y: -1.7, art: () => stand(0, 0, 0, `<ellipse rx="12" ry="5" fill="#3b1610" opacity=".2"/><path d="M0 0L10-62" stroke="${WOOD}" stroke-width="6" stroke-linecap="round"/><ellipse cx="12" cy="-74" rx="10" ry="15" fill="${WOOD}" transform="rotate(9 12 -74)"/><ellipse cx="11" cy="-74" rx="6" ry="10" fill="#7d4529" transform="rotate(9 12 -74)"/>`) },
  oma: { x: -10.4, y: -2.6, art: () => person(0, 0, '#9c5f8a', '#f1e2cd') + stand(0, 0, 0, '<circle cy="-37" r="4" fill="#f1e2cd"/><path d="M-5-20h10v12H-5z" fill="#fff"/>') },
  korken: { x: -3.6, y: -1.7, art: () => box(-0.6, -0.5, 0, 1.2, 0.9, 0.55, WOOD) + times(9, (i) => stand(-0.4 + (i % 3) * 0.4, -0.35 + Math.floor(i / 3) * 0.3, 0.6, `<ellipse rx="6" ry="4" fill="${[YELLOW, RED, CREAM][i % 3]}"/>`)) },
  forschung: { x: -17.5, y: -10, art: () => box(-1, -0.8, 0, 2, 1.5, 1.2, '#ffffff') + flat(-1, -0.8, 1.21, 2, 1.5, TEAL) + windowsL(0.7, -0.8, 0.4, 2, 1, 0.9, 1, 0.6, 0.5, '#8fb9b4') + stand(0, 0, 1.2, `<path d="M-4-26v10l-9 14q-2 6 4 6H9q6 0 4-6L4-16v-10z" fill="#fff"/><path d="M-8-8L-13 0q-2 4 4 4H9q6 0 4-4L8-8z" fill="${ORANGE}"/><path d="M-7-27H7" stroke="#3b1610" stroke-width="3"/>`) },
  flyer: { x: -16.2, y: 2.4, art: () => cyl(0, 0, 0, 0.42, 1.7, CREAM) + stand(0, 0, 0.5, `<path d="M-12-20l10 4v14l-10-4zM1-14l9-3v14L1 0zM-10-36l9 3v11l-9-3z" fill="${RED}"/><path d="M1-34l10-3v13L1-21z" fill="${YELLOW}"/>`) + dome(0, 0, 1.7, 0.5, TEAL, 0.6) },
  palette: { x: 4.4, y: -7.4, art: () => grid(4, 2, 1.1, 1, (x, y) => box(x - 1, y - 0.8, 0, 0.95, 0.8, 0.14, WOOD) + times(3, (k) => box(x - 0.95, y - 0.75, 0.14 + k * 0.38, 0.85, 0.7, 0.34, [ORANGE, RED, YELLOW][k]))) },
  azubi: { x: 4.4, y: -1.5, art: () => person(-0.4, 0, BLUE, '#c98a2b') + person(0.7, 0.2, BLUE) },
  sirup: { x: 5.2, y: -3.6, art: () => barrel(-0.5, -0.5) + barrel(0.35, -0.5) + barrel(-0.1, 0.2) + barrel(-0.1, -0.3, 0.62) },
  spedition: { x: 2.9, y: 6.7, art: () => box(-0.4, -0.3, 0, 0.8, 0.6, 0.9, YELLOW) + onLeft(0.3, -0.25, 0.4, 0.5, 0.35, '#fff') + person(0.9, 0.1, ORANGE) },
  pfand: { x: -9.9, y: 2.2, art: () => box(-0.6, -0.4, 0, 1.2, 0.8, 1.5, TEAL) + onLeft(0.4, -0.4, 0.8, 0.5, 0.4, DARK) + onLeft(0.4, 0.2, 0.7, 0.25, 0.5, YELLOW) + bottle(0.9, 0.5, 0, 20) },
  roboter: { x: 11.4, y: -1.6, art: () => arm(-0.9, 0) + arm(1, 0, ORANGE) },
  stadion: { x: 2.6, y: 9.9, art: () => board('Trink', 'Spezi!', '', RED, '#fff') },
  leitung: { x: -3.4, y: -6.2, art: () => person(0, 0, RED, '#c98a2b') + stand(0.3, 0, 0.7, `<path d="M0 0l22-10V8L0 4z" fill="${YELLOW}"/><path d="M27-8l7-4M28 0h8M27 6l7 4" stroke="#3b1610" stroke-width="2.500" stroke-linecap="round"/>`) },
  spion: { x: -8.8, y: 16.2, art: (s) => person(0.35, -0.2, '#b58a52') + stand(0.35, -0.2, 0, '<path d="M-10-32h20l-4-3-1-6H-5l-1 6z" fill="#57251a"/>') + tree(0, 0.4, s.tree, 0.85) },
  jingle: { x: -13.4, y: 11.4, art: () => line(DARK, 4, [-0.5, 0, 0], [0, 0, 3.6]) + line(DARK, 4, [0.5, 0, 0], [0, 0, 3.6]) + times(3, (i) => line(RED, 3, [-0.4 + i * 0.12, 0, 0.7 + i * 0.9], [0.4 - i * 0.12, 0, 0.7 + i * 0.9])) + stand(0, 0, 3.6, `<circle r="6" fill="${RED}"/><path class="steam" d="M-12-10q-8 10 0 20M12-10q8 10 0 20M-20-16q-13 16 0 32M20-16q13 16 0 32" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/>`) },
  bio: { x: 5, y: 18.6, art: (s) => grid(6, 3, 1.5, 1.6, (x, y) => tree(x - 1.5, y - 0.8, s.tree, 0.85) + stand(x - 1.5, y - 0.8, 0, `<g fill="${ORANGE}"><circle cx="-9" cy="-20" r="3.500"/><circle cx="-1" cy="-32" r="3.500"/><circle cx="8" cy="-23" r="3.500"/><circle cx="4" cy="-39" r="3.500"/></g>`)) },
  zero: { x: -5.9, y: 9.7, art: () => board('Neu:', '0 % Zucker', '', '#3b1610', YELLOW) },
  hochregal: { x: 12.6, y: -8.4, art: () => times(5, (k) => box(-1.6, -0.5, k * 0.6, 3.2, 0.9, 0.08, ROOF) + times(4, (i) => box(-1.5 + i * 0.78, -0.4, 0.08 + k * 0.6, 0.62, 0.7, 0.38, [ORANGE, YELLOW, RED, CREAM][(i + k) % 4]))) + times(3, (i) => line(ROOF, 4, [-1.6 + i * 1.6, 0.4, 0], [-1.6 + i * 1.6, 0.4, 3])) },
  sommelier: { x: -1.4, y: -5.6, art: () => table(-0.9, -0.3, 1.8) + ['#ffd23f', '#9c1436', '#2f5f8a', '#c9a227'].map((c, i) => stand(-0.6 + i * 0.42, 0, 0.65, `<path d="M-4-14h8l-1 14h-6z" fill="${c}"/><path d="M1-14h3l-1 14H1z" fill="${dark(c)}"/>`)).join('') + person(-1.2, 0.5, '#3b1610', '#f1e2cd') },
  planung: { x: 4.6, y: -13.2, art: () => times(3, (i) => box(-1.2 + i * 0.8, -0.4, 0, 0.65, 0.8, 1.5, '#5c4d52') + times(4, (k) => onLeft(0.4, -1.1 + i * 0.8, 0.3 + k * 0.28, 0.42, 0.1, k % 2 ? YELLOW : '#8fb9b4'))) },
  filmstar: { x: 11, y: 2.2, art: () => flat(-1.3, -0.4, 0.02, 2.6, 0.8, RED) + person(0, 0, YELLOW, '#c98a2b') + stand(0, 0, 1.7, `<path d="M0-14l4 9 10 1-8 7 3 10-9-6-9 6 3-10-8-7 10-1z" fill="${YELLOW}"/>`) },
  glas: { x: 17.2, y: -1.8, art: () => box(-0.6, -0.6, 0, 1.2, 1, 1, BRICK) + onLeft(0.4, -0.3, 0.15, 0.6, 0.5, YELLOW) + box(-0.2, -0.4, 1, 0.4, 0.4, 0.8, ROOF) + bottle(1.1, 0.2, 0, 26) + bottle(1.5, 0.4, 0, 26) },
  waechter: { x: 23.4, y: -2, art: () => box(-0.5, -0.5, 0, 1, 1, 1.4, CREAM) + gable(-0.65, -0.65, 1.4, 1.3, 1.3, 0.6, ROOF, CREAM) + onLeft(0.5, -0.3, 0.6, 0.6, 0.5, YELLOW) + person(1.1, 0.4, '#3b1610') + stand(1.3, 0.5, 0.4, '<path d="M0 0l34 10v14z" fill="#fff3a8" opacity=".6"/>') },
  quelle: { x: 1, y: 22.4, art: () => { const r = [[-32, -10, 13], [30, -6, 11], [-6, 17, 9], [16, 14, 7]]; return `<ellipse rx="56" ry="26" fill="#c9b196"/><ellipse rx="48" ry="21" fill="#5d8f97"/><path d="M-26-4q8-5 16 0M4 6q8-5 16 0" stroke="#a9cfca" stroke-width="3" fill="none"/>` + r.map(([x, y, k]) => `<path d="M${x - k} ${y}l${k * 0.5}-${k}h${k}l${k * 0.6} ${k}z" fill="#a89488"/>`).join('') + '<path class="steam" d="M0 0v-24M-5 0q-1-20-10-18M5 0q1-20 10-18" stroke="#d8efec" stroke-width="4" fill="none" stroke-linecap="round"/>'; } },
  schwarm: { x: 12.4, y: -12.6, art: () => times(5, (i) => stand(-1.4 + i * 0.7, (i % 2) * 0.9 - 0.4, 0, `<ellipse rx="9" ry="4" fill="#3b1610" opacity=".2"/><rect x="-7" y="-15" width="14" height="12" rx="4" fill="${STEEL}"/><rect x="-5" y="-26" width="10" height="9" rx="3" fill="${YELLOW}"/><path d="M-3-22h2M1-22h2" stroke="#3b1610" stroke-width="2"/><path d="M-4-3v3M4-3v3" stroke="#3b1610" stroke-width="3"/>`)) },
  hymne: { x: -16.4, y: -6.8, art: () => line(CREAM, 4, [0, 0, 0], [0, 0, 3.6]) + stand(0, 0, 3.6, `<path d="M2 0q14-8 26 0t24 0v28q-12 8-24 0T2 28z" fill="var(--l1)"/><path d="M2 14q14-8 26 0t24 0v14q-12 8-24 0T2 28z" fill="var(--l2)"/>`) },
  fusion: { x: 9.6, y: -17, art: () => cyl(0, 0, 0, 1.6, 0.8, STEEL) + dome(0, 0, 0.8, 1.35, BLUE, 0.9) + stand(0, 0, 1.6, `<g class="glow"><circle r="16" fill="#fff3a8" opacity=".55"/><circle r="8" fill="#fff"/></g><ellipse rx="30" ry="10" fill="none" stroke="${YELLOW}" stroke-width="3"/>`) },
  kult: { x: 11.8, y: 10.6, art: () => box(-0.9, -0.9, 0, 1.8, 1.8, 0.5, STEEL) + box(-0.6, -0.6, 0.5, 1.2, 1.2, 0.6, CREAM) + stand(0, 0, 1.1, '<g transform="translate(-15 -98) scale(.5)"><path d="M22 14h16v40c0 18 18 24 18 48v82c0 9-5 14-13 14H17c-8 0-13-5-13-14v-82c0-24 18-30 18-48z" fill="#ffd23f"/><path d="M38 14v40c0 18 18 24 18 48v82c0 9-5 14-13 14h-8c8 0 11-5 11-14v-80c0-24-16-30-16-50V14z" fill="#b8860b"/></g>') },
  nacht: { x: 0, y: -1.15, art: () => [-17, -11, -5.5, 6.6, 13.8, 19].map((x) => line(DARK, 4, [x, 0, 0], [x, 0, 2.1]) + stand(x, 0, 2.1, '<circle r="13" fill="#fff3a8" opacity=".5"/><circle r="5.500" fill="#fff3a8"/>')).join('') },
};
// Diese Verbesserungen verändern Verwaltung, Flasche oder Straße statt ein eigenes Objekt zu bekommen.
export const AT_OFFICE = ['schicht', 'neon', 'solar'];
export const AT_HERO = ['etikett', 'legende'];

export const OFFICE = { x: -6.6, y: -4.6 };
/** Verwaltung mit Firmenschild. has(id) sagt, welche Verbesserungen gekauft sind. */
export function office(name, has) {
  const roof = 3.1;
  return box(-2.2, -1.7, 0, 4.2, 3, 2, '#f1c98f') + gable(-2.4, -1.9, 2, 4.6, 3.4, 1.3, ROOF, '#f1c98f')
    + (has('solar') ? times(3, (i) => poly(BLUE, [-2 + i * 1.35, 1.2, 2.18], [-0.85 + i * 1.35, 1.2, 2.18], [-0.85 + i * 1.35, 0.15, 3], [-2 + i * 1.35, 0.15, 3])) : '')
    + onLeft(1.3, -2.05, 1.15, 3.9, 0.7, '#3b1610') + wallText(-0.1, 1.3, 1.36, 'l', Math.min(17, 170 / Math.max(1, name.length)), YELLOW, name.replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]), 'Shrikhand,Georgia,serif')
    + onLeft(1.3, -1.9, 0, 1.3, 0.95, DARK) + times(3, (i) => onLeft(1.3, -1.9, 0.2 + i * 0.25, 1.3, 0.05, WOOD)) + onLeft(1.3, 0, 0.3, 0.6, 0.55, GLASS) + onLeft(1.3, 0.95, 0.3, 0.6, 0.55, GLASS) + onRight(2, -0.9, 0.7, 1.2, 0.7, '#e9b45c')
    + (has('schicht') ? stand(2, -0.2, 2.45, `<ellipse rx="11" ry="13" fill="${CREAM}" stroke="#3b1610" stroke-width="2.500"/><path d="M0 0v-8M0 0l5 1" stroke="#3b1610" stroke-width="2.500" stroke-linecap="round"/>`) : '')
    + (has('neon') ? line(DARK, 4, [-1.3, -0.2, roof], [-1.3, -0.2, roof + 0.9]) + line(DARK, 4, [1, -0.2, roof], [1, -0.2, roof + 0.9]) + stand(-0.15, -0.2, roof + 1.5, `<g class="glow"><rect x="-46" y="-24" width="92" height="34" rx="17" fill="#3b1610" stroke="${RED}" stroke-width="4"/><text y="0" text-anchor="middle" font-size="19" font-family="Shrikhand,Georgia,serif" fill="${YELLOW}">Prickelt!</text></g>`) : '');
}

// ---------- Landschaft je Standort ----------
const mountain = (x, y, w, h) => stand(x, y, 0, `<path d="M0-${h}L${w} ${w * 0.24}L0 ${w * 0.5}L${-w} ${w * 0.1}z" fill="#d98f4e"/><path d="M0-${h}L${w} ${w * 0.24}L0 ${w * 0.5}z" fill="#a8602a"/><path d="M0-${h}L${-w * 0.36}-${h * 0.6}l${w * 0.14} -6 ${w * 0.1} 14 ${w * 0.12}-8 ${w * 0.1} 12 ${w * 0.12}-12 ${w * 0.14} 8z" fill="#fff8ea"/><path d="M0-${h}v${h * 0.4 + 6}l${w * 0.1} 2 ${w * 0.12}-12 ${w * 0.14} 8z" fill="#e3cba6"/>`);
const tower = (x, y, w, h, c) => box(x, y, 0, w, w, h, c) + windowsL(y + w, x + 0.2, 0.35, Math.floor(w / 0.42), Math.floor(h / 0.55), 0.42, 0.52, 0.2, 0.28) + windowsR(x + w, y + 0.2, 0.35, Math.floor(w / 0.42), Math.floor(h / 0.55), 0.42, 0.52, 0.2, 0.28);
const flatHouse = (x, y, c) => box(x, y, 0, 1.7, 1.5, 1.5, c) + gable(x - 0.1, y - 0.1, 1.5, 1.9, 1.7, 0.7, ROOF, c) + windowsL(y + 1.5, x + 0.2, 0.3, 3, 2, 0.5, 0.6, 0.25, 0.35);

/** Boden null heißt: Farbe der Jahreszeit. plants bekommt Laubfarbe, Größe, laufende Nummer und ob es niedrig bleiben muss. */
export const LANDS = {
  alpen: { ground: null, plants: (c, k, i) => (i % 3 ? pine(c, k) : tree(0, 0, c, k)), mark: () => mountain(-2.6, -1.8, 92, 104) + mountain(-0.2, 1, 70, 78) + mountain(2.6, -2.3, 84, 92) },
  hamburg: { ground: null, plants: (c, k) => tree(0, 0, c, k), water: true, mark: () => flatHouse(-3.6, 0, '#c4623a') + box(-0.6, -0.6, 0, 1.2, 1.2, 3.4, '#c4623a') + box(-0.7, -0.7, 3.4, 1.4, 1.4, 0.2, CREAM) + cyl(0, 0, 3.6, 0.42, 0.6, CREAM) + dome(0, 0, 4.2, 0.45, TEAL) + line(TEAL, 4, [0, 0, 4.5], [0, 0, 5.4]) + stand(0, 0.6, 2.8, '<ellipse rx="7" ry="8" fill="#fff"/>') + flatHouse(1.6, -1.4, '#a83a22') },
  berlin: { ground: null, plants: (c, k) => tree(0, 0, c, k), mark: () => flatHouse(-3.6, 0.2, '#e8b87c') + flatHouse(1.6, -2, '#d99a5c') + cyl(0, 0, 0, 0.6, 0.5, STEEL) + stand(0, 0, 0.4, '<path d="M-6 0l3-108h6L6 0z" fill="#f1e2cd"/><path d="M0-108h3L6 0H1z" fill="#b99a80"/><path d="M-2-122h4l-1-34h-2z" fill="#d3202f"/><circle cy="-112" r="17" fill="#d9cfc4"/><path d="M0-129a17 17 0 0 1 0 34q12-17 0-34z" fill="#a89a8d"/><path d="M-17-114h34v5h-34z" fill="#8a4a35"/>') + flatHouse(-0.8, 1.7, '#f2cf8f') },
  kairo: { ground: '#e8b45f', plants: (c, k, i) => (i % 3 ? palm(k) : `<path d="M${-14 * k} 0q${4 * k}-${16 * k} ${16 * k}-${12 * k} ${12 * k} ${2 * k} ${12 * k} ${12 * k}z" fill="#c98434"/>`), mark: () => [[-1.6, -1.4, 100, 92], [2.6, -3, 74, 66], [1.6, 1.4, 48, 42]].map(([x, y, w, h]) => stand(x, y, 0, `<path d="M0-${h}L${w} 0 0 ${w / 2}z" fill="#b87430"/><path d="M0-${h}L${-w} 0 0 ${w / 2}z" fill="#f2c063"/><path d="M0-${h}l${-w * 0.16} ${h * 0.16} ${w * 0.16} ${w * 0.08} ${w * 0.16}-${w * 0.08}z" fill="#fff0c4"/>`)).join('') },
  newyork: { ground: '#c99f78', plants: (c, k, i, low) => (low || i % 2 ? tree(0, 0, c, k * 0.9) : tower(-0.8, -0.8, 1.6, 1.6 + (i % 5) * 0.55, ['#bf6636', '#e0a067', '#a8562f'][i % 3])), mark: () => tower(-3.4, -1.2, 1.7, 4, '#bf6636') + tower(-0.9, -0.9, 1.8, 4.6, '#e7b27a') + box(-0.5, -0.5, 4.6, 1, 1, 0.8, '#e7b27a') + line(DARK, 4, [0, 0, 5.4], [0, 0, 6.6]) + tower(1.8, -2.4, 1.7, 3.6, '#a8562f') + tower(1.4, 0.9, 1.5, 2.4, '#d98f4e') },
  mond: { ground: '#a99ca0', plants: (c, k, i) => (i % 2 ? `<ellipse rx="${26 * k}" ry="${12 * k}" fill="#8d7f86"/><ellipse cx="2" cy="3" rx="${20 * k}" ry="${8 * k}" fill="#bfb3b5"/>` : `<path d="M${-13 * k} 0l${5 * k}-${12 * k} ${10 * k}-${3 * k} ${10 * k} ${13 * k}z" fill="#c4b8b6"/><path d="M${2 * k}-${15 * k}l${10 * k} ${15 * k}h${-7 * k}z" fill="#8d7f86"/>`), noSnow: true, mark: () => stand(0, 0.4, 0, '<ellipse cy="4" rx="60" ry="22" fill="#3b1610" opacity=".2"/><path d="M-22-30l-22 34M22-30l22 34M-8-30L-14 12M8-30l6 42" stroke="#5c4d52" stroke-width="5"/><path d="M-32-50h64v22h-64z" fill="#d99a12"/><path d="M8-50h24v22H8z" fill="#96690a"/><path d="M-24-50q-4-38 24-40 28 2 24 40z" fill="#f1e2cd"/><path d="M0-90q28 2 24 40H8q6-26-8-40z" fill="#b99a80"/><circle cx="-6" cy="-66" r="8" fill="#3b1610"/>') + line(CREAM, 3, [3, 0.4, 0], [3, 0.4, 2.6]) + stand(3, 0.4, 2.6, `<path d="M1 0h34v22H1z" fill="${ORANGE}"/><path d="M1 11h34v11H1z" fill="${RED}"/>`) },
};
export const MARK = { x: -13.2, y: -10.6 };
