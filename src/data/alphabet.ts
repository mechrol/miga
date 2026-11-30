// Wygenerowane przez npm run setup z tablicy źródłowej.
export const alphabet = [
  {
    "id": "a",
    "label": "A",
    "dynamic": false,
    "image": "/alphabet/a.png"
  },
  {
    "id": "a-ogonek",
    "label": "Ą",
    "dynamic": true,
    "image": "/alphabet/a-ogonek.png"
  },
  {
    "id": "b",
    "label": "B",
    "dynamic": false,
    "image": "/alphabet/b.png"
  },
  {
    "id": "c",
    "label": "C",
    "dynamic": false,
    "image": "/alphabet/c.png"
  },
  {
    "id": "ch",
    "label": "CH",
    "dynamic": true,
    "image": "/alphabet/ch.png"
  },
  {
    "id": "cz",
    "label": "CZ",
    "dynamic": true,
    "image": "/alphabet/cz.png"
  },
  {
    "id": "c-kreska",
    "label": "Ć",
    "dynamic": true,
    "image": "/alphabet/c-kreska.png"
  },
  {
    "id": "d",
    "label": "D",
    "dynamic": true,
    "image": "/alphabet/d.png"
  },
  {
    "id": "e",
    "label": "E",
    "dynamic": false,
    "image": "/alphabet/e.png"
  },
  {
    "id": "e-ogonek",
    "label": "Ę",
    "dynamic": true,
    "image": "/alphabet/e-ogonek.png"
  },
  {
    "id": "f",
    "label": "F",
    "dynamic": true,
    "image": "/alphabet/f.png"
  },
  {
    "id": "g",
    "label": "G",
    "dynamic": true,
    "image": "/alphabet/g.png"
  },
  {
    "id": "h",
    "label": "H",
    "dynamic": true,
    "image": "/alphabet/h.png"
  },
  {
    "id": "i",
    "label": "I",
    "dynamic": false,
    "image": "/alphabet/i.png"
  },
  {
    "id": "j",
    "label": "J",
    "dynamic": true,
    "image": "/alphabet/j.png"
  },
  {
    "id": "k",
    "label": "K",
    "dynamic": true,
    "image": "/alphabet/k.png"
  },
  {
    "id": "l",
    "label": "L",
    "dynamic": false,
    "image": "/alphabet/l.png"
  },
  {
    "id": "l-kreska",
    "label": "Ł",
    "dynamic": true,
    "image": "/alphabet/l-kreska.png"
  },
  {
    "id": "m",
    "label": "M",
    "dynamic": false,
    "image": "/alphabet/m.png"
  },
  {
    "id": "n",
    "label": "N",
    "dynamic": false,
    "image": "/alphabet/n.png"
  },
  {
    "id": "n-kreska",
    "label": "Ń",
    "dynamic": true,
    "image": "/alphabet/n-kreska.png"
  },
  {
    "id": "o",
    "label": "O",
    "dynamic": false,
    "image": "/alphabet/o.png"
  },
  {
    "id": "o-kreska",
    "label": "Ó",
    "dynamic": true,
    "image": "/alphabet/o-kreska.png"
  },
  {
    "id": "p",
    "label": "P",
    "dynamic": false,
    "image": "/alphabet/p.png"
  },
  {
    "id": "r",
    "label": "R",
    "dynamic": false,
    "image": "/alphabet/r.png"
  },
  {
    "id": "rz",
    "label": "RZ",
    "dynamic": true,
    "image": "/alphabet/rz.png"
  },
  {
    "id": "s",
    "label": "S",
    "dynamic": false,
    "image": "/alphabet/s.png"
  },
  {
    "id": "sz",
    "label": "SZ",
    "dynamic": true,
    "image": "/alphabet/sz.png"
  },
  {
    "id": "s-kreska",
    "label": "Ś",
    "dynamic": true,
    "image": "/alphabet/s-kreska.png"
  },
  {
    "id": "t",
    "label": "T",
    "dynamic": false,
    "image": "/alphabet/t.png"
  },
  {
    "id": "u",
    "label": "U",
    "dynamic": false,
    "image": "/alphabet/u.png"
  },
  {
    "id": "w",
    "label": "W",
    "dynamic": false,
    "image": "/alphabet/w.png"
  },
  {
    "id": "y",
    "label": "Y",
    "dynamic": false,
    "image": "/alphabet/y.png"
  },
  {
    "id": "z",
    "label": "Z",
    "dynamic": true,
    "image": "/alphabet/z.png"
  },
  {
    "id": "z-kreska",
    "label": "Ź",
    "dynamic": true,
    "image": "/alphabet/z-kreska.png"
  },
  {
    "id": "z-kropka",
    "label": "Ż",
    "dynamic": true,
    "image": "/alphabet/z-kropka.png"
  }
] as const;
export type Letter = typeof alphabet[number]["label"];
export const letterLabels: readonly string[] = alphabet.map(item => item.label);
