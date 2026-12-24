/**
 * API month-series -> what the charts actually want.
 *
 * Two things went wrong doing this by hand, and both are silent:
 *
 *   - `LineChart` maps `point.value`, so a plain array of numbers gives it
 *     `undefined` and it renders `cy="NaN"`. Nothing throws; the line just
 *     does not appear.
 *   - `LineChart` and `BarChart` both key on the label, and the API returns
 *     thirteen months — so "Dec" appears twice and React drops one.
 *
 * `monthPoints` fixes both: objects with a value, trimmed to twelve so no
 * month name repeats.
 */

const MONTH = { month: "short" };

export function monthLabel(iso) {
  return new Date(`${iso}T00:00:00`).toLocaleDateString("en-IN", MONTH);
}

/** `[{month, value}]` -> `[{label, value}]`, last `count` months. */
export function monthPoints(series, count = 12) {
  return (series ?? []).slice(-count).map((point) => ({
    id: point.month,
    label: monthLabel(point.month),
    value: point.value ?? 0,
  }));
}

/** Round axis ticks that always contain the data's peak. */
export function ticksFor(values, steps = 4) {
  const peak = Math.max(...values, 0);
  if (peak <= 0) return [0, 1];
  const step = Math.ceil(peak / steps);
  return Array.from({ length: steps + 1 }, (_, i) => step * i);
}
