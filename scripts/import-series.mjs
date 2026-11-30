import { readFileSync, writeFileSync } from 'node:fs';
import { inflateRawSync } from 'node:zlib';
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';

// Read the central directory: supports stored/deflated ordinary DOCX files,
// including archives with data descriptors. ZIP64/encrypted archives fail closed.
export function documentXml(zip) {
  let end = zip.length - 22;
  while (end >= Math.max(0, zip.length - 65557) && zip.readUInt32LE(end) !== 0x06054b50) end--;
  if (end < 0 || zip.readUInt32LE(end) !== 0x06054b50) throw new Error('Nieprawidłowy ZIP.');
  const count = zip.readUInt16LE(end + 10);
  let offset = zip.readUInt32LE(end + 16);
  for (let i = 0; i < count; i++) {
    if (zip.readUInt32LE(offset) !== 0x02014b50) throw new Error('Nieprawidłowy katalog ZIP.');
    const flags = zip.readUInt16LE(offset + 8);
    const method = zip.readUInt16LE(offset + 10);
    const size = zip.readUInt32LE(offset + 20);
    const plainSize = zip.readUInt32LE(offset + 24);
    const nameLength = zip.readUInt16LE(offset + 28);
    const extraLength = zip.readUInt16LE(offset + 30);
    const commentLength = zip.readUInt16LE(offset + 32);
    const local = zip.readUInt32LE(offset + 42);
    const name = zip.subarray(offset + 46, offset + 46 + nameLength).toString('utf8');
    if (name === 'word/document.xml') {
      if (flags & 1 || size > 8_000_000 || plainSize > 16_000_000) throw new Error('Nieobsługiwany lub za duży DOCX.');
      if (zip.readUInt32LE(local) !== 0x04034b50) throw new Error('Nieprawidłowy wpis ZIP.');
      const start = local + 30 + zip.readUInt16LE(local + 26) + zip.readUInt16LE(local + 28);
      const compressed = zip.subarray(start, start + size);
      const content = method === 0 ? compressed : method === 8 ? inflateRawSync(compressed, { maxOutputLength: 16_000_000 }) : null;
      if (!content || content.length !== plainSize) throw new Error('Nieobsługiwana kompresja lub uszkodzony wpis.');
      return content.toString('utf8');
    }
    offset += 46 + nameLength + extraLength + commentLength;
  }
  throw new Error('Brak word/document.xml.');
}

const decode = text => text.replace(/&#(x[\da-f]+|\d+);|&(amp|lt|gt|quot|apos);/gi, (_, number, entity) => number ? String.fromCodePoint(number[0].toLowerCase() === 'x' ? parseInt(number.slice(1), 16) : Number(number)) : ({ amp: '&', lt: '<', gt: '>', quot: '"', apos: "'" })[entity.toLowerCase()]);
export function paragraphs(xml) {
  return [...xml.matchAll(/<w:p\b[^>]*>([\s\S]*?)<\/w:p>/g)].map(([, p]) => [...p.matchAll(/<w:t\b[^>]*>([\s\S]*?)<\/w:t>|<w:(tab|br)\b[^>]*\/>/g)].map(([, text, separator]) => separator ? separator === 'tab' ? '\t' : '\n' : decode(text)).join(''));
}

export function parseEntries(lines, seed) {
  const entries = [];
  let current = null;
  for (const line of lines) {
    const heading = line.match(/^\s*(?:\d+[.)]\s*)?([A-ZĄĆĘŁŃÓŚŹŻ]{1,2})\s*[–—-]\s*(.+?)\s*$/u);
    if (heading) {
      const record = seed.find(s => s.letter === heading[1] && s.keyword.toLocaleLowerCase('pl') === heading[2].toLocaleLowerCase('pl'));
      if (!record) throw new Error(`Nieznana litera lub słowo: ${line}`);
      current = { id: record.id, scene: null, voiceover_pl: null, docx_handshape_text: null };
      entries.push(current);
      continue;
    }
    if (!current || !line.trim()) continue;
    const field = line.match(/^\s*(Scena|Głos|Ruch dłoni):\s*([\s\S]*)$/u);
    if (field) {
      const key = { Scena: 'scene', Głos: 'voiceover_pl', 'Ruch dłoni': 'docx_handshape_text' }[field[1]];
      if (current[key] !== null) throw new Error(`Powtórzone pole ${field[1]}.`);
      let text = field[2];
      if (key === 'voiceover_pl') {
        const quoted = text.match(/^[„"]([\s\S]*)[”"]$/u);
        if (!quoted) throw new Error('Głos musi być w cudzysłowie.');
        text = quoted[1];
      }
      current[key] = text;
    } else if (!current.scene || !current.voiceover_pl || !current.docx_handshape_text) throw new Error(`Nierozpoznany akapit niekompletnego wpisu: ${line}`);
    // After a complete entry, captions, set headings and editorial appendices
    // are not scene content. External image captions/URLs are never imported.
  }
  if (entries.length !== 36 || new Set(entries.map(e => e.id)).size !== 36 || entries.some(e => !e.scene?.trim() || !e.voiceover_pl?.trim() || !e.docx_handshape_text?.trim())) throw new Error('Wymagane dokładnie 36 unikalnych wpisów z pełną sceną, lektorem i ruchem dłoni; seed nie został zapisany.');
  return seed.map(s => ({ ...s, ...entries.find(e => e.id === s.id) }));
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    const path = process.argv[2];
    if (!path) throw new Error('Podaj ścieżkę DOCX. Opcja --inspect tylko wyświetla akapity.');
    const lines = paragraphs(documentXml(readFileSync(path)));
    if (process.argv.includes('--inspect')) console.log(lines.join('\n'));
    else {
      const target = new URL('../src/modules/series/data/series.seed.json', import.meta.url);
      const seed = JSON.parse(readFileSync(target, 'utf8'));
      const result = parseEntries(lines, seed);
      writeFileSync(target, JSON.stringify(result, null, 2) + '\n');
      console.log(`Zapisano ${result.length} wpisów ze źródła DOCX.`);
    }
  } catch (error) { console.error(error.message); process.exitCode = 1; }
}
