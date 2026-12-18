// One currency until listings have a currency column
const currency = "EUR";

export function formatPrice(cents: number, language: string): string {
  const hasCents = cents % 100 !== 0;
  return new Intl.NumberFormat(language, {
    style: "currency",
    currency,
    minimumFractionDigits: hasCents ? 2 : 0,
    maximumFractionDigits: hasCents ? 2 : 0,
  }).format(cents / 100);
}
