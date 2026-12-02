/**
 * Genera los archivos del logo (public/brand/ y public/favicon.svg) desde src/brand/brand.json.
 * El nombre se convierte en trazados con Inter, así los SVG se ven igual en cualquier equipo.
 * Ejecutar con: pnpm brand
 */
import { create } from "fontkit";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import wawoff from "wawoff2";

const root = new URL("../", import.meta.url);
const require = createRequire(import.meta.url);
const { name, mark, colors } = JSON.parse(readFileSync(new URL("src/brand/brand.json", root), "utf8"));
const { light, blue, navy, night, white } = colors;

const fontFile = require.resolve("@fontsource-variable/inter/files/inter-latin-wght-normal.woff2");
const font = create(Buffer.from(await wawoff.decompress(readFileSync(fontFile)))).getVariation({ wght: 600 });
const scale = 1000 / font.unitsPerEm;
const run = font.layout(name);
let advance = 0;
let wordmark = "";
run.glyphs.forEach((glyph, index) => {
  wordmark += glyph.path.scale(scale, -scale).translate(advance, 0).toSVG();
  advance += run.positions[index].xAdvance * scale - 25; // interletraje -0.025em
});
wordmark = wordmark.replace(/-?\d+\.\d+/g, (value) => String(Math.round(Number(value) * 10) / 10));

const rect = ({ x, y, width, height, rx }, fill) =>
  `<rect x="${x}" y="${y}" width="${width}" height="${height}" rx="${rx}" fill="${fill}"/>`;
const blocks = ([low, tall, shelf]) => rect(mark.low, low) + rect(mark.tall, tall) + rect(mark.shelf, shelf);
const tile = (background, palette) => `<rect width="64" height="64" rx="15" fill="${background}"/>${blocks(palette)}`;
const svg = (viewBox, content) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}">${content}</svg>\n`;

// La palabra se alinea con la ficha: tamaño 44 y línea base en y = 48.
const wordWidth = Math.ceil(advance * 0.044);
const lockup = (symbol, color) =>
  svg(`0 0 ${78 + wordWidth} 64`, `${symbol}<path fill="${color}" transform="translate(78 48) scale(0.044)" d="${wordmark}"/>`);

const slug = name.toLowerCase();
const files = {
  [`${slug}-icono-azul.svg`]: svg("0 0 64 64", tile(light, [white, navy, navy])),
  [`${slug}-icono-noche.svg`]: svg("0 0 64 64", tile(night, [light, blue, white])),
  [`${slug}-icono-blanco.svg`]: svg("0 0 64 64", tile(white, [blue, navy, navy])),
  [`${slug}-simbolo.svg`]: svg("8 9 48 46", blocks([light, blue, white])),
  [`${slug}-logo-fondo-oscuro.svg`]: lockup(tile(light, [white, navy, navy]), white),
  [`${slug}-logo-fondo-claro.svg`]: lockup(tile(navy, [light, blue, white]), navy),
  [`${slug}-logo-blanco.svg`]: lockup(blocks([white, white, white]), white),
  [`${slug}-logo-azul-oscuro.svg`]: lockup(blocks([navy, navy, navy]), navy),
};

mkdirSync(new URL("public/brand/", root), { recursive: true });
for (const [file, content] of Object.entries(files)) writeFileSync(new URL(`public/brand/${file}`, root), content);
writeFileSync(new URL("public/favicon.svg", root), files[`${slug}-icono-azul.svg`]);
console.log(`${Object.keys(files).length} archivos de marca generados para ${name}.`);
