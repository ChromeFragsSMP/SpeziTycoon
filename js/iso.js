// Zeichenwerkzeug für die Ansicht von schräg oben. Eine Kachel ist 56 × 28 Einheiten groß.
// x läuft nach rechts unten, y nach links unten, z nach oben. Licht kommt von links.

export const TILE = 28;
export const at = (x, y, z = 0) => [(x - y) * TILE, (x + y) * TILE / 2 - z * TILE];
const r1 = (n) => Math.round(n * 10) / 10;

const channels = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
export const mix = (a, b, part) => {
  const q = channels(b);
  return '#' + channels(a).map((v, i) => Math.round(v + (q[i] - v) * part).toString(16).padStart(2, '0')).join('');
};
export const lit = (c) => mix(c, '#ffffff', 0.14);
export const dim = (c) => mix(c, '#3b1610', 0.12);
export const dark = (c) => mix(c, '#3b1610', 0.36);

export const poly = (fill, ...pts) => `<path d="M${pts.map((p) => at(...p).map(r1).join(' ')).join('L')}z" fill="${fill}"/>`;
export const line = (colour, width, ...pts) => `<path d="M${pts.map((p) => at(...p).map(r1).join(' ')).join('L')}" fill="none" stroke="${colour}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"/>`;

/** Fläche auf der linken Seite (Ebene y) beziehungsweise auf der rechten Seite (Ebene x). */
export const onLeft = (y, x, z, w, h, fill) => poly(fill, [x, y, z], [x + w, y, z], [x + w, y, z + h], [x, y, z + h]);
export const onRight = (x, y, z, d, h, fill) => poly(fill, [x, y, z], [x, y + d, z], [x, y + d, z + h], [x, y, z + h]);
export const flat = (x, y, z, w, d, fill) => poly(fill, [x, y, z], [x + w, y, z], [x + w, y + d, z], [x, y + d, z]);

export const box = (x, y, z, w, d, h, c) => onLeft(y + d, x, z, w, h, dim(c)) + onRight(x + w, y, z, d, h, dark(c)) + flat(x, y, z + h, w, d, lit(c));

/** Satteldach, First entlang x. wall ist die Farbe des Giebels. */
export const gable = (x, y, z, w, d, h, c, wall) => poly(lit(c), [x, y, z], [x + w, y, z], [x + w, y + d / 2, z + h], [x, y + d / 2, z + h])
  + poly(dark(wall), [x + w, y, z], [x + w, y + d, z], [x + w, y + d / 2, z + h])
  + poly(c, [x, y + d, z], [x + w, y + d, z], [x + w, y + d / 2, z + h], [x, y + d / 2, z + h]);

export function cyl(x, y, z, r, h, c, top = lit(c)) {
  const [cx, cy] = at(x, y, z).map(r1);
  const rx = r1(r * TILE * 1.22);
  const ry = r1(rx / 2);
  const t = r1(cy - h * TILE);
  const s = r1(rx * 0.3);
  const e = r1(ry * 0.954);
  return `<path d="M${cx - rx} ${t}V${cy}A${rx} ${ry} 0 0 0 ${cx + rx} ${cy}V${t}z" fill="${dim(c)}"/><path d="M${cx + s} ${t}V${r1(cy + e)}A${rx} ${ry} 0 0 0 ${cx + rx} ${cy}V${t}z" fill="${dark(c)}"/><ellipse cx="${cx}" cy="${t}" rx="${rx}" ry="${ry}" fill="${top}"/>`;
}

export function dome(x, y, z, r, c, high = 1) {
  const [cx, cy] = at(x, y, z).map(r1);
  const rx = r1(r * TILE * 1.22);
  const ry = r1(rx / 2);
  const h = r1(rx * high);
  return `<path d="M${cx - rx} ${cy}A${rx} ${h} 0 0 1 ${cx + rx} ${cy}A${rx} ${ry} 0 0 1 ${cx - rx} ${cy}z" fill="${c}"/><path d="M${cx} ${cy - h}A${rx} ${h} 0 0 1 ${cx + rx} ${cy}A${rx} ${ry} 0 0 1 ${r1(cx + rx * 0.3)} ${r1(cy + ry * 0.954)}Q${r1(cx + rx * 0.75)} ${r1(cy - h * 0.5)} ${cx} ${cy - h}z" fill="${dark(c)}"/>`;
}

export const ball = (x, y, z, r, c) => {
  const [cx, cy] = at(x, y, z).map(r1);
  return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${c}"/><path d="M${cx} ${cy - r}a${r} ${r} 0 0 1 0 ${2 * r}q${r * 0.9}-${r} 0-${2 * r}z" fill="${dark(c)}"/>`;
};

export const shadow = (x, y, r) => {
  const [cx, cy] = at(x, y).map(r1);
  return `<ellipse cx="${cx}" cy="${cy}" rx="${r1(r * TILE * 1.22)}" ry="${r1(r * TILE * 0.61)}" fill="#3b1610" opacity=".2"/>`;
};

/** Frei gezeichnetes, aufrecht stehendes Bild an einem Punkt. */
export const stand = (x, y, z, art, k = 1) => `<g transform="translate(${at(x, y, z).map(r1).join(' ')})${k === 1 ? '' : ` scale(${k})`}">${art}</g>`;

export const bottle = (x, y, z, h) => {
  const [cx, cy] = at(x, y, z);
  return `<use href="#b" x="${r1(cx - h * 0.15)}" y="${r1(cy - h)}" width="${r1(h * 0.3)}" height="${h}"/>`;
};

/** Text, der an einer Wand klebt: side 'l' oder 'r'. */
export const wallText = (x, y, z, side, size, fill, text, font = 'Outfit,sans-serif') => {
  const [cx, cy] = at(x, y, z).map(r1);
  return `<text transform="matrix(1 ${side === 'l' ? 0.5 : -0.5} 0 1 ${cx} ${cy})" text-anchor="middle" font-size="${size}" font-weight="700" font-family="${font}" fill="${fill}">${text}</text>`;
};

export const person = (x, y, shirt, hair = '#3b1610') => stand(x, y, 0, `<ellipse rx="9" ry="4" fill="#3b1610" opacity=".2"/><path d="M-4 0v-12h8V0z" fill="#3b1610"/><path d="M-6.500-10q0-15 6.500-15t6.500 15z" fill="${shirt}"/><path d="M1-25q5.500 1 5.500 15H2z" fill="${dark(shirt)}"/><circle cy="-29" r="6" fill="#f2b98c"/><path d="M-6-29a6 6 0 0 1 12 0q-6-4-12 0z" fill="${hair}"/>`);
