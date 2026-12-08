/* Final-exam questions for Mano Chapter 6: registers, serial transfer, and counters (6.1–6.5). Pure generator data is kept in facts for independent oracle tests. */
import { table } from './mock-tex.js';

const r = String.raw;
const pick = (xs, rnd) => xs[Math.floor(rnd() * xs.length)];
const bits = (n, w = 4) => n.toString(2).padStart(w, '0').split('').map(Number);
const word = xs => xs.join('');

const applyRegister = (state, op) => {
  if (op.mode === 'hold') return state.slice();
  if (op.mode === 'right') return [op.serial, state[0], state[1], state[2]];
  if (op.mode === 'left') return [state[1], state[2], state[3], op.serial];
  return op.parallel.slice();
};

export function makeRegister(rnd) {
  const initial = bits(Math.floor(rnd() * 16));
  const modes = ['hold', 'right', 'left', 'load'];
  const controls = { hold: '00', right: '01', left: '10', load: '11' };
  const ops = Array.from({ length: 4 }, (_, i) => {
    const mode = modes[(Math.floor(rnd() * modes.length) + i) % modes.length];
    return {
      mode,
      control: controls[mode],
      serial: Math.floor(rnd() * 2),
      parallel: bits(Math.floor(rnd() * 16)),
    };
  });
  let state = initial.slice();
  const trace = ops.map(op => {
    const before = state;
    state = applyRegister(state, op);
    return { ...op, before, after: state };
  });
  const opText = op => op.mode === 'load' ? `${op.control}: P=${word(op.parallel)}` : `${op.control}: SI=${op.serial}`;
  return {
    stem: r`A 4-bit universal register has outputs $Q_3Q_2Q_1Q_0$, two select inputs $S_1S_0$, right-shift input $SR$, left-shift input $SL$, and parallel inputs $P_3P_2P_1P_0$.`,
    parts: [
      { pts: 10, q: r`Write its operation table for $S_1S_0=00,01,10,11$: hold, shift right, shift left, and parallel load.`,
        a: [r`$${table(['S_1S_0', '\\text{operation}', 'Q_3^+Q_2^+Q_1^+Q_0^+'], [
          ['00', r`\text{hold}`, 'Q_3Q_2Q_1Q_0'],
          ['01', r`\text{shift right}`, 'SR\\,Q_3Q_2Q_1'],
          ['10', r`\text{shift left}`, 'Q_2Q_1Q_0\\,SL'],
          ['11', r`\text{parallel load}`, 'P_3P_2P_1P_0'],
        ])}$`],
        rubric: [[10, 'all four operations and next states']], facts: { kind: 'register-table' } },
      { pts: 15, q: r`Write the D-input equation for each flip-flop using one 4-to-1 multiplexer per bit.`,
        a: [
          r`$D_3=S_1'S_0'Q_3+S_1'S_0SR+S_1S_0'Q_2+S_1S_0P_3$`,
          r`$D_2=S_1'S_0'Q_2+S_1'S_0Q_3+S_1S_0'Q_1+S_1S_0P_2$`,
          r`$D_1=S_1'S_0'Q_1+S_1'S_0Q_2+S_1S_0'Q_0+S_1S_0P_1$`,
          r`$D_0=S_1'S_0'Q_0+S_1'S_0Q_1+S_1S_0'SL+S_1S_0P_0$`,
        ],
        rubric: [[15, 'all four multiplexer equations']], facts: { equations: true } },
      { pts: 15, q: r`The initial state is $Q_3Q_2Q_1Q_0=${word(initial)}$. Apply these clock operations in order: $${ops.map(opText).join(',\\ ')}$. Give the state after each edge.`,
        a: [r`$${table(['\\text{edge}', 'S_1S_0', '\\text{operation}', 'Q_3Q_2Q_1Q_0'], trace.map((t, i) => [String(i + 1), t.control, `\\text{${t.mode}}`, word(t.after)]))}$`],
        rubric: [[15, 'all four states in order']], facts: { initial, ops, trace } },
    ],
    refs: [['6.1', 'Registers'], ['6.2', 'Shift Registers']],
  };
}

