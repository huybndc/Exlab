import { expect, it } from 'vitest';
import katex from 'katex';
import { seededRandom } from '@shared/logic/shuffle.js';
import { makeCh6Counter } from '../src/logic/mock-storage.js';

const rows = s => s.split('\\hline')[1].replace(/\\end\{array\}\$/, '').trim().split('\\\\').map(row => row.split('&').map(c => c.trim()));
const word = (n, w = 4) => n.toString(2).padStart(w, '0');

function checkRipple(q) {
  const start = parseInt(q.parts[1].q.match(/=(\d{4})\$/)[1], 2);
  let cur = start;
  const expected = [];
  for (let b = 0; b < 4; b++) {
    const bit = (cur >> b) & 1;
    cur ^= (1 << b);
    expected.push([String(expected.length + 1), `A_${b}: ${bit}\\to ${1 - bit}`, word(cur)]);
    if (!bit) break;
  }
  expect(rows(q.parts[1].a[0])).toEqual(expected);
  expect(q.parts[1].a[1]).toBe(`Final stable state: $${word((start + 1) % 16)}$ ($${(start + 1) % 16}$).`);
  const [, bcdWord, , pulsesStr] = q.parts[2].q.match(/from \$(\d{4})\$ \(\$(\d+)\$\).*?each of \$(\d+)\$/);
  const bcd0 = parseInt(bcdWord, 2), pulses = +pulsesStr;
  const bcdRows = rows(q.parts[2].a[1]);
  expect(bcdRows).toHaveLength(pulses);
  bcdRows.forEach((row, i) => {
    const v = (bcd0 + i + 1) % 10;
    expect(row).toEqual([String(i + 1), word(v), String(v)]);
  });
}

function checkSync(q) {
  const start = parseInt(q.parts[1].q.match(/=(\d{4})\$/)[1], 2);
  const enables = q.parts[1].q.match(/E = ([01,\\ ]+)\$/)[1].replace(/\\ /g, '').split(',').map(Number);
  let cur = start;
  rows(q.parts[1].a[0]).forEach((row, i) => {
    const e = enables[i], active = [];
    for (let k = 0; k < 4; k++) if (e && ((cur & ((1 << k) - 1)) === ((1 << k) - 1))) active.push(`J_${k}`);
    cur = e ? (cur + 1) % 16 : cur;
    expect(row).toEqual([String(i + 1), String(e), active.length ? active.join(', ') : '\\text{none}', word(cur)]);
  });
}

function checkJohnson(q) {
  const n = +q.stem.match(/A (\d)-bit Johnson/)[1], mod = 2 * n;
  expect(q.parts[0].a[0]).toContain(`=${mod}$`);
  let st = Array(n).fill(0);
  const seq = [st.join('')];
  for (let i = 1; i < mod; i++) { st = [1 - st[n - 1], ...st.slice(0, n - 1)]; seq.push(st.join('')); }
  expect(rows(q.parts[1].a[0])).toEqual(seq.map((s, i) => [String(i), s]));
  const pulses = +q.parts[2].q.match(/after \$(\d+)\$ clock/)[1];
  expect(q.parts[2].a[0]).toContain(`$${seq[pulses % mod]}$`);
}

function check(q) {
  for (const str of [q.stem, ...q.parts.flatMap(p => [p.q, ...p.a])]) {
    const pieces = str.split('$');
    expect(pieces.length % 2).toBe(1);
    pieces.forEach((m, i) => { if (i % 2) katex.renderToString(m, { throwOnError: true }); });
  }
  const kind = q.parts[0].facts.kind;
  if (kind === 'ch6-ripple') checkRipple(q);
  else if (kind === 'ch6-sync') checkSync(q);
  else checkJohnson(q);
}

it('Mano 6.3-6.5 counter oracle checks ripple, BCD, sync, and Johnson traces from printed text', () => {
  const seen = new Set();
  for (let seed = 1; seed <= 120; seed++) {
    const q = makeCh6Counter(seededRandom(seed));
    check(q);
    seen.add(q.parts[0].facts.kind);
    expect(q.parts.reduce((s, p) => s + p.pts, 0)).toBe(40);
  }
  expect(seen).toEqual(new Set(['ch6-ripple', 'ch6-sync', 'ch6-johnson']));
});

it('mutations in printed counter tables or final states fail the oracle', () => {
  const seen = new Set();
  for (let seed = 1; seed <= 80 && seen.size < 3; seed++) {
    const q = makeCh6Counter(seededRandom(seed));
    const kind = q.parts[0].facts.kind;
    if (seen.has(kind)) continue;
    seen.add(kind);
    const bad = structuredClone(q);
    if (kind === 'ch6-ripple') bad.parts[1].a[1] = bad.parts[1].a[1].replace(/\d{4}/, '9999');
    else if (kind === 'ch6-sync') bad.parts[1].a[0] = bad.parts[1].a[0].replace(/\\hline\s*1/, '\\hline 9');
    else bad.parts[2].a[0] = bad.parts[2].a[0].replace(/is \$[01]+\$/, 'is $9999$');
    expect(() => check(bad), kind).toThrow();
  }
  expect(seen.size).toBe(3);
});
