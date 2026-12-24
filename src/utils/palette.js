/**
 * Donut and segment colours, in a fixed order.
 *
 * `DonutChart` needs `color` and `share` on every segment — without them it
 * draws a grey ring and divides by zero. This exists so neither is forgotten
 * at a call site, and so two donuts on the same screen do not pick different
 * colours for the same thing.
 */
export const SEGMENT_COLORS = [
  "var(--brand-600)",
  "var(--info)",
  "var(--success)",
  "var(--warning)",
  "var(--danger)",
  "#8b84b8",
  "#d9d7e4",
];

/**
 * `[{ id, label, value }]` -> segments a DonutChart can draw.
 *
 * `share` is the percentage; the chart sums shares to find the whole, so a
 * segment missing it silently vanishes from the ring.
 */
export function toSegments(rows) {
  const total = rows.reduce((sum, row) => sum + (row.value || 0), 0);
  return rows.map((row, index) => ({
    ...row,
    share: total ? (row.value / total) * 100 : 0,
    color: SEGMENT_COLORS[index % SEGMENT_COLORS.length],
  }));
}
