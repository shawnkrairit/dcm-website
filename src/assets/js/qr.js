/* ==========================================================================
   DCM: a small QR code maker for the Use cases page.
   Byte mode, error correction level M (about 15% of the code can be damaged),
   versions 1 to 10, so a link of up to 213 bytes. Everything happens on the page.
   window.DCMQR.svg(text) returns SVG markup; window.DCMQR.png(text) a PNG blob.
   ========================================================================== */
(() => {
  'use strict';

  // Level M, per version: error correction codewords per block, then
  // [blocks, data codewords each] for the first and second group of blocks.
  const BLOCKS = [null,
    [10, 1, 16, 0, 0], [16, 1, 28, 0, 0], [26, 1, 44, 0, 0], [18, 2, 32, 0, 0], [24, 2, 43, 0, 0],
    [16, 4, 27, 0, 0], [18, 4, 31, 0, 0], [22, 2, 38, 2, 39], [22, 3, 36, 2, 37], [26, 4, 43, 1, 44]];
  // Centres of the alignment patterns.
  const ALIGN = [null, [], [6, 18], [6, 22], [6, 26], [6, 30], [6, 34], [6, 22, 38], [6, 24, 42], [6, 26, 46], [6, 28, 50]];

  // Arithmetic in GF(256), modulo x^8 + x^4 + x^3 + x^2 + 1.
  const EXP = new Array(512);
  const LOG = new Array(256);
  for (let i = 0, x = 1; i < 255; i += 1) {
    EXP[i] = x;
    LOG[x] = i;
    x <<= 1;
    if (x & 0x100) x ^= 0x11d;
  }
  for (let i = 255; i < 512; i += 1) EXP[i] = EXP[i - 255];
  const mul = (a, b) => (a && b ? EXP[LOG[a] + LOG[b]] : 0);

  // Reed-Solomon error correction codewords for one block.
  function ecc(data, n) {
    let gen = [1];
    for (let i = 0; i < n; i += 1) {
      const next = new Array(gen.length + 1).fill(0);
      gen.forEach((c, j) => { next[j] ^= c; next[j + 1] ^= mul(c, EXP[i]); });
      gen = next;
    }
    const rem = new Array(n).fill(0);
    data.forEach((b) => {
      const f = b ^ rem.shift();
      rem.push(0);
      for (let j = 0; j < n; j += 1) rem[j] ^= mul(gen[j + 1], f);
    });
    return rem;
  }

  // The eight mask patterns; x is the column, y the row.
  const MASKS = [
    (x, y) => (x + y) % 2 === 0,
    (x, y) => y % 2 === 0,
    (x) => x % 3 === 0,
    (x, y) => (x + y) % 3 === 0,
    (x, y) => (Math.floor(x / 3) + Math.floor(y / 2)) % 2 === 0,
    (x, y) => ((x * y) % 2) + ((x * y) % 3) === 0,
    (x, y) => (((x * y) % 2) + ((x * y) % 3)) % 2 === 0,
    (x, y) => (((x + y) % 2) + ((x * y) % 3)) % 2 === 0,
  ];

  // How hard a pattern is to scan (lower is better): long runs, 2 x 2 blocks,
  // shapes that look like the corner squares, and an uneven share of dark modules.
  function penalty(m) {
    const n = m.length;
    let p = 0;
    for (let a = 0; a < n; a += 1) {
      let rx = 1;
      let ry = 1;
      for (let b = 1; b < n; b += 1) {
        if (m[a][b] === m[a][b - 1]) { rx += 1; p += rx === 5 ? 3 : rx > 5 ? 1 : 0; } else rx = 1;
        if (m[b][a] === m[b - 1][a]) { ry += 1; p += ry === 5 ? 3 : ry > 5 ? 1 : 0; } else ry = 1;
      }
    }
    for (let y = 0; y < n - 1; y += 1) {
      for (let x = 0; x < n - 1; x += 1) {
        const c = m[y][x];
        if (c === m[y][x + 1] && c === m[y + 1][x] && c === m[y + 1][x + 1]) p += 3;
      }
    }
    const PAT = [true, false, true, true, true, false, true];
    const light = (get, from, to) => { for (let k = from; k < to; k += 1) if (k >= 0 && k < n && get(k)) return false; return true; };
    for (let a = 0; a < n; a += 1) {
      for (let b = 0; b + 6 < n; b += 1) {
        let row = true;
        let col = true;
        for (let k = 0; k < 7; k += 1) {
          if (m[a][b + k] !== PAT[k]) row = false;
          if (m[b + k][a] !== PAT[k]) col = false;
        }
        const r = (k) => m[a][k];
        const c = (k) => m[k][a];
        if (row && (light(r, b - 4, b) || light(r, b + 7, b + 11))) p += 40;
        if (col && (light(c, b - 4, b) || light(c, b + 7, b + 11))) p += 40;
      }
    }
    let dark = 0;
    m.forEach((r) => r.forEach((v) => { if (v) dark += 1; }));
    p += Math.floor(Math.abs(dark * 20 - n * n * 10) / (n * n)) * 10;
    return p;
  }

  // Returns the modules as rows of booleans (true is dark), without the quiet zone.
  function matrix(text) {
    const bytes = Array.from(new TextEncoder().encode(String(text)));
    let v = 1;
    for (; v <= 10; v += 1) {
      const [, b1, d1, b2, d2] = BLOCKS[v];
      if (4 + (v < 10 ? 8 : 16) + bytes.length * 8 <= (b1 * d1 + b2 * d2) * 8) break;
    }
    if (v > 10) throw new RangeError('The link is too long for this QR code maker.');
    const [ecn, b1, d1, b2, d2] = BLOCKS[v];
    const cap = b1 * d1 + b2 * d2;

    // Byte mode, the length, the bytes, a terminator, then padding to fill every codeword.
    const bits = [];
    const put = (val, len) => { for (let i = len - 1; i >= 0; i -= 1) bits.push((val >>> i) & 1); };
    put(4, 4);
    put(bytes.length, v < 10 ? 8 : 16);
    bytes.forEach((b) => put(b, 8));
    put(0, Math.min(4, cap * 8 - bits.length));
    while (bits.length % 8) bits.push(0);
    const data = [];
    for (let i = 0; i < bits.length; i += 8) data.push(parseInt(bits.slice(i, i + 8).join(''), 2));
    for (let p = 0; data.length < cap; p ^= 1) data.push(p ? 0x11 : 0xec);

    // Split into blocks, add error correction to each, then interleave them.
    const blocks = [];
    for (let i = 0, k = 0; i < b1 + b2; i += 1) {
      const len = i < b1 ? d1 : d2;
      const d = data.slice(k, k + len);
      k += len;
      blocks.push({ d, e: ecc(d, ecn) });
    }
    const words = [];
    for (let i = 0; i < Math.max(d1, d2); i += 1) blocks.forEach((b) => { if (i < b.d.length) words.push(b.d[i]); });
    for (let i = 0; i < ecn; i += 1) blocks.forEach((b) => words.push(b.e[i]));

    // Fixed patterns: timing lines, the three corner squares, alignment squares.
    const size = 17 + 4 * v;
    const mod = Array.from({ length: size }, () => new Array(size).fill(false));
    const fixed = Array.from({ length: size }, () => new Array(size).fill(false));
    const set = (x, y, dark) => { mod[y][x] = dark; fixed[y][x] = true; };
    for (let i = 0; i < size; i += 1) { set(6, i, i % 2 === 0); set(i, 6, i % 2 === 0); }
    const finder = (cx, cy) => {
      for (let dy = -4; dy <= 4; dy += 1) {
        for (let dx = -4; dx <= 4; dx += 1) {
          const x = cx + dx;
          const y = cy + dy;
          if (x < 0 || y < 0 || x >= size || y >= size) continue;
          const d = Math.max(Math.abs(dx), Math.abs(dy));
          set(x, y, d !== 2 && d !== 4);
        }
      }
    };
    finder(3, 3);
    finder(size - 4, 3);
    finder(3, size - 4);
    const al = ALIGN[v];
    const last = al.length - 1;
    al.forEach((ay, i) => al.forEach((ax, j) => {
      if ((i === 0 && j === 0) || (i === 0 && j === last) || (i === last && j === 0)) return;
      for (let dy = -2; dy <= 2; dy += 1) {
        for (let dx = -2; dx <= 2; dx += 1) set(ax + dx, ay + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1);
      }
    }));

    // Format information (level M and the mask), twice, plus the dark module.
    const format = (mask) => {
      const d = mask; // level M is 00
      let rem = d;
      for (let i = 0; i < 10; i += 1) rem = (rem << 1) ^ ((rem >>> 9) * 0x537);
      const f = ((d << 10) | rem) ^ 0x5412;
      const bit = (i) => ((f >>> i) & 1) === 1;
      for (let i = 0; i <= 5; i += 1) set(8, i, bit(i));
      set(8, 7, bit(6));
      set(8, 8, bit(7));
      set(7, 8, bit(8));
      for (let i = 9; i < 15; i += 1) set(14 - i, 8, bit(i));
      for (let i = 0; i < 8; i += 1) set(size - 1 - i, 8, bit(i));
      for (let i = 8; i < 15; i += 1) set(8, size - 15 + i, bit(i));
      set(8, size - 8, true);
    };
    format(0);

    // Version information, from version 7 up.
    if (v >= 7) {
      let rem = v;
      for (let i = 0; i < 12; i += 1) rem = (rem << 1) ^ ((rem >>> 11) * 0x1f25);
      const f = (v << 12) | rem;
      for (let i = 0; i < 18; i += 1) {
        const dark = ((f >>> i) & 1) === 1;
        const a = size - 11 + (i % 3);
        const b = Math.floor(i / 3);
        set(a, b, dark);
        set(b, a, dark);
      }
    }

    // The codewords, in two-column strips from the bottom right, up and down in turn.
    let i = 0;
    for (let right = size - 1; right >= 1; right -= 2) {
      if (right === 6) right = 5;
      const up = ((right + 1) & 2) === 0;
      for (let vert = 0; vert < size; vert += 1) {
        for (let j = 0; j < 2; j += 1) {
          const x = right - j;
          const y = up ? size - 1 - vert : vert;
          if (!fixed[y][x] && i < words.length * 8) {
            mod[y][x] = ((words[i >>> 3] >>> (7 - (i & 7))) & 1) === 1;
            i += 1;
          }
        }
      }
    }

    // Try each mask and keep the easiest one to scan.
    const flip = (m) => {
      for (let y = 0; y < size; y += 1) for (let x = 0; x < size; x += 1) if (!fixed[y][x] && MASKS[m](x, y)) mod[y][x] = !mod[y][x];
    };
    let best = 0;
    let low = Infinity;
    for (let m = 0; m < 8; m += 1) {
      flip(m);
      format(m);
      const p = penalty(mod);
      if (p < low) { low = p; best = m; }
      flip(m);
    }
    flip(best);
    format(best);
    return mod;
  }

  const QUIET = 4;
  const INK = '#0e1a30';

  function svg(text, label) {
    const m = matrix(text);
    const w = m.length + QUIET * 2;
    let d = '';
    m.forEach((row, y) => row.forEach((dark, x) => { if (dark) d += `M${x + QUIET} ${y + QUIET}h1v1h-1z`; }));
    const name = label ? ` aria-label="${String(label).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]))}"` : ' aria-hidden="true"';
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${w}" shape-rendering="crispEdges" role="img"${name}><rect width="${w}" height="${w}" fill="#fff"/><path d="${d}" fill="${INK}"/></svg>`;
  }

  // A PNG for slides and documents: whole pixels per module, so it stays sharp.
  // Resolves to null, not an error, when the text is too long for a code.
  function png(text, px = 1024) {
    let m;
    try { m = matrix(text); } catch (e) { return Promise.resolve(null); }
    const w = m.length + QUIET * 2;
    const k = Math.max(1, Math.floor(px / w));
    const c = document.createElement('canvas');
    c.width = c.height = w * k;
    const g = c.getContext('2d');
    g.fillStyle = '#fff';
    g.fillRect(0, 0, c.width, c.height);
    g.fillStyle = INK;
    m.forEach((row, y) => row.forEach((dark, x) => { if (dark) g.fillRect((x + QUIET) * k, (y + QUIET) * k, k, k); }));
    return new Promise((resolve) => c.toBlob(resolve, 'image/png'));
  }

  window.DCMQR = { matrix, svg, png };
})();
