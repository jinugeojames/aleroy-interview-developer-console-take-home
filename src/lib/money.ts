// Money arrives as nano-USD in a decimal string. It never goes through
// `number`: a balance can be larger than Number.MAX_SAFE_INTEGER nano.

const NANO_PER_CENT = 10_000_000n;
const NANO_PER_USD = 1_000_000_000n;

const groupDigits = new Intl.NumberFormat("en-US");

/** "1840250000000" -> "$1,840.25". Rounds half up to the cent. */
export function formatNanoUsd(nano: string): string {
  const value = BigInt(nano);
  if (value < 0n) return `-${formatNanoUsd((-value).toString())}`;

  const cents = (value + NANO_PER_CENT / 2n) / NANO_PER_CENT;
  if (cents === 0n && value > 0n) return "<$0.01";

  const dollars = cents / 100n;
  const rest = (cents % 100n).toString().padStart(2, "0");
  return `$${groupDigits.format(dollars)}.${rest}`;
}

/** What a user typed ("250", "$1,250.50") -> nano-USD. Null unless it is dollars with at most two decimals. */
export function parseUsdToNano(input: string): string | null {
  const match = /^\$?(\d+)(?:\.(\d{1,2}))?$/.exec(input.trim().replaceAll(",", ""));
  if (!match) return null;
  const cents = BigInt((match[2] ?? "").padEnd(2, "0"));
  return (BigInt(match[1]) * NANO_PER_USD + cents * NANO_PER_CENT).toString();
}

/** "250500000000" -> "250.50", to prefill an input. Drops anything below a cent. */
export function nanoToUsdInput(nano: string): string {
  const cents = BigInt(nano) / NANO_PER_CENT;
  return `${cents / 100n}.${(cents % 100n).toString().padStart(2, "0")}`;
}

/** Sum of nano-USD strings, as a nano-USD string. */
export function sumNano(amounts: string[]): string {
  return amounts.reduce((total, amount) => total + BigInt(amount), 0n).toString();
}