// Mano 6.3–6.5: ripple/BCD counters, synchronous binary up-down counters, and ring/Johnson counters.
function makeRippleCounter(rnd) {
  const start = pick([3, 5, 7, 11, 13, 15], rnd), next = (start + 1) % 16;
  const rippleSteps = [];
  let cur = start;
  for (let bit = 0; bit < 4; bit++) {
    const wasOne = (cur >> bit) & 1;
    cur ^= (1 << bit);
    rippleSteps.push({ bit, from: wasOne, to: 1 - wasOne, state: word(bits(cur)) });
    if (!wasOne) break;
  }
  const bcdStart = pick([7, 8, 9], rnd), pulses = pick([3, 4, 5], rnd);
  const bcdTrace = Array.from({ length: pulses }, (_, i) => {
    const val = (bcdStart + i + 1) % 10;
    return [String(i + 1), word(bits(val)), String(val)];
  });
  return {
    stem: r`A 4-bit binary ripple up-counter ($A_3A_2A_1A_0$) uses four negative-edge-triggered T flip-flops with all $T_i=1$, ` +
      r`Count wired to $C_0$, and $A_i$ wired to $C_{i+1}$. A separate 4-bit BCD ripple counter ($Q_8Q_4Q_2Q_1$) uses negative-edge JK flip-flops with all $K=1$.`,
    parts: [
      { pts: 10, q: r`State why bit $A_{i+1}$ toggles when $A_i$ changes from $1$ to $0$, and give two ways to convert this ripple up-counter into a binary countdown counter.`,
        a: [r`Each flip-flop is negative-edge-triggered, so a $1\to 0$ transition on $A_i$ clocks $A_{i+1}$.`,
          r`To count down, either use positive-edge-triggered flip-flops or connect each complement output $Q_i'$ to the clock input $C_{i+1}$.`],
        rubric: [[5, 'falling-edge trigger rule'], [5, 'both countdown modifications']], facts: { kind: 'ch6-ripple', start, next } },
      { pts: 15, q: r`The 4-bit binary ripple up-counter holds $A_3A_2A_1A_0=${word(bits(start))}$. List the intermediate ripple states in order on the next Count pulse, and give the final stable state.`,
        a: [r`$${table(['\\text{step}', '\\text{bit toggled}', 'A_3A_2A_1A_0'], rippleSteps.map((s, i) => [String(i + 1), `A_${s.bit}: ${s.from}\\to ${s.to}`, s.state]))}$`,
          r`Final stable state: $${word(bits(next))}$ ($${next}$).`],
        rubric: [[10, 'every intermediate ripple state in order'], [5, 'final stable state']], facts: { start, next, rippleSteps } },
      { pts: 15, q: r`For the BCD ripple counter, give the clock and $J$ inputs of $Q_2$ and $Q_8$. Starting from $${word(bits(bcdStart))}$ ($${bcdStart}$), give the state after each of $${pulses}$ pulses, and state which signal clocks the tens digit in a multi-digit BCD counter.`,
        a: [r`$Q_2$: $C_2=Q_1$, $J_2=Q_8'$. $Q_8$: $C_8=Q_1$, $J_8=Q_4Q_2$.`,
          r`$${table(['\\text{pulse}', 'Q_8Q_4Q_2Q_1', '\\text{digit}'], bcdTrace)}$`,
          r`$Q_8$ of the units digit clocks the tens digit because $Q_8$ falls $1\to 0$ on $9\to 0$.`],
        rubric: [[6, 'Q2 and Q8 clock/J wiring'], [6, 'BCD trace'], [3, 'tens-digit carry signal']], facts: { bcdStart, pulses, bcdTrace } },
    ],
    refs: [['6.3', 'Ripple Counters']],
  };
}

