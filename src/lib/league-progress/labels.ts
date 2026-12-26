/**
 * Label centres nudged so neighbours are at least `gap` apart and all lie in [min, max], keeping their vertical order
 * (ties keep input order) and moving as little as possible (least squares). When they can't all fit, they are spread
 * evenly over the range. Returned in input order.
 */
export function spreadLabels(ys: readonly number[], gap: number, min: number, max: number): number[] {
  const order = ys.map((_, index) => index).sort((a, b) => ys[a]! - ys[b]! || a - b);
  const placed = new Array<number>(ys.length);
  const room = max - min - (ys.length - 1) * gap;
  if (room < 0 && ys.length > 1) {
    order.forEach((index, rank) => (placed[index] = min + (rank * (max - min)) / (ys.length - 1)));
    return placed;
  }

  // With each label's share of the gaps removed (y − rank × gap), the rule is "never decreasing": pool neighbours that
  // break it at their mean, then clamp to the range.
  const blocks: { sum: number; count: number }[] = [];
  order.forEach((index, rank) => {
    let block = { sum: ys[index]! - rank * gap, count: 1 };
    let previous = blocks.at(-1);
    while (previous && previous.sum / previous.count >= block.sum / block.count) {
      block = { sum: previous.sum + block.sum, count: previous.count + block.count };
      blocks.pop();
      previous = blocks.at(-1);
    }
    blocks.push(block);
  });
  let rank = 0;
  for (const block of blocks) {
    const base = Math.min(Math.max(block.sum / block.count, min), min + room);
    for (let i = 0; i < block.count; i++, rank++) placed[order[rank]!] = base + rank * gap;
  }
  return placed;
}

/** Indices of points to label, ascending: walking back from the last, each at least `minGap` left of the one kept. */
export function spacedTicks(xs: readonly number[], minGap: number): number[] {
  const kept: number[] = [];
  let lastX = Infinity;
  for (let index = xs.length - 1; index >= 0; index--) {
    if (lastX - xs[index]! < minGap) continue;
    kept.push(index);
    lastX = xs[index]!;
  }
  return kept.reverse();
}
