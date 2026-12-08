import { expect, it } from 'vitest';
import { seededRandom } from '@shared/logic/shuffle.js';
import { makeEigen } from '../src/logic/mock-final.js';

const matrix = s => s.match(/\\begin\{bmatrix\}(.*?)\\end\{bmatrix\}/)[1].split('\\\\').map(row => row.split('&').map(x => Number(x.trim())));
const mv = (A, x) => A.map(r => r.reduce((s, v, k) => s + v * x[k], 0));
const det3 = M => M[0][0] * (M[1][1] * M[2][2] - M[1][2] * M[2][1])
  - M[0][1] * (M[1][0] * M[2][2] - M[1][2] * M[2][0])
  + M[0][2] * (M[1][0] * M[2][1] - M[1][1] * M[2][0]);

function check(q) {
  const A = matrix(q.stem);
  const [a, b, c] = q.parts;
  const lambdas = a.a[1].match(/\\lambda = ([^$]+)\$/)[1].split(',').map(Number);
  expect(lambdas).toHaveLength(3);
  expect(new Set(lambdas).size).toBe(3);
  for (let i = 0; i < 3; i++) {
    const l = lambdas[i];
    expect(det3(A.map((row, r) => row.map((x, col) => x - (r === col ? l : 0)))) || 0).toBe(0);
    const v = matrix(b.a[i]).flat();
    expect(v.some(x => x !== 0)).toBe(true);
    expect(mv(A, v).map(x => x || 0)).toEqual(v.map(x => (l * x) || 0));
  }
  const tr = A[0][0] + A[1][1] + A[2][2], dt = det3(A);
  expect(Number(c.a[0].match(/\\operatorname\{tr\}\(A\) = (-?\d+)/)[1])).toBe(tr);
  expect(Number(c.a[0].match(/\\sum\\lambda_i = (-?\d+)/)[1])).toBe(tr);
  expect(Number(c.a[0].match(/\\det A = (-?\d+)/)[1])).toBe(dt);
  expect(Number(c.a[0].match(/\\prod\\lambda_i = (-?\d+)/)[1])).toBe(dt);
  expect(c.a[1]).toContain(dt === 0 ? 'singular' : 'invertible');
  const shift = Number(c.q.match(/A([+-]\d+)I/)[1]);
  const printedSq = c.a[2].match(/A\^2\$: \$([^$]+)\$/)[1].split(',').map(Number);
  const printedSh = c.a[2].match(/I\$: \$([^$]+)\$/)[1].split(',').map(Number);
  expect(printedSq).toEqual(lambdas.map(x => x * x));
  expect(printedSh).toEqual(lambdas.map(x => x + shift));
  expect(q.refs.map(r => r[0])).toEqual(['6.1']);
}

it('week 15 eigen oracle reads printed matrix and checks 6.1 eigenvalues, trace, det, singularity, A^2 and A+cI', () => {
  const seenSingular = new Set();
  for (let seed = 1; seed <= 120; seed++) {
    const q = makeEigen(seededRandom(seed));
    check(q);
    seenSingular.add(q.parts[2].facts.singular);
    expect(q.parts.reduce((s, p) => s + p.pts, 0)).toBe(35);
  }
  expect(seenSingular).toEqual(new Set([true, false]));
});

it('mutating each printed computed result fails the 6.1 eigen oracle', () => {
  const q = makeEigen(seededRandom(11));
  for (const [part, line, fn] of [
    [0, 1, s => s.replace(/\\lambda = (-?\d+)/, (_, n) => `\\lambda = ${+n + 1}`)],
    [1, 0, s => s.replace(/\\begin\{bmatrix\}(-?\d+)/, (_, n) => `\\begin{bmatrix}${+n + 1}`)],
    [2, 0, s => s.replace(/\\det A = (-?\d+)/, (_, n) => `\\det A = ${+n + 1}`)],
    [2, 2, s => s.replace(/A\^2\$: \$(-?\d+)/, (_, n) => `A^2$: $${+n + 1}`)],
  ]) {
    const bad = structuredClone(q);
    bad.parts[part].a[line] = fn(bad.parts[part].a[line]);
    expect(() => check(bad), `${part}/${line}`).toThrow();
  }
});
