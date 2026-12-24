// Makes a QR code from a text: byte mode, lowest error correction, every size. Returns rows of true (dark) and false.
function qr(text) {
  const data = new TextEncoder().encode(text);
  const ECC = [0,7,10,15,20,26,18,20,24,30,18,20,24,26,30,22,24,28,30,28,28,28,28,30,30,26,28,30,30,30,30,30,30,30,30,30,30,30,30,30,30];
  const BLOCKS = [0,1,1,1,1,1,2,2,2,2,4,4,4,4,4,6,6,6,6,7,8,8,9,9,10,12,12,12,13,14,15,16,17,18,19,19,20,21,22,24,25];
  const room = v => { let n = (16 * v + 128) * v + 64; if (v > 1) { const a = Math.floor(v / 7) + 2; n -= (25 * a - 10) * a - 55; if (v > 6) n -= 36; } return n >> 3; };
  let v = 1;
  while (v <= 40 && 4 + (v < 10 ? 8 : 16) + data.length * 8 > (room(v) - ECC[v] * BLOCKS[v]) * 8) v++;
  if (v > 40) throw new Error('too long');

  // The text as bits, filled up to the size of the code.
  const bits = [], put = (x, n) => { for (let i = n - 1; i >= 0; i--) bits.push(x >>> i & 1); };
  const total = room(v), use = total - ECC[v] * BLOCKS[v];
  put(4, 4); put(data.length, v < 10 ? 8 : 16); data.forEach(b => put(b, 8));
  put(0, Math.min(4, use * 8 - bits.length)); put(0, (8 - bits.length % 8) % 8);
  for (let p = 0xEC; bits.length < use * 8; p ^= 0xEC ^ 0x11) put(p, 8);
  const words = []; for (let i = 0; i < bits.length; i += 8) words.push(parseInt(bits.slice(i, i + 8).join(''), 2));

  // Reed-Solomon repair bytes for each block, then all blocks mixed.
  const mul = (x, y) => { let z = 0; for (let i = 7; i >= 0; i--) { z = z << 1 ^ (z >>> 7) * 0x11D; z ^= (y >>> i & 1) * x; } return z; };
  const e = ECC[v], poly = Array(e).fill(0); poly[e - 1] = 1;
  for (let i = 0, root = 1; i < e; i++, root = mul(root, 2)) for (let j = 0; j < e; j++) { poly[j] = mul(poly[j], root); if (j + 1 < e) poly[j] ^= poly[j + 1]; }
  const n = BLOCKS[v], brief = n - total % n, len = Math.floor(total / n) - e, blocks = [];
  for (let i = 0, k = 0; i < n; i++) {
    const part = words.slice(k, k += len + (i < brief ? 0 : 1)), rest = Array(e).fill(0);
    for (const b of part) { const f = b ^ rest.shift(); rest.push(0); poly.forEach((c, j) => rest[j] ^= mul(c, f)); }
    blocks.push([part, rest]);
  }
  const out = [];
  for (let i = 0; i <= len; i++) blocks.forEach(b => { if (i < b[0].length) out.push(b[0][i]); });
  for (let i = 0; i < e; i++) blocks.forEach(b => out.push(b[1][i]));

  // The fixed parts: corners, timing lines, alignment squares, size.
  const size = v * 4 + 17, m = Array.from({ length: size }, () => Array(size).fill(false)), fixed = m.map(r => r.slice());
  const set = (x, y, on) => { if (x >= 0 && y >= 0 && x < size && y < size) { m[y][x] = !!on; fixed[y][x] = true; } };
  for (let i = 0; i < size; i++) { set(6, i, i % 2 === 0); set(i, 6, i % 2 === 0); }
  const square = (cx, cy, r) => { for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) { const d = Math.max(Math.abs(x), Math.abs(y)); set(cx + x, cy + y, r === 4 ? d !== 2 && d !== 4 : d !== 1); } };
  square(3, 3, 4); square(size - 4, 3, 4); square(3, size - 4, 4);
  if (v > 1) {
    const a = Math.floor(v / 7) + 2, step = v === 32 ? 26 : Math.ceil((v * 4 + 4) / (a * 2 - 2)) * 2, at = [6];
    for (let p = size - 7; at.length < a; p -= step) at.splice(1, 0, p);
    at.forEach((x, i) => at.forEach((y, j) => { if (!(i === 0 && j === 0 || i === 0 && j === a - 1 || i === a - 1 && j === 0)) square(x, y, 2); }));
  }
  if (v > 6) {
    let r = v; for (let i = 0; i < 12; i++) r = r << 1 ^ (r >>> 11) * 0x1F25;
    const b = v << 12 | r; for (let i = 0; i < 18; i++) { const x = size - 11 + i % 3, y = Math.floor(i / 3); set(x, y, b >>> i & 1); set(y, x, b >>> i & 1); }
  }
  const format = mask => {
    const d = 1 << 3 | mask; let r = d; for (let i = 0; i < 10; i++) r = r << 1 ^ (r >>> 9) * 0x537;
    const b = (d << 10 | r) ^ 0x5412, on = i => b >>> i & 1;
    for (let i = 0; i < 6; i++) set(8, i, on(i));
    set(8, 7, on(6)); set(8, 8, on(7)); set(7, 8, on(8));
    for (let i = 9; i < 15; i++) set(14 - i, 8, on(i));
    for (let i = 0; i < 8; i++) set(size - 1 - i, 8, on(i));
    for (let i = 8; i < 15; i++) set(8, size - 15 + i, on(i));
    set(8, size - 8, 1);
  };
  format(0);

  // The text itself, zigzagging up and down from the right.
  let k = 0;
  for (let right = size - 1; right > 0; right -= 2) {
    if (right === 6) right = 5;
    for (let s = 0; s < size; s++) for (let j = 0; j < 2; j++) {
      const x = right - j, y = (right + 1 & 2) === 0 ? size - 1 - s : s;
      if (!fixed[y][x] && k < out.length * 8) { m[y][x] = !!(out[k >>> 3] >>> 7 - (k & 7) & 1); k++; }
    }
  }

  // Of the eight patterns laid over it, keep the one with the fewest long runs and solid squares.
  const MASK = [(x, y) => (x + y) % 2, (x, y) => y % 2, x => x % 3, (x, y) => (x + y) % 3, (x, y) => (Math.floor(x / 3) + Math.floor(y / 2)) % 2,
    (x, y) => x * y % 2 + x * y % 3, (x, y) => (x * y % 2 + x * y % 3) % 2, (x, y) => ((x + y) % 2 + x * y % 3) % 2];
  const lay = i => { for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) if (!fixed[y][x] && !MASK[i](x, y)) m[y][x] = !m[y][x]; };
  const cost = () => {
    let c = 0;
    for (let turn = 0; turn < 2; turn++) for (let y = 0; y < size; y++) for (let x = 1, run = 1; x <= size; x++) {
      const get = i => turn ? m[i][y] : m[y][i];
      if (x < size && get(x) === get(x - 1)) run++; else { if (run > 4) c += run - 2; run = 1; }
    }
    for (let y = 1; y < size; y++) for (let x = 1; x < size; x++) if (m[y][x] === m[y - 1][x] && m[y][x] === m[y][x - 1] && m[y][x] === m[y - 1][x - 1]) c += 3;
    return c;
  };
  let best = 0, low = Infinity;
  for (let i = 0; i < 8; i++) { lay(i); format(i); const c = cost(); if (c < low) { low = c; best = i; } lay(i); }
  lay(best); format(best);
  return m;
}
