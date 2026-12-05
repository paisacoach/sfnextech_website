// Builds the SFNexTech logo set (concept 2B: purple "N" whose last stroke becomes the teal "next" chevron).
// All text is converted to outlines (Roboto Bold / Medium, Apache-2.0), so the files look the same everywhere.
//
// Usage (needs: npm i opentype.js @resvg/resvg-js in some folder, run from there):
//   node build-logos.mjs <dir containing roboto/700Bold/Roboto_700Bold.ttf etc.> <brand dir> <site img dir> [paisa coach icon.png]
import fs from 'node:fs';
import path from 'node:path';
import opentype from 'opentype.js';
import { Resvg } from '@resvg/resvg-js';

const [fontsDir, brandDir, siteImgDir, paisaIcon] = process.argv.slice(2);
const loadFont = rel => opentype.parse(fs.readFileSync(path.join(fontsDir, rel)).buffer);
const bold = loadFont('roboto/700Bold/Roboto_700Bold.ttf');
const medium = loadFont('roboto/500Medium/Roboto_500Medium.ttf');
for (const d of [path.join(brandDir, 'svg'), path.join(brandDir, 'png'), siteImgDir]) fs.mkdirSync(d, { recursive: true });

export const COLORS = {
  light: { n: '#3C3489', next: '#1D9E75', text: '#26215C', nex: '#0F6E56', tag: '#534AB7' },
  dark: { n: '#CECBF6', next: '#5DCAA5', text: '#EEEDFE', nex: '#5DCAA5', tag: '#AFA9EC' },
};
const BRAND_BG = '#26215C';

// The mark occupies exactly 0..98 x 0..92 (stroke included).
const MW = 98, MH = 92;
function mark(c, dx = 0, dy = 0, s = 1) {
  return `<g transform="translate(${r(dx)} ${r(dy)}) scale(${r(s)})">` +
    `<path d="M8 84 L8 8 L50 84" fill="none" stroke="${c.n}" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"/>` +
    `<path d="M50 84 L90 46 L50 8" fill="none" stroke="${c.next}" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"/></g>`;
}
const r = n => Math.round(n * 1000) / 1000;

// Manual glyph layout with kerning (opentype.js's shaper trips on a Roboto GSUB table).
function layout(font, text, x, size) {
  const scale = size / font.unitsPerEm;
  const glyphs = [...text].map(ch => font.charToGlyph(ch));
  const placed = [];
  let cursor = x;
  glyphs.forEach((g, i) => {
    placed.push({ g, x: cursor });
    cursor += g.advanceWidth * scale;
    if (i < glyphs.length - 1) cursor += font.getKerningValue(g, glyphs[i + 1]) * scale;
  });
  return { placed, end: cursor };
}
function textRuns(font, runs, x, baseline, size) {
  const { placed, end } = layout(font, runs.map(q => q.text).join(''), x, size);
  let svg = '', i = 0;
  for (const run of runs) {
    const d = placed.slice(i, i + run.text.length).map(p => p.g.getPath(p.x, baseline, size).toPathData(2)).join(' ');
    svg += `<path d="${d}" fill="${run.fill}"/>`;
    i += run.text.length;
  }
  return { svg, width: end - x };
}
const capHeight = (font, size) => {
  const b = font.charToGlyph('h').getPath(0, 0, size).getBoundingBox();
  return -b.y1;
};
const wordRuns = c => [{ text: 'sf', fill: c.text }, { text: 'nex', fill: c.nex }, { text: 'tech', fill: c.text }];

const doc = (w, h, body, title) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${Math.ceil(w)} ${Math.ceil(h)}" width="${Math.ceil(w)}" height="${Math.ceil(h)}" role="img"><title>${title}</title>${body}</svg>\n`;
function png(svg, width) {
  return new Resvg(svg, { fitTo: { mode: 'width', value: width }, font: { loadSystemFonts: false } }).render().asPng();
}
function write(name, svg, widths) {
  fs.writeFileSync(path.join(brandDir, 'svg', `${name}.svg`), svg);
  for (const w of widths) fs.writeFileSync(path.join(brandDir, 'png', `${name}-${w}.png`), png(svg, w));
  return svg;
}
function tile(size, radius, fill, scaleOfTile) {
  const s = (size * scaleOfTile) / MW;
  return `<rect width="${size}" height="${size}" rx="${radius}" fill="${fill}"/>` +
    mark(COLORS.dark, (size - MW * s) / 2, (size - MH * s) / 2, s);
}

