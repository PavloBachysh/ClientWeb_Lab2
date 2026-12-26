import type { Review } from "./types/review.js";

export function averageRating(
  reviews: readonly Review[],
  itemId: string,
): number {
  const own = reviews.filter((review) => review.itemId === itemId);
  if (own.length === 0) {
    return 0;
  }
  const total = own.reduce((sum, review) => sum + review.rating, 0);
  return Math.round((total / own.length) * 10) / 10;
}