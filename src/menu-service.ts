import type { CatalogQuery, Page } from "./types/catalog-query.js";
import type { Category, ItemType, NewItem, Season } from "./types/item.js";
import type { MenuItemPatch } from "./types/menu-item-patch.js";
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
  getPage(query: CatalogQuery, signal?: AbortSignal): Promise<Page<ItemType>>;
  createItem(item: NewItem, signal?: AbortSignal): Promise<ItemType>;
  updateItem(
    id: string,
    patch: MenuItemPatch,
    signal?: AbortSignal,
  ): Promise<ItemType>;
  deleteItem(id: string, signal?: AbortSignal): Promise<void>;
}