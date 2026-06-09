/**
 * Money utilities — all values stored as cents (BigInt/integers).
 * Never use floating point for financial calculations.
 */

/** Convert cents to display string like "$1,234.56" */
export function formatMoney(cents: number | bigint, currency = 'USD'): string {
  const value = typeof cents === 'bigint' ? Number(cents) : cents;
  const absolute = Math.abs(value);
  const sign = value < 0 ? '-' : '';
  const dollars = Math.floor(absolute / 100);
  const pennies = absolute % 100;

  const formatted = dollars.toLocaleString('en-US');
  const pennyStr = pennies.toString().padStart(2, '0');

  return `${sign}$${formatted}.${pennyStr}`;
}

/** Convert cents to compact display like "$1.2k" */
export function formatMoneyCompact(cents: number | bigint): string {
  const value = typeof cents === 'bigint' ? Number(cents) : cents;
  const absolute = Math.abs(value);
  const sign = value < 0 ? '-' : '';

  if (absolute >= 1_000_000_00) {
    return `${sign}$${(absolute / 1_000_000_00).toFixed(1)}M`;
  }
  if (absolute >= 100_000_00) {
    return `${sign}$${(absolute / 100_000_00).toFixed(1)}k`;
  }
  if (absolute >= 10_000_00) {
    return `${sign}$${(absolute / 10_000_00).toFixed(1)}k`;
  }
  return formatMoney(cents);
}

/** Convert dollars (float) to cents (integer) */
export function dollarsToCents(dollars: number): number {
  return Math.round(dollars * 100);
}

/** Convert cents to dollars (float) — use only for display, never for calc */
export function centsToDollars(cents: number | bigint): number {
  const value = typeof cents === 'bigint' ? Number(cents) : cents;
  return value / 100;
}

/** Format a percentage like "45.2%" */
export function formatPercent(value: number, decimals = 1): string {
  return `${value.toFixed(decimals)}%`;
}

/** Check if an amount is positive (income) */
export function isIncome(cents: number | bigint): boolean {
  const value = typeof cents === 'bigint' ? Number(cents) : cents;
  return value < 0; // negative cents = income
}

/** Check if an amount is an expense */
export function isExpense(cents: number | bigint): boolean {
  const value = typeof cents === 'bigint' ? Number(cents) : cents;
  return value > 0; // positive cents = expense
}

/** Get signed display color class */
export function moneyColorClass(cents: number | bigint): string {
  const value = typeof cents === 'bigint' ? Number(cents) : cents;
  if (value < 0) return 'text-positive';
  if (value > 0) return 'text-negative';
  return 'text-ink-tertiary';
}