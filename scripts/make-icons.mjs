import sharp from 'sharp';
import { mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

// Znacznik aplikacji: ten sam znak co w public/favicon.svg (kremowy "M" na zieleni lasu),
// powiększony do rozmiarów instalacyjnych PWA. Znak jest rysowany wektorowo, a PNG-i
// są renderowane lokalnie przez sharp — żadnych zewnętrznych assetów.
const root = fileURLToPath(new URL('../', import.meta.url));
const outDir = path.join(root, 'public/icons');

const FOREST = '#153f35';
const CREAM = '#f5eddb';
const MARK = 'M12 34V15l12 13 12-13v19';

const svg = ({ size, radius, scale }) => {
  const offset = (24 * (1 - scale)).toFixed(3);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 48 48">
  <rect width="48" height="48" rx="${radius}" fill="${FOREST}"/>
  <g transform="translate(${offset} ${offset}) scale(${scale})">
    <path d="${MARK}" fill="none" stroke="${CREAM}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"/>
  </g>
</svg>`;
};

// scale: wielkość znaku względem płótna 48×48.
// - "any" (192/512): znak wypełnia ikonę, tło z zaokrąglonymi narożnikami jak favicon.
// - "maskable" (192/512): tło pełne, znak w bezpiecznej strefie (promień 80% → ok. 40% promienia).
// - apple-touch-icon (180): tło pełne, system iOS nakłada własną maskę.
const variants = [
  { file: 'icon-192.png', size: 192, radius: 13, scale: 1.15 },
  { file: 'icon-512.png', size: 512, radius: 13, scale: 1.15 },
  { file: 'maskable-192.png', size: 192, radius: 0, scale: 0.85 },
  { file: 'maskable-512.png', size: 512, radius: 0, scale: 0.85 },
  { file: 'apple-touch-icon.png', size: 180, radius: 0, scale: 1 },
];

await mkdir(outDir, { recursive: true });
for (const variant of variants) {
  const buffer = await sharp(Buffer.from(svg(variant)))
    .resize(variant.size, variant.size)
    .png({ compressionLevel: 9 })
    .toBuffer();
  await sharp(buffer).toFile(path.join(outDir, variant.file));
  console.log(`Zapisano icons/${variant.file} (${variant.size}×${variant.size}, ${buffer.length} B)`);
}
