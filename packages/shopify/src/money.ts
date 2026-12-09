/**
 * Convert a Shopify decimal money string ("19.99") to integer minor units using
 * the currency's fraction digits. Uses decimal-string arithmetic so values such
 * as "0.29" never pick up float error. Rounds half up beyond the currency's
 * digits.
 */
export function toMinorUnits(amount: string, currencyCode: string): number {
  const match = /^(-?)(\d+)(?:\.(\d*))?$/.exec(amount.trim());
  if (!match) throw new RangeError(`Invalid money amount: "${amount}"`);

  const digits =
    new Intl.NumberFormat("en", { style: "currency", currency: currencyCode }).resolvedOptions()
      .maximumFractionDigits ?? 2;

  const sign = match[1] === "-" ? -1 : 1;
  const whole = match[2] ?? "0";
  const fraction = match[3] ?? "";

  const kept = fraction.slice(0, digits).padEnd(digits, "0");
  let minor = Number(whole + kept);
  if (Number(fraction.charAt(digits) || "0") >= 5) minor += 1;

  return sign * minor;
}
