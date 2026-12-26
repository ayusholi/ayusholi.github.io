// Lays a collection out in full rows: every photo keeps its shape, every row ends flush.
/** How many photos go in each row, for photos of these width/height ratios. `ideal` is the wall's width over a good row's height. */
export function rows(ratios: number[], ideal = 4.1): number[] {
  // best[i]: the least cost of laying out the first i photos, and how many are in the last of those rows
  const best: { cost: number; take: number }[] = [{ cost: 0, take: 0 }];
  for (let i = 1; i <= ratios.length; i++) {
    let sum = 0, b = { cost: Infinity, take: 1 };
    for (let take = 1; take <= i; take++) {
      sum += ratios[i - take]!;
      const cost = best[i - take]!.cost + (ideal / sum - 1) ** 2; // how far the row's height is from ideal
      if (cost < b.cost) b = { cost, take };
    }
    best.push(b);
  }
  const out: number[] = [];
  for (let i = ratios.length; i > 0; i -= best[i]!.take) out.unshift(best[i]!.take);
  return out;
}

/** Each photo's share of its row's width, and the gaps in that row. */
export const shares = (ratios: number[]) => {
  let from = 0;
  return rows(ratios).flatMap((take) => {
    const row = ratios.slice(from, (from += take)), sum = row.reduce((a, r) => a + r, 0);
    return row.map((r) => ({ share: r / sum, gaps: take - 1 }));
  });
};