function makeSyncCounter(rnd) {
  const start = pick([3, 5, 6, 7, 11, 14], rnd);
  const enables = pick([[1, 1, 0, 1], [1, 0, 1, 1], [0, 1, 1, 1], [1, 1, 1, 0]], rnd);
  let cur = start;
  const trace = enables.map((e, i) => {
    const before = cur;
    const toggles = [];
    for (let k = 0; k < 4; k++) {
      const lowerOnes = ((before & ((1 << k) - 1)) === ((1 << k) - 1));
      if (e && lowerOnes) toggles.push(`J_${k}`);
    }
    cur = e ? (cur + 1) % 16 : cur;
    return [String(i + 1), String(e), toggles.length ? toggles.join(', ') : r`\text{none}`, word(bits(cur))];
  });
  return {
    stem: r`A 4-bit synchronous binary counter ($A_3A_2A_1A_0$) uses four JK flip-flops with a common clock and input Count\_enable ($E$).`,
    parts: [
      { pts: 10, q: r`Write the flip-flop input equations $J_0=K_0$, $J_1=K_1$, $J_2=K_2$, $J_3=K_3$ in terms of $E, A_0, A_1, A_2$, and state why all bits update together.`,
        a: [r`$J_0=K_0=E$, $J_1=K_1=EA_0$, $J_2=K_2=EA_0A_1$, $J_3=K_3=EA_0A_1A_2$.`,
          r`All flip-flops share one common clock edge, so there is no ripple propagation delay between stages.`],
        rubric: [[6, 'all four JK input equations'], [4, 'common clock eliminates ripple delay']], facts: { kind: 'ch6-sync', start, enables } },
      { pts: 15, q: r`Starting from $A_3A_2A_1A_0=${word(bits(start))}$, apply four clock edges with $E = ${enables.join(',\\ ')}$. For each edge, list which $J_i=K_i$ equal $1$ just before the edge and the state after the edge.`,
        a: [r`$${table(['\\text{edge}', 'E', 'J_i=K_i=1', 'A_3A_2A_1A_0'], trace)}$`],
        rubric: [[15, 'all four rows with active toggles and next states']], facts: { start, enables, trace } },
      { pts: 15, q: r`How do the toggle conditions change in a 4-bit synchronous up-down binary counter with control inputs Up and Down? Write the toggle equation for bit $A_2$.`,
        a: [r`Counting up toggles $A_k$ when all lower bits are $1$ ($A_0\cdots A_{k-1}$). Counting down toggles $A_k$ when all lower bits are $0$ ($A_0'\cdots A_{k-1}'$).`,
          r`For $A_2$: $J_2=K_2=\text{Up}\cdot A_0A_1 + \text{Up}'\cdot\text{Down}\cdot A_0'A_1'$.`],
        rubric: [[8, 'up vs. down toggle rules'], [7, 'equation for A2']], facts: { upDown: true } },
    ],
    refs: [['6.4', 'Synchronous Counters']],
  };
}

