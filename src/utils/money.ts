/**
 * Money helpers — always work in integer cents.
 * Never use floating-point for monetary calculations.
 */

/**
 * Banker's rounding (round half to even) on a number of cents.
 * Example: 1.5 → 2, 2.5 → 2, 3.5 → 4
 */
export function banker'sRound(value: number): number {
  const floor = Math.floor(value);
  const fraction = value - floor;

  if (fraction < 0.5) return floor;
  if (fraction > 0.5) return floor + 1;

  // Exactly 0.5 → round to even
  return floor % 2 === 0 ? floor : floor + 1;
}

/**
 * Convert dollars (number or string) to integer cents using banker's rounding.
 */
export function toCents(dollars: number | string): number {
  const num = typeof dollars === 'string' ? parseFloat(dollars) : dollars;
  if (Number.isNaN(num)) {
    throw new Error('Invalid dollar amount');
  }
  return banker'sRound(num * 100);
}

/**
 * Convert integer cents to a display string (e.g. 1234 → "12.34")
 */
export function formatCents(cents: number): string {
  const sign = cents < 0 ? '-' : '';
  const abs = Math.abs(cents);
  const dollars = Math.floor(abs / 100);
  const remainder = abs % 100;
  return `${sign}${dollars}.${remainder.toString().padStart(2, '0')}`;
}

/**
 * Safe addition of two cent amounts.
 */
export function addCents(a: number, b: number): number {
  return a + b;
}

/**
 * Safe subtraction of two cent amounts.
 */
export function subtractCents(a: number, b: number): number {
  return a - b;
}
