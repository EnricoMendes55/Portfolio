/** Pure easing helpers for the Curve Lab (no DOM), kept separate so they can be unit-tested. */
export type Bezier = [number, number, number, number];

/** CSS requires x1 and x2 in [0, 1]; y values may overshoot. The lab limits y to this range for a usable graph. */
export const Y_MIN = -0.33;
export const Y_MAX = 1.33;

export const clamp = (v: number, a: number, b: number): number => Math.min(b, Math.max(a, v));
export const round2 = (v: number): number => Math.round(v * 100) / 100;

/** Parses a decimal typed by a person; accepts "0.7" and "0,7". Returns NaN when not a number. */
export const parseDecimal = (text: string): number => Number.parseFloat(text.trim().replace(',', '.'));

/** Returns a valid cubic-bezier: x in [0,1], y in [Y_MIN, Y_MAX]; non-finite values fall back to 0. */
export function clampBezier(v: readonly number[]): Bezier {
  const f = (n: number | undefined) => (Number.isFinite(n) ? (n as number) : 0);
  return [clamp(f(v[0]), 0, 1), clamp(f(v[1]), Y_MIN, Y_MAX), clamp(f(v[2]), 0, 1), clamp(f(v[3]), Y_MIN, Y_MAX)];
}

export const toCss = (v: readonly number[]): string => `cubic-bezier(${v.map((n) => round2(n)).join(', ')})`;

export const sameCurve = (a: readonly number[], b: readonly number[]): boolean => a.every((n, i) => round2(n) === round2(b[i]));

/** Evaluates one axis of the bezier (P0 = 0, P3 = 1) at parameter t. */
const axis = (p1: number, p2: number, t: number): number => {
  const u = 1 - t;
  return 3 * u * u * t * p1 + 3 * u * t * t * p2 + t * t * t;
};

/** Output progress for input time x in [0,1], the same mapping a CSS timing function performs. */
export function progressAt(v: readonly number[], x: number): number {
  const [x1, y1, x2, y2] = v;
  if (x <= 0) return 0;
  if (x >= 1) return 1;
  let lo = 0, hi = 1;
  for (let i = 0; i < 40; i++) {
    const mid = (lo + hi) / 2;
    if (axis(x1, x2, mid) < x) lo = mid; else hi = mid;
  }
  return axis(y1, y2, (lo + hi) / 2);
}
