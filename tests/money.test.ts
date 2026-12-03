import { banker'sRound, toCents, formatCents, addCents, subtractCents } from '../src/utils/money';

describe('money utilities', () => {
  describe('banker\'sRound', () => {
    it('rounds .5 to even', () => {
      expect(banker'sRound(1.5)).toBe(2);
      expect(banker'sRound(2.5)).toBe(2);
      expect(banker'sRound(3.5)).toBe(4);
      expect(banker'sRound(4.5)).toBe(4);
    });

    it('rounds normally when not exactly .5', () => {
      expect(banker'sRound(1.4)).toBe(1);
      expect(banker'sRound(1.6)).toBe(2);
    });
  });

  describe('toCents', () => {
    it('converts dollars to integer cents', () => {
      expect(toCents(12.34)).toBe(1234);
      expect(toCents('12.34')).toBe(1234);
    });

    it('applies banker\'s rounding on conversion', () => {
      expect(toCents(1.005)).toBe(100); // 100.5 → 100 (even)
      expect(toCents(1.015)).toBe(102); // 101.5 → 102 (even)
    });

    it('throws on invalid input', () => {
      expect(() => toCents('abc')).toThrow();
    });
  });

  describe('formatCents', () => {
    it('formats positive and negative values', () => {
      expect(formatCents(1234)).toBe('12.34');
      expect(formatCents(0)).toBe('0.00');
      expect(formatCents(-500)).toBe('-5.00');
    });
  });

  describe('addCents / subtractCents', () => {
    it('adds and subtracts correctly', () => {
      expect(addCents(100, 50)).toBe(150);
      expect(subtractCents(100, 30)).toBe(70);
    });
  });
});
