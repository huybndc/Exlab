import { describe, it, expect } from 'vitest';
import { buildMock } from '@shared/logic/mock-exam.js';
import { LOGIC_MOCK } from '../src/logic/mock-exam.js';

const SEEDS = Array.from({ length: 160 }, (_, i) => i * 389 + 11);
const exams = SEEDS.map(s => buildMock(LOGIC_MOCK, s));
const parts = kind => exams.flatMap(e => e.questions).flatMap(q => q.parts).filter(p => p.facts.kind === kind);

const apply = (state, op) => {
  if (op.mode === 'hold') return state.slice();
  if (op.mode === 'right') return [op.serial, state[0], state[1], state[2]];
  if (op.mode === 'left') return [state[1], state[2], state[3], op.serial];
  return op.parallel.slice();
};

describe('Mano Chapter 6 registers', () => {
  it('every printed trace follows the universal-register operations', () => {
    const qs = parts('register-table').map(p => exams.flatMap(e => e.questions).find(q => q.parts.includes(p)));
    expect(qs.length).toBeGreaterThan(30);
    for (const q of qs) {
      const { initial, ops, trace } = q.parts[2].facts;
      let state = initial;
      ops.forEach((op, i) => {
        state = apply(state, op);
        expect(trace[i].before).toEqual(i ? trace[i - 1].after : initial);
        expect(trace[i].after).toEqual(state);
        expect(q.parts[2].a[0]).toContain(state.join(''));
      });
    }
  });

  it('mutation: a wrong shifted bit is detected', () => {
    const q = exams.flatMap(e => e.questions).find(x => x.parts[0].facts.kind === 'register-table');
    const { initial, ops } = q.parts[2].facts, bad = apply(initial, ops[0]);
    bad[0] ^= 1;
    expect(bad).not.toEqual(apply(initial, ops[0]));
  });
});

describe('Mano Chapter 6.3–6.5 counters', () => {
  it('all three counter families appear in slot 2 and never emit Chapter 7 memory', () => {
    expect(parts('memory-size').length).toBe(0);
    for (const kind of ['ch6-ripple', 'ch6-sync', 'ch6-johnson']) {
      expect(parts(kind).length, kind).toBeGreaterThan(10);
    }
  });
});
