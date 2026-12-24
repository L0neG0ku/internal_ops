/** Indian digit grouping: 1245678 -> "12,45,678" */
export function formatIndian(value) {
  const [whole, decimals] = String(value).split(".");
  const last3 = whole.slice(-3);
  const rest = whole.slice(0, -3);
  const grouped = rest
    ? rest.replace(/\B(?=(\d{2})+(?!\d))/g, ",") + "," + last3
    : last3;
  return decimals ? grouped + "." + decimals : grouped;
}

/** 1248 -> "1,248" */
export function formatNumber(value) {
  return new Intl.NumberFormat("en-IN").format(value);
}

/** 1245678 -> "₹12,45,678" */
export function formatCurrency(value) {
  return "₹" + formatIndian(value);
}

/** 1500000 -> "15L" for compact chart axes */
export function compactIndian(value) {
  if (value >= 10000000) return `${value / 10000000}Cr`;
  if (value >= 100000) return `${value / 100000}L`;
  if (value >= 1000) return `${value / 1000}K`;
  return String(value);
}

/**
 * Paise -> "₹2,999". Use this for anything that came from the API.
 *
 * Every amount the backend stores and sends is an integer number of paise;
 * `formatCurrency` above takes rupees. Passing paise to it renders a figure
 * a hundred times too large, which is exactly as wrong as it sounds and
 * reads as plausible on screen — ₹2,99,900 is a believable price.
 *
 * The name is the point: `formatPaise(x)` at the call site says which unit
 * x is in, so the mistake is visible while writing rather than after.
 */
export function formatPaise(paise) {
  if (paise === null || paise === undefined) return "—";
  return formatCurrency(Math.round(Number(paise) / 100));
}

/** Paise -> "3L" for chart axes, which are drawn in rupees. */
export function compactPaise(paise) {
  return compactIndian(Math.round(Number(paise || 0) / 100));
}
