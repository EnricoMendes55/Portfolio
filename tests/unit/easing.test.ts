import { test } from 'node:test';
import assert from 'node:assert/strict';
import { clampBezier, parseDecimal, progressAt, sameCurve, toCss } from '../../src/scripts/easing.ts';

const near = (a: number, b: number, eps = 1e-3) => assert.ok(Math.abs(a - b) <= eps, `${a} is not within ${eps} of ${b}`);

test('parseDecimal accepts dot and comma and rejects text', () => {
  assert.equal(parseDecimal('0.7'), 0.7);
  assert.equal(parseDecimal(' 0,7 '), 0.7);
  assert.equal(parseDecimal('-0,33'), -0.33);
  assert.ok(Number.isNaN(parseDecimal('abc')));
  assert.ok(Number.isNaN(parseDecimal('')));
});

test('clampBezier keeps x in [0,1] and y in the lab range', () => {
  assert.deepEqual(clampBezier([-1, -9, 2, 9]), [0, -0.33, 1, 1.33]);
  assert.deepEqual(clampBezier([0.7, 0, 0.3, 1]), [0.7, 0, 0.3, 1]);
});

test('clampBezier never returns NaN or Infinity', () => {
  const out = clampBezier([NaN, Infinity, -Infinity, undefined as unknown as number]);
  assert.ok(out.every(Number.isFinite));
});

test('toCss formats a valid CSS timing function with two decimals', () => {
  assert.equal(toCss([0.7, 0, 0.3, 1]), 'cubic-bezier(0.7, 0, 0.3, 1)');
  assert.equal(toCss([0.123, 0.456, 0.789, 1.005]), 'cubic-bezier(0.12, 0.46, 0.79, 1)');
});

test('sameCurve compares at the precision shown to the user', () => {
  assert.ok(sameCurve([0.7, 0, 0.3, 1], [0.701, 0, 0.299, 1]));
  assert.ok(!sameCurve([0.7, 0, 0.3, 1], [0.4, 0, 0.2, 1]));
});

test('progressAt: endpoints are fixed and linear is the identity', () => {
  for (const v of [[0.7, 0, 0.3, 1], [0.4, 0, 0.2, 1], [0.16, 1, 0.3, 1]]) {
    assert.equal(progressAt(v, 0), 0);
    assert.equal(progressAt(v, 1), 1);
  }
  for (const x of [0.1, 0.25, 0.5, 0.9]) near(progressAt([0, 0, 1, 1], x), x);
});

test('progressAt matches the CSS "ease" keyword (0.25, 0.1, 0.25, 1)', () => {
  // Reference values of cubic-bezier(.25,.1,.25,1): y(0.5) ≈ 0.8024, y(0.25) ≈ 0.4085.
  near(progressAt([0.25, 0.1, 0.25, 1], 0.5), 0.8024, 2e-3);
  near(progressAt([0.25, 0.1, 0.25, 1], 0.25), 0.4085, 2e-3);
});

test('the logo curve is symmetric around the centre', () => {
  const logo = [0.7, 0, 0.3, 1];
  near(progressAt(logo, 0.5), 0.5);
  near(progressAt(logo, 0.2) + progressAt(logo, 0.8), 1);
});

test('x control values in [0,1] give a monotonic time mapping (no reversal for y within [0,1])', () => {
  const v = [0.4, 0, 0.2, 1];
  let prev = -1;
  for (let i = 0; i <= 100; i++) { const y = progressAt(v, i / 100); assert.ok(y >= prev - 1e-9); prev = y; }
});
