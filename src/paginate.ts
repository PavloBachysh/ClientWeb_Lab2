import type { Page } from "./types/catalog-query.js";

export function paginate<T>(
  items: readonly T[],
  page: number,
  perPage: number,
): Page<T> {
  const pages = Math.max(1, Math.ceil(items.length / perPage));
  const current = Math.min(Math.max(1, page), pages);
  const start = (current - 1) * perPage;
  return {
    data: items.slice(start, start + perPage),
    page: current,
    pages,
    total: items.length,
  };
}