// Lays a collection out in full rows of film: every photo keeps its shape, every row ends flush.
/** The canister at the start of the first row takes the room of a photo this many times as wide as it is tall (--can-ar in the styles). */
export const CAN = 0.7;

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

/** The canister's share of the first row's width, and each photo's share of its own row, with how many are in it. */
export const shares = (ratios: number[]) => {
  let from = 0, can = 1;
  const photos = rows([CAN, ...ratios]).flatMap((take, i) => {
    const first = i === 0, n = first ? take - 1 : take;
    const row = ratios.slice(from, (from += n)), sum = row.reduce((a, r) => a + r, first ? CAN : 0);
    if (first) can = CAN / sum;
    return row.map((r) => ({ share: r / sum, n, first }));
  });
  return { can, photos };
};
