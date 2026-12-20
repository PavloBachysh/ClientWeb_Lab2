import type { MenuService } from "./menu-service.js";
import type { ItemType, Season } from "./types/item.js";
import type { Review } from "./types/review.js";

export interface DetailsData {
  item: ItemType;
  reviews: readonly Review[] | null;
  seasons: readonly Season[];
  related: readonly ItemType[];
}

const NO_SEASONS: readonly Season[] = [];

export async function loadDetails(
  service: MenuService,
  id: string,
  signal?: AbortSignal,
): Promise<DetailsData> {
  const [itemResult, reviewsResult] = await Promise.allSettled([
    service.getItem(id, signal),
    service.getReviews(id, signal),
  ]);
  if (itemResult.status === "rejected") {
    throw itemResult.reason;
  }
  const item = itemResult.value;
  const [seasons, sameCategory] = await Promise.all([
    item.type === "series"
      ? service.getSeasons(item.id, signal)
      : Promise.resolve(NO_SEASONS),
    service.getItemsByCategory(item.category, signal),
  ]);
  return {
    item,
    reviews: reviewsResult.status === "fulfilled" ? reviewsResult.value : null,
    seasons,
    related: sameCategory.filter((other) => other.id !== item.id),
  };
}