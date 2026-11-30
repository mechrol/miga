import sharp from 'sharp';
import { mkdir, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = fileURLToPath(new URL('../', import.meta.url));
const source = path.join(root, '../Image_20261130_0001.jpg');
// Ramki zweryfikowane na źródle; zachowują podpis, nadgarstek i strzałki.
const rows = [
  [110, 401, [['A','a',220,399],['Ą','a-ogonek',401,599],['B','b',600,760],['C','c',780,983],['CH','ch',980,1217],['CZ','cz',1212,1445]]],
  [418, 702, [['Ć','c-kreska',249,443],['D','d',448,641],['E','e',641,834],['Ę','e-ogonek',834,1021],['F','f',1022,1202],['G','g',1204,1407]]],
  [718, 1004, [['H','h',268,447],['I','i',456,632],['J','j',638,818],['K','k',825,982],['L','l',996,1203],['Ł','l-kreska',1203,1402]]],
  [1027, 1308, [['M','m',235,440],['N','n',443,640],['Ń','n-kreska',642,833],['O','o',834,1025],['Ó','o-kreska',1029,1210],['P','p',1227,1435]]],
  [1320, 1610, [['R','r',228,400],['RZ','rz',420,619],['S','s',637,835],['SZ','sz',829,1052],['Ś','s-kreska',1050,1244],['T','t',1243,1408]]],
  [1625, 1915, [['U','u',244,453],['W','w',445,630],['Y','y',646,838],['Z','z',838,1020],['Ź','z-kreska',1028,1198],['Ż','z-kropka',1217,1404]]],
];
const staticLetters = new Set('A B C E I L M N O P R S T U W Y'.split(' '));
await mkdir(path.join(root, 'public/alphabet'), { recursive: true });
await mkdir(path.join(root, 'src/data'), { recursive: true });
await mkdir(path.join(root, '.foxora-check'), { recursive: true });
const letters = [];
const sheet = [];
for (const [top, bottom, cells] of rows) {
  for (const [label, id, left, right] of cells) {
    let crop = await sharp(source).extract({ left, top, width: right-left, height: bottom-top }).png().toBuffer();
    // Prostokątne komórki tablicy nachodzą na sąsiednie podpisy / rysunki.
    // Białe maski usuwają wyłącznie fragmenty sąsiadów, nigdy własną dłoń.
    const masks = [];
    const white = (width, height, x, y) => ({ input: { create: { width, height, channels: 3, background: '#fff' } }, left: x, top: y });
    if (id === 'sz' || id === 'w') masks.push(white(13, 220, 0, 0));
    if (id === 'u') masks.push(white(9, 55, right-left-9, bottom-top-55));
    if (masks.length) crop = await sharp(crop).composite(masks).png().toBuffer();
    const tile = await sharp(crop).resize(220, 300, { fit: 'contain', background: '#fff' }).png().toBuffer();
    await writeFile(path.join(root, `public/alphabet/${id}.png`), tile);
    const i = letters.length;
    sheet.push({ input: tile, left: (i % 6)*240+10, top: Math.floor(i/6)*320+10 });
    letters.push({ id, label, dynamic: !staticLetters.has(label), image: `/alphabet/${id}.png` });
  }
}
await sharp({ create: { width: 1440, height: 1920, channels: 3, background: '#d9dfdb' } }).composite(sheet).png().toFile(path.join(root, '.foxora-check/arkusz-kafelkow.png'));
await writeFile(path.join(root, 'src/data/alphabet.ts'), '// Wygenerowane przez npm run setup z tablicy źródłowej.\nexport const alphabet = '+JSON.stringify(letters, null, 2)+' as const;\nexport type Letter = typeof alphabet[number]["label"];\nexport const letterLabels: readonly string[] = alphabet.map(item => item.label);\n');
console.log(`Wycięto ${letters.length} kafelków. Arkusz kontrolny: .foxora-check/arkusz-kafelkow.png`);
