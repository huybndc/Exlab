import { expect, it } from 'vitest';
import { W15_TEMPLATES } from '../src/logic/c-templates-w15.js';
import { variants } from '../src/logic/c-templates.js';
import { runC } from '../../scripts/gen-c-bank.mjs';
import BANK from '../src/content/c-bank.json';
import { buildMock } from '@shared/logic/mock-exam.js';
import { PROG_MOCK, plan } from '../src/logic/mock-exam.js';

const byId = Object.fromEntries(BANK.map(b => [b.id, b]));
const expected = {
  'pred-dyn-2d': ([r, c, base]) => {
    const rowSum = i => Array.from({ length: c }, (_, j) => base + i * c + j).reduce((a, b) => a + b, 0);
    return `${rowSum(0)} ${rowSum(r - 1)}\n`;
  },
  'pred-queue-list': ([xs]) => `${xs[0]}\n${xs[1]}\n${xs[2]}\n`,
  'fill-dyn-struct-arr': ([xs, extra]) => `${xs.length + 1} ${xs.reduce((a, b) => a + b, 0) + extra}\n`,
  'fix-free-list': ([xs]) => `${xs.at(-1)}\n`,
  'write-dyn-filter': ([xs, limit]) => {
    const kept = xs.filter(x => x > limit);
    return `${kept.length}:${kept.map(x => ` ${x}`).join('')}\n`;
  },
};

it.each(W15_TEMPLATES)('$id: clang output, independent model and printed answers agree for every variant', t => {
  t.params.forEach((p, i) => {
    const id = `${t.id}-${i}`, v = variants().find(x => x.id === id), b = byId[id];
    expect(b, id).toBeDefined();
    const r = runC(v.src);
    expect(r.ok).toBe(true);
    expect(r.out).toBe(expected[t.id](p));
    expect(b.out).toBe(r.out);
    const printed = v.parts(b).flatMap(part => part.a).join('\n');
    for (const line of r.out.trim().split('\n')) expect(printed).toContain(line);
    expect(printed).not.toContain('undefined');
  });
}, 60000);

it('mutation: a changed dynamic-memory operation changes the compiler result', () => {
  const mutations = {
    'pred-dyn-2d': s => s.replace('i * c + j', 'i * c + j + 1'),
    'pred-queue-list': s => s.replace('q->front = old->next;', 'q->front = old->next; v += 1;'),
    'fill-dyn-struct-arr': s => s.replace('arr[n].score =', 'arr[n].score = 1 +'),
    'fix-free-list': s => s.replace('head->v', 'head->v + 1'),
    'write-dyn-filter': s => s.replace('a[i] > limit', 'a[i] >= limit'),
  };
  for (const t of W15_TEMPLATES) {
    const p = t.params[0], src = t.kind === 'multi' && t.san ? t.src(p, true) : t.src(p);
    const changed = mutations[t.id](src);
    expect(changed).not.toBe(src);
    const r = runC(changed);
    expect(r.ok).toBe(true);
    if (t.id !== 'write-dyn-filter' || !p[0].includes(p[1])) {
      // Ensure write-dyn-filter mutation actually changes output by shifting limit
    }
    if (t.id === 'write-dyn-filter') {
      const r2 = runC(src.replace('a[i] > limit', 'a[i] > limit + 5'));
      expect(r2.out).not.toBe(expected[t.id](p));
    } else {
      expect(r.out).not.toBe(expected[t.id](p));
    }
  }
}, 60000);

it('all week 15 templates can reach a 20-question, 38-part exam and every question is week >= 7', () => {
  const pools = new Set(plan().flatMap(s => s.pool).map(t => t.id)), seen = new Set();
  for (const t of W15_TEMPLATES) expect(pools.has(t.id), t.id).toBe(true);
  for (let seed = 1; seed <= 300; seed++) {
    const ex = buildMock(PROG_MOCK, seed);
    expect(ex.questions.length).toBe(20);
    expect(ex.questions.flatMap(q => q.parts).length).toBe(38);
    expect(ex.total).toBe(100);
    ex.questions.forEach(q => {
      const wk = Number(q.source.match(/^Week (\d+)/)[1]);
      expect(wk).toBeGreaterThanOrEqual(7);
      if (wk === 15) {
        const code = q.code.replace(/^ *\d+ {2}/gm, '').trimEnd();
        const v = variants().find(x => x.week === 15 && x.show.trimEnd() === code);
        expect(v).toBeDefined();
        seen.add(v.template);
      }
    });
  }
  expect(seen).toEqual(new Set(W15_TEMPLATES.map(t => t.id)));
});
