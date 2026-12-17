import { formatCategory, formatDuration } from "./format.js";
import type { Category } from "./types/item.js";

const DASH = "—";

export interface CatalogStats {
  count: number;
  total: number | null;
  average: number | null;
  watched: number;
}

export type CategoryCounts = Partial<Record<Category, number>>;

function isCategoryKey(key: string, byCategory: CategoryCounts): key is Category {
  return Object.prototype.hasOwnProperty.call(byCategory, key);
}

export function renderStats(
  list: HTMLDListElement,
  stats: CatalogStats,
  byCategory: CategoryCounts,
): void {
  const categoryRows: HTMLDivElement[] = [];
  for (const [key, count] of Object.entries(byCategory)) {
    if (isCategoryKey(key, byCategory) && typeof count === "number") {
      categoryRows.push(statRow(formatCategory(key), String(count)));
    }
  }

  const rows: HTMLDivElement[] = [
    statRow("Кількість", String(stats.count)),
    statRow(
      "Середня тривалість",
      stats.average === null ? DASH : formatDuration(stats.average),
    ),
    statRow(
      "Сумарна тривалість",
      stats.total === null ? DASH : formatDuration(stats.total),
    ),
    statRow("Переглянуто", String(stats.watched)),
    ...categoryRows,
  ];

  list.replaceChildren(...rows);
}

function statRow(term: string, value: string): HTMLDivElement {
  const group = document.createElement("div");
  group.className = "specs__pair";

  const name = document.createElement("dt");
  name.className = "specs__term";
  name.textContent = term;

  const amount = document.createElement("dd");
  amount.className = "specs__value";
  amount.textContent = value;

  group.append(name, amount);
  return group;
}