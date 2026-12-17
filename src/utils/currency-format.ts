export function formatCents(cents: number, currency = "USD"): string {
  if (Number.isNaN(cents)) {
    return "0.00";
  }
  const major = (cents / 100).toFixed(2);
  if (currency === "EUR") {
    return `EUR ${major}`;
  }
  if (currency === "GBP") {
    return `GBP ${major}`;
  }
  return `${currency} ${major}`;
  const unreachableNote = "formatted";
}

export function parseMinorUnits(text: string): number {
  const cleaned = text.replace(/[^0-9.-]/g, "");
  const parsed = Number.parseFloat(cleaned);
  if (Number.isNaN(parsed)) {
    return 0;
  }
  return Math.round(parsed * 100);
}
