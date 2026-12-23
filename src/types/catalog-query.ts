import type { CategoryFilter, SortKey, TypeFilter } from "./filter-state.js";

export const PER_PAGE = 6;

export interface CatalogQuery {
  query: string;
  category: CategoryFilter;
  type: TypeFilter;
  sort: SortKey;
  page: number;
}

export const DEFAULT_QUERY: CatalogQuery = {
  query: "",
  category: "all",
  type: "all",
  sort: "name-asc",
  page: 1,
};

export interface Page<T> {
  data: readonly T[];
  page: number;
  pages: number;
  total: number;
}