import { CATEGORIES, type Category } from "./types/item.js";
import {
  CATEGORY_FILTERS,
  SORT_KEYS,
  TYPE_FILTERS,
  type CategoryFilter,
  type SortKey,
  type TypeFilter,
} from "./types/filter-state.js";

export const ITEM_TYPES = ["film", "series"] as const;
export type ItemKindValue = (typeof ITEM_TYPES)[number];

export function isCategory(value: string): value is Category {
  return CATEGORIES.some((category) => category === value);
}

export function isCategoryFilter(value: string): value is CategoryFilter {
  return CATEGORY_FILTERS.some((category) => category === value);
}

export function isSortKey(value: string): value is SortKey {
  return SORT_KEYS.some((key) => key === value);
}

export function isItemKindValue(value: string): value is ItemKindValue {
  return ITEM_TYPES.some((kind) => kind === value);
}


export function isTypeFilter(value: string): value is TypeFilter {
  return TYPE_FILTERS.some((type) => type === value);
}