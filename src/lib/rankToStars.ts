// Maps a position in the project ranking onto a star rating.
//
// The best project always scores exactly 5 — that keeps the "Top rated" badge
// meaningful — and the worst scores RATING_FLOOR rather than 1, because a
// portfolio where your own last-placed project shows a single star reads badly
// to a client. Everything between is spread in half-star steps.

export const RATING_TOP = 5;
export const RATING_FLOOR = 3;

/**
 * Star rating for a 0-based rank within `total` ranked projects.
 *
 *  4 projects  → 5, 4.5, 3.5, 3
 * 10 projects  → 5, 4.5, 4.5, 4.5, 4, 4, 3.5, 3.5, 3, 3
 */
export function ratingForRank(rank: number, total: number): number {
  if (total <= 1) return RATING_TOP;
  const raw = RATING_TOP - (RATING_TOP - RATING_FLOOR) * (rank / (total - 1));
  const half = Math.round(raw * 2) / 2;
  // Rank 0 is the only 5 — anything below is capped at 4.5 so the badge stays
  // exclusive even when rounding would otherwise push rank 1 up to a full 5.
  return rank === 0 ? RATING_TOP : Math.min(half, RATING_TOP - 0.5);
}

/** Convenience: ratings for a whole ordered list, best first. */
export function ratingsForRanking(total: number): number[] {
  return Array.from({ length: total }, (_, i) => ratingForRank(i, total));
}
