import { normalize } from "./collection.js";
import type { CatalogQuery } from "./types/catalog-query.js";
import type { SortKey } from "./types/filter-state.js";

const SORT_PARAMS = {
  "name-asc": "title",
  "duration-asc": "duration",
  "duration-desc": "-duration",
  "year-asc": "year",
  "year-desc": "-year",
  "added-asc": "addedAt",
  "added-desc": "-addedAt",
  "rating-desc": "-rating",
  "rating-asc": "rating",
} satisfies Record<SortKey, string>;

export function buildWhere(
  query: CatalogQuery,
): Record<string, unknown> | null {
  const where: Record<string, unknown> = {};
  if (query.category !== "all") {
    where.category = { eq: query.category };
  }
  if (query.type !== "all") {
    where.type = { eq: query.type };
  }
  const needle = normalize(query.query);
  if (needle !== "") {
    where.or = [
      { title: { contains: needle } },
      { plot: { contains: needle } },
    ];
  }
  return Object.keys(where).length === 0 ? null : where;
}

export function buildCatalogParams(
  query: CatalogQuery,
  perPage: number,
): Record<string, string> {
  const params: Record<string, string> = {
    _sort: SORT_PARAMS[query.sort],
    _page: String(query.page),
    _per_page: String(perPage),
  };
  const where = buildWhere(query);
  if (where !== null) {
    params._where = JSON.stringify(where);
  }
  return params;
}