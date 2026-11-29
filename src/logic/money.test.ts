import { formatINR, parseDecimal } from './money';

describe('parseDecimal', () => {
  it('reads rupees as paise', () => {
    expect(parseDecimal('1250.50')).toEqual({ kind: 'ok', value: 125050 });
    expect(parseDecimal('1250.5')).toEqual({ kind: 'ok', value: 125050 });
    expect(parseDecimal('12')).toEqual({ kind: 'ok', value: 1200 });
    expect(parseDecimal('0.07')).toEqual({ kind: 'ok', value: 7 });
  });

  it('rejects bad input', () => {
    expect(parseDecimal('')).toEqual({ kind: 'empty' });
    expect(parseDecimal('   ')).toEqual({ kind: 'empty' });
    expect(parseDecimal('-5')).toEqual({ kind: 'negative' });
    expect(parseDecimal('abc')).toEqual({ kind: 'invalid' });
    expect(parseDecimal('1.2.3')).toEqual({ kind: 'invalid' });
    expect(parseDecimal('10.123')).toEqual({ kind: 'too_many_decimals' });
  });
});

describe('formatINR', () => {
  it('uses Indian grouping', () => {
    expect(formatINR(10000000)).toBe('₹1,00,000.00');
    expect(formatINR(125050)).toBe('₹1,250.50');
    expect(formatINR(100000000)).toBe('₹10,00,000.00');
    expect(formatINR(5)).toBe('₹0.05');
    expect(formatINR(0)).toBe('₹0.00');
  });

  it('shows negative amounts with a minus sign', () => {
    expect(formatINR(-125050)).toBe('-₹1,250.50');
  });
});
