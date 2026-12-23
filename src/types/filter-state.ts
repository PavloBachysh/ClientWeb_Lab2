import { CATEGORIES, type Category } from "./item.js";

export const CATEGORY_FILTERS = ["all", ...CATEGORIES] as const;

export type CategoryFilter = (typeof CATEGORY_FILTERS)[number];

export const SORT_KEYS = ["name-asc", "duration-asc", "duration-desc", "year-asc", "year-desc", "added-asc", "added-desc", "rating-desc", "rating-asc"] as const;

export type SortKey = (typeof SORT_KEYS)[number];


export const TYPE_FILTERS = ["all", "film", "series"] as const;

export type TypeFilter = (typeof TYPE_FILTERS)[number];

export interface FilterState {
  query: string;
  category: CategoryFilter;
  sort: SortKey;
}

export const DEFAULT_STATE: FilterState = {
  query: "",
  category: "all",
  sort: "name-asc"
};

