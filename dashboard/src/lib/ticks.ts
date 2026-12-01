/**
 * Shares `total` ticks out between counts in proportion, so they always add up to `total`
 * (largest remainder first). Any count above zero gets at least one tick, taken from the
 * biggest share, so a small stage never vanishes next to a huge one.
 */
export function shareTicks(counts: number[], total: number) {
  const sum = counts.reduce((a, b) => a + b, 0);
  if (!sum) return counts.map(() => 0);
  const exact = counts.map((n) => (n / sum) * total);
  const ticks = exact.map(Math.floor);
  exact
    .map((e, i) => [e - Math.floor(e), i] as const)
    .sort((a, b) => b[0] - a[0])
    .slice(0, total - ticks.reduce((a, b) => a + b, 0))
    .forEach(([, i]) => (ticks[i] += 1));
  counts.forEach((n, i) => {
    if (n > 0 && ticks[i] === 0) {
      ticks[i] = 1;
      ticks[ticks.indexOf(Math.max(...ticks))] -= 1;
    }
  });
  return ticks;
}

/** 999 stays 999; 1000 becomes 1K, 1250 1.3K, 12000 12K, so counts fit small boxes. */
export const shortCount = (n: number) => (n < 1000 ? String(n) : new Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 1 }).format(n));