function makeJohnsonCounter(rnd) {
  const n = pick([4, 5], rnd), mod = 2 * n, pulses = pick([7, 9, 11, 13], rnd);
  let state = Array(n).fill(0);
  const states = [word(state)];
  for (let i = 1; i < mod; i++) {
    state = [1 - state[n - 1], ...state.slice(0, n - 1)];
    states.push(word(state));
  }
  const after = states[pulses % mod];
  const eqs = Array.from({ length: n }, (_, k) => {
    const bit = n - 1 - k;
    return bit === n - 1 ? `D_${bit}=Q_0'` : `D_${bit}=Q_${bit + 1}`;
  });
  return {
    stem: r`A ${n}-bit Johnson (switch-tail ring) counter has flip-flop outputs $${Array.from({ length: n }, (_, k) => `Q_${n - 1 - k}`).join('')}$ built from D flip-flops shifting right with complemented feedback from $Q_0'$ to $D_${n - 1}$.`,
    parts: [
      { pts: 10, q: r`Give the number of states (modulus) of a ${n}-bit ring counter and of a ${n}-bit Johnson counter, and write all D-input equations for the Johnson counter.`,
        a: [r`Ring counter: $${n}$ states. Johnson counter: $2\cdot${n}=${mod}$ states.`,
          r`$${eqs.join(',\\ ')}$.`],
        rubric: [[4, 'both state counts'], [6, 'all D-input equations']], facts: { kind: 'ch6-johnson', n, mod } },
      { pts: 15, q: r`Starting from $${states[0]}$, list all $${mod}$ states of the Johnson counter in order.`,
        a: [r`$${table(['t', Array.from({ length: n }, (_, k) => `Q_${n - 1 - k}`).join('')], states.map((s, i) => [String(i), s]))}$`],
        rubric: [[15, 'all states in exact sequence']], facts: { n, states } },
      { pts: 15, q: r`Give the state after $${pulses}$ clock edges from $${states[0]}$, and write the 2-input AND decoding expressions for state $0$ ($${states[0]}$) and state $${n}$ ($${states[n]}$).`,
        a: [r`After $${pulses}$ edges: $${pulses} \bmod ${mod} = ${pulses % mod}$, so the state is $${after}$.`,
          r`State $0$ ($${states[0]}$): $Q_${n - 1}'Q_0'$. State $${n}$ ($${states[n]}$): $Q_${n - 1}Q_0$.`],
        rubric: [[7, 'state after k edges'], [8, 'both 2-input AND decode expressions']], facts: { pulses, after } },
    ],
    refs: [['6.5', 'Other Counters']],
  };
}

export function makeCh6Counter(rnd) {
  return pick([makeRippleCounter, makeSyncCounter, makeJohnsonCounter], rnd)(rnd);
}

// Mano 6.2, weeks 13–14: copy a word through one wire and preserve the source by rotation.
export function makeSerialTransfer(rnd) {
  const A = bits(Math.floor(rnd() * 16)), B = bits(Math.floor(rnd() * 16));
  let a = A.slice(), b = B.slice();
  const trace = Array.from({ length: 4 }, (_, i) => {
    const serial = a[3];
    a = [serial, ...a.slice(0, 3)]; b = [serial, ...b.slice(0, 3)];
    return [i + 1, serial, word(a), word(b)];
  });
  return {
    stem: r`Two 4-bit registers shift right on the same rising clock edge. Initially $A=${word(A)}$, $B=${word(B)}$. Copy A into B serially while restoring A after the transfer. SO is the rightmost bit; SI enters the leftmost bit.`,
    parts: [
      { pts: 10, q: 'Give both serial-input connections. Explain the common clock and shift enable.',
        a: [r`Connect $SI_A=SO_A$ and $SI_B=SO_A$. Both registers sample the old SO_A at each common edge. Use input multiplexers to hold when disabled; keep the clock shared and do not gate it with arbitrary combinational logic.`],
        rubric: [[10, 'both connections, old bit sampling, and common enabled edges']], facts: { kind: 'register-transfer' } },
      { pts: 15, q: 'Give the outgoing bit and both register words after each of four edges.',
        a: [r`$${table(['\\text{edge}', 'SO_A', 'A', 'B'], trace)}$`],
        rubric: [[15, 'all four outgoing bits and both register traces']], facts: {} },
      { pts: 15, q: 'How many edges are needed? Give the final words and explain what happens to the old B.',
        a: [`After $4$ edges, $A=${word(A)}$ and $B=${word(A)}$. A returns to its initial word; B's old word is lost.`],
        rubric: [[15, 'four edges, restored A, copied B, and loss of old B']], facts: {} },
    ], refs: [['6.1', 'Registers'], ['6.2', 'Shift Registers']],
  };
}
