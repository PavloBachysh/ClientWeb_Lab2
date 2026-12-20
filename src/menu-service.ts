import type { Category, ItemType, Season } from "./types/item.js";
import type { Review } from "./types/review.js";

export interface MenuService {
  getItems(signal?: AbortSignal): Promise<readonly ItemType[]>;
  getItem(id: string, signal?: AbortSignal): Promise<ItemType>;
  getItemsByCategory(
    category: Category,
    signal?: AbortSignal,
  ): Promise<readonly ItemType[]>;
  searchItems(query: string, signal?: AbortSignal): Promise<readonly ItemType[]>;
  getReviews(itemId: string, signal?: AbortSignal): Promise<readonly Review[]>;
  getSeasons(itemId: string, signal?: AbortSignal): Promise<readonly Season[]>;
}