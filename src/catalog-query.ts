import { normalize } from "./collection.js";
import { isCategoryFilter, isSortKey, isTypeFilter } from "./guards.js";
import { DEFAULT_QUERY, type CatalogQuery } from "./types/catalog-query.js";
import type { SortKey } from "./types/filter-state.js";

const QUERY_MAX = 80;
const CATALOG_KEYS = ["q", "category", "type", "sort", "page"] as const;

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


export function parsePage(value: string | null): number {
  if (value === null || value.trim() === "") {
    return DEFAULT_QUERY.page;
  }
  const page = Number(value);
  if (!Number.isInteger(page) || page < 1) {
    return DEFAULT_QUERY.page;
  }
  return page;
}

export function readCatalogQuery(params: URLSearchParams): CatalogQuery {
  const category = params.get("category") ?? "";
  const type = params.get("type") ?? "";
  const sort = params.get("sort") ?? "";
  return {
    query: (params.get("q") ?? DEFAULT_QUERY.query).slice(0, QUERY_MAX),
    category: isCategoryFilter(category) ? category : DEFAULT_QUERY.category,
    type: isTypeFilter(type) ? type : DEFAULT_QUERY.type,
    sort: isSortKey(sort) ? sort : DEFAULT_QUERY.sort,
    page: parsePage(params.get("page")),
  };
}

export function writeCatalogQuery(query: CatalogQuery): string {
  const params = new URLSearchParams();
  if (query.query !== DEFAULT_QUERY.query) {
    params.set("q", query.query);
  }
  if (query.category !== DEFAULT_QUERY.category) {
    params.set("category", query.category);
  }
  if (query.type !== DEFAULT_QUERY.type) {
    params.set("type", query.type);
  }
  if (query.sort !== DEFAULT_QUERY.sort) {
    params.set("sort", query.sort);
  }
  if (query.page !== DEFAULT_QUERY.page) {
    params.set("page", String(query.page));
  }
  const text = params.toString();
  return text === "" ? "" : `?${text}`;
}

export function buildAddress(search: string, query: CatalogQuery): string {
  const params = new URLSearchParams(search);
  for (const key of CATALOG_KEYS) {
    params.delete(key);
  }
  for (const [key, value] of new URLSearchParams(writeCatalogQuery(query))) {
    params.append(key, value);
  }
  const text = params.toString();
  return text === "" ? "" : `?${text}`;
}