// --- mark only (transparent) ---
const markSvg = {};
for (const mode of ['light', 'dark']) {
  const pad = 11;
  markSvg[mode] = write(`sfnextech-mark-${mode}`, doc(MW + pad * 2, MW + pad * 2, mark(COLORS[mode], pad, pad + (MW - MH) / 2), 'SFNexTech'), [256, 512, 1024]);
}

// --- icon: full-bleed square (Play / LinkedIn / Google crop it themselves) ---
const iconSvg = write('sfnextech-icon', doc(512, 512, tile(512, 0, BRAND_BG, 0.56), 'SFNexTech'), [180, 192, 512, 1024]);

// --- favicon: rounded tile, mark larger so it reads at 16-32 px ---
const favSvg = write('sfnextech-favicon', doc(64, 64, tile(64, 14, BRAND_BG, 0.66), 'SFNexTech'), [32, 48, 64]);

// --- horizontal lockups ---
const lockups = {};
for (const mode of ['light', 'dark']) {
  const c = COLORS[mode];
  const pad = 24, gap = 30, size = 74;
  const textX = pad + MW + gap;
  const cap = capHeight(bold, size);
  const t = textRuns(bold, wordRuns(c), textX, pad + MH / 2 + cap / 2, size);
  lockups[mode] = write(`sfnextech-horizontal-${mode}`,
    doc(textX + t.width + pad, MH + pad * 2, mark(c, pad, pad) + t.svg, 'SFNexTech'), [600, 1200, 2400]);

  const nameSize = 64, tagSize = 24;
  const ncap = capHeight(bold, nameSize);
  const name = textRuns(bold, wordRuns(c), textX, pad + ncap + 2, nameSize);
  const tag = textRuns(medium, [{ text: "Building what's next", fill: c.tag }], textX + 3, pad + MH - 4, tagSize);
  write(`sfnextech-tagline-${mode}`,
    doc(textX + Math.max(name.width, tag.width) + pad, MH + pad * 2, mark(c, pad, pad) + name.svg + tag.svg, "SFNexTech - Building what's next"),
    [600, 1200, 2400]);
}

// --- social share image 1200x630 ---
{
  const c = COLORS.dark;
  const s = 1.9;
  const nameSize = 118, tagSize = 44;
  const name = textRuns(bold, wordRuns(c), 0, 0, nameSize);
  const tag = textRuns(medium, [{ text: "Building what's next", fill: c.tag }], 0, 0, tagSize);
  const groupW = MW * s + 56 + Math.max(name.width, tag.width);
  const x0 = (1200 - groupW) / 2;
  const tx = x0 + MW * s + 56;
  const top = (630 - MH * s) / 2;
  const nameT = textRuns(bold, wordRuns(c), tx, top + capHeight(bold, nameSize) + 4, nameSize);
  const tagT = textRuns(medium, [{ text: "Building what's next", fill: c.tag }], tx + 4, top + MH * s - 6, tagSize);
  const og = doc(1200, 630, `<rect width="1200" height="630" fill="${BRAND_BG}"/>` + mark(c, x0, top, s) + nameT.svg + tagT.svg, 'SFNexTech');
  fs.writeFileSync(path.join(brandDir, 'svg', 'sfnextech-og.svg'), og);
  fs.writeFileSync(path.join(siteImgDir, 'og-image.png'), png(og, 1200));
}

// --- copies the website uses ---
fs.writeFileSync(path.join(siteImgDir, 'logo-light.svg'), lockups.light);
fs.writeFileSync(path.join(siteImgDir, 'logo-dark.svg'), lockups.dark);
fs.writeFileSync(path.join(siteImgDir, 'mark-dark.svg'), markSvg.dark);
fs.writeFileSync(path.join(siteImgDir, '..', '..', 'favicon.svg'), favSvg);
fs.writeFileSync(path.join(siteImgDir, '..', '..', 'favicon-32.png'), png(favSvg, 32));
fs.writeFileSync(path.join(siteImgDir, '..', '..', 'apple-touch-icon.png'), png(iconSvg, 180));
if (paisaIcon) {
  const b64 = fs.readFileSync(paisaIcon).toString('base64');
  const wrap = `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="1024" height="1024"><image width="1024" height="1024" xlink:href="data:image/png;base64,${b64}"/></svg>`;
  fs.writeFileSync(path.join(siteImgDir, 'paisa-coach-icon.png'), png(wrap, 192));
}
console.log('logo set built');
