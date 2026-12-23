import type { Category, ItemType } from "./types/item.js";

import type { FilterState } from "./types/filter-state.js";

export type {FilterState};

export interface CollectionStats {
  count: number;
  total: number;
  average: number | null;
  min: number | null;
  max: number | null;
  watched: number;
}

export type CategoryCounts = Partial<Record<Category, number>>;

type ItemComparator = (a: ItemType, b: ItemType) => number;

const titleCollator = new Intl.Collator("uk-UA");

export function normalize(value: string | null | undefined): string {
  return String(value ?? "").trim().toLowerCase();
}

function durationOf(item: ItemType): number {
  return item.type === "film" ? item.duration : 0;
}

export function matchesQuery(item: ItemType, query: string): boolean {
  const needle = normalize(query);
  if (needle === "") {
    return true;
  }
  return (
    normalize(item.title).includes(needle) ||
    normalize(item.plot).includes(needle)
  );
}

export function filterByQuery(
  items: readonly ItemType[],
  query: string,
): ItemType[] {
  return items.filter((item) => matchesQuery(item, query));
}

export function filterByCategory(
  items: readonly ItemType[],
  category: Category | "all",
): ItemType[] {
  if (category === "all") {
    return items.slice();
  }
  return items.filter((item) => item.category === category);
}

export function compareByTitle(a: ItemType, b: ItemType): number {
  return titleCollator.compare(a.title, b.title);
}

export function compareByDurationAsc(a: ItemType, b: ItemType): number {
  return durationOf(a) - durationOf(b);
}

export function compareByDurationDesc(a: ItemType, b: ItemType): number {
  return durationOf(b) - durationOf(a);
}

export function compareByYearAsc(a: ItemType, b: ItemType): number {
  return a.year - b.year;
}

export function compareByYearDesc(a: ItemType, b: ItemType): number {
  return b.year - a.year;
}

export function compareByDateAsc(a: ItemType, b: ItemType): number {
  return a.addedAt.localeCompare(b.addedAt);
}

export function compareByDateDesc(a: ItemType, b: ItemType): number {
  return b.addedAt.localeCompare(a.addedAt);
}

export function compareByRatingAsc(a: ItemType, b: ItemType): number {
  return a.rating - b.rating;
}

export function compareByRatingDesc(a: ItemType, b: ItemType): number {
  return b.rating - a.rating;
}

const COMPARATORS: Readonly<Record<string, ItemComparator>> = {
  "name-asc": compareByTitle,
  "duration-asc": compareByDurationAsc,
  "duration-desc": compareByDurationDesc,
  "year-asc": compareByYearAsc,
  "year-desc": compareByYearDesc,
  "added-asc": compareByDateAsc,
  "added-desc": compareByDateDesc,
  "rating-asc": compareByRatingAsc,
  "rating-desc": compareByRatingDesc,
} as const;

export function getComparator(sortKey: string): ItemComparator {
  return COMPARATORS[sortKey] ?? compareByTitle;
}

export function applyFilters(
  items: readonly ItemType[],
  state: FilterState,
): ItemType[] {
  return filterByCategory(filterByQuery(items, state.query), state.category).toSorted(
    getComparator(state.sort),
  );
}

export function calculateStats(items: readonly ItemType[]): CollectionStats {
  let count = 0;
  let total = 0;
  let min = Number.POSITIVE_INFINITY;
  let max = Number.NEGATIVE_INFINITY;
  let watched = 0;

  for (const item of items) {
    const duration = durationOf(item);
    count += 1;
    total += duration;
    if (duration < min) {
      min = duration;
    }
    if (duration > max) {
      max = duration;
    }
    if (item.watched) {
      watched += 1;
    }
  }

  return {
    count,
    total,
    average: count === 0 ? null : total / count,
    min: count === 0 ? null : min,
    max: count === 0 ? null : max,
    watched,
  };
}

export function countByCategory(items: readonly ItemType[]): CategoryCounts {
  const counts: CategoryCounts = {};
  for (const item of items) {
    counts[item.category] = (counts[item.category] ?? 0) + 1;
  }
  return counts;
}