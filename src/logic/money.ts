// Money is always stored as integer paise, so we never add up floating point rupees.

export type ParseResult =
  | { kind: 'ok'; value: number } // value is the number multiplied by 100
  | { kind: 'empty' }
  | { kind: 'negative' }
  | { kind: 'invalid' }
  | { kind: 'too_many_decimals' };

// Reads text like "1250.50" and returns 125050 (hundredths).
// Used for rupees -> paise and for percentages -> hundredths of a percent.
export function parseDecimal(input: string): ParseResult {
  const text = input.trim();
  if (text === '') return { kind: 'empty' };
  if (/^-\d+(\.\d+)?$/.test(text)) return { kind: 'negative' };
  if (!/^\d+(\.\d+)?$/.test(text)) return { kind: 'invalid' };

  const [whole, fraction = ''] = text.split('.');
  if (fraction.length > 2) return { kind: 'too_many_decimals' };

  return { kind: 'ok', value: Number(whole) * 100 + Number(fraction.padEnd(2, '0')) };
}

// Puts commas the Indian way: 1,00,000
function groupIndian(digits: string): string {
  if (digits.length <= 3) return digits;

  const lastThree = digits.slice(-3);
  let rest = digits.slice(0, -3);
  const groups: string[] = [];
  while (rest.length > 2) {
    groups.unshift(rest.slice(-2));
    rest = rest.slice(0, -2);
  }
  if (rest.length > 0) groups.unshift(rest);

  return [...groups, lastThree].join(',');
}

// 10000000 -> "₹1,00,000.00"
export function formatINR(paise: number): string {
  const sign = paise < 0 ? '-' : '';
  const absolute = Math.abs(paise);
  const rupees = Math.floor(absolute / 100).toString();
  const rest = (absolute % 100).toString().padStart(2, '0');
  return `${sign}₹${groupIndian(rupees)}.${rest}`;
}
