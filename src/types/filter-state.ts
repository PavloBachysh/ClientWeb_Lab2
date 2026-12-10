import type { Category } from "./item.js";

export const SORT_KEYS = ["name-asc", "duration-asc", "duration-desc", "year-asc", "year-desc", "added-asc", "added-desc"] as const;

export type SortKey = (typeof SORT_KEYS)[number];

export interface FilterState {
  query: string;
  category: Category | "all";
  sort: SortKey;
}

export const DEFAULT_STATE: FilterState = {
  query: "",
  category: "all",
  sort: "name-asc"
};