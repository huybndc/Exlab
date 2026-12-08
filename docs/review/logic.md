# Logic Circuit final review

Reference: M. Morris Mano, *Digital Design* (6th edition). Official final scope (D79, 2026-12-08): Chapters 5–6 plus midterm fundamentals (such as K-map minimization), 50 minutes, 1-page A4 cheat sheet allowed. Chapter 7 (RAM, memory decoding, ROM) is excluded. This replaces the Chapter 7 part of D76. Chapter 6 coverage follows the week 14 lecture (6.1–6.4) and the Mano Chapter 6 textbook (6.3–6.5 counters).

## Topics and question forms

| Topic | Sections | Exam work |
|---|---|---|
| Latches and flip-flops | 5.3–5.4 | SR, D, JK, T; characteristic equations and traces |
| Sequential analysis | 5.5 | State equations, tables and diagrams; Moore/Mealy; input traces |
| State reduction and assignment | 5.7 | Equivalent states; binary, Gray and one-hot codes; flip-flop count |
| Sequential design and counters | 5.8 | Sequence detectors with D/JK/T; binary counters |
| Registers and shift registers | 6.1–6.2 | Existing hold, load, left/right shift table, D equations, and traces |
| Serial transfer, W13–W14 | 6.2 | Copy A to B; feed SO_A back to SI_A; shared clock; four-edge trace |
| Serial adder, W14 | 6.2 | Carry state; full eight-row table; D and JK excitation; equations and bit traces |
| Ripple and BCD ripple counters, W14 | 6.3 | Negative-edge T ripple up/down traces, intermediate states, BCD ripple counter ($Q_2$, $Q_8$) and multi-digit carry |
| Synchronous counters, W14–W15 | 6.4 | Common clock, Count_enable AND chain, up-down toggle conditions |
| Ring and Johnson counters, Ch6 | 6.5 | Modulus ($n$ vs $2n$), D equations, state sequence, 2-input AND decoding |

## Week 13–14 comparison

The universal-register template already covers load, hold, and both shifts. D78 retains it and adds only the missing serial-transfer and serial-adder forms. The week 14 lesson only introduces the universal register by name; its full design and the memory topics remain from D76, not as new week 14 material.

A serial transfer sends the old rightmost bit of A into both registers. A rotates; it returns to its original word after four edges. B then holds that word and loses its previous word. A does not stay unchanged at each intermediate edge. Use shared clock edges and multiplexers for hold control. Arbitrary combinational clock gating can create unwanted edges.

For a serial adder, x and y are the current low bits and Q is the stored carry. Compute S=x XOR y XOR Q before the edge. The next carry is xy+xQ+yQ. A D flip-flop uses that expression as D. A JK version uses J=xy and K=(x+y)′, with NOR for K. Use the JK excitation table's don't-care entries.

At each edge, shift both registers, insert S into A, and store the next carry. The sum uses the old Q. Process n bit pairs in n edges. The final Q is overflow and must be read with A. Clear Q before an independent addition; a specified nonzero initial Q is a carry-in. The D version reuses one full adder and one carry flip-flop. Both operand registers still have n bits.

## Exlab exam

Each exam has 4 questions, 200 points, and 50 minutes (updated from 60 minutes per the official final notice, D79). Each part is all or nothing, as in the real midterm.

| Slot | Points | Forms |
|---|---|---|
| 1 | 40 | Flip-flops |
| 2 | 40 | State reduction or Chapter 6 counters (ripple/BCD, synchronous, Johnson) |
| 3 | 60 | Sequential analysis, universal register, or serial transfer |
| 4 | 60 | Sequence detector (with K-map), T counter, or serial adder with D/JK |

These are original practice exams, not the lecturer's exam. All circuit work must label signals and include the shared clock and reset rule.

## Review order

Review flip-flops and excitation tables, then state analysis and design. Trace a serial transfer and both adder versions, including a nonzero carry-in and an overflow. Review the memory forms already in the bank. Finish with a full 60-minute exam and check every table row.
