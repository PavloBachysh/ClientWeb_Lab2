import { updateFavoriteCount } from "./actions.js";
import { renderCatalog } from "./catalog.js";
import {
  applyFilters,
  calculateStats,
  countByCategory,
  type FilterState,
} from "./collection.js";
import { REQUEST_TIMEOUT_MS } from "./config.js";
import { isAbortError } from "./errors.js";
import { withTimeout } from "./latest-request.js";
import { formatFilterCategory, formatFoundCount } from "./format.js";
import type { MenuService } from "./menu-service.js";
import { renderStats } from "./stats.js";
import type { ItemType } from "./types/item.js";



export interface CatalogView {
  list: HTMLUListElement;
  template: HTMLTemplateElement;
  status: HTMLElement;
  statsList: HTMLDListElement;
  counter: HTMLElement;
  formId: string;
}

function createMessageItem(text: string): HTMLLIElement {
  const item = document.createElement("li");
  item.className = "catalog__empty";
  const message = document.createElement("p");
  message.textContent = text;
  item.append(message);
  return item;
}

function showLoading(view: CatalogView): void {
  view.status.textContent = "Завантаження…";
  view.list.setAttribute("aria-busy", "true");
  if (view.list.children.length === 0) {
    view.list.replaceChildren(createMessageItem("Завантаження…"));
  }
}

function showItems(
  view: CatalogView,
  state: FilterState,
  found: readonly ItemType[],
): void {
  const visible = applyFilters(found, state);
  renderCatalog(view.list, visible, view.template, document.baseURI, {
    query: state.query,
    category: state.category,
    categoryLabel: formatFilterCategory(state.category),
    catalogEmpty: state.query.trim() === "" && state.category === "all",
    formId: view.formId,
  });
  view.list.removeAttribute("aria-busy");
  view.status.textContent = formatFoundCount(visible.length);
  updateFavoriteCount(view.counter, view.list);
  renderStats(
    view.statsList,
    calculateStats(visible),
    countByCategory(visible),
  );
}

function showError(view: CatalogView): void {
  view.list.replaceChildren(
    createMessageItem("Не вдалося завантажити каталог. Спробуйте пізніше."),
  );
  view.list.removeAttribute("aria-busy");
  view.status.textContent = "Помилка завантаження каталогу";
}

export async function loadCatalog(
  service: MenuService,
  view: CatalogView,
  state: FilterState,
  signal: AbortSignal,
): Promise<void> {
  showLoading(view);
  try {
    const found = await service.searchItems(
      state.query,
      withTimeout(signal, REQUEST_TIMEOUT_MS),
    );
    showItems(view, state, found);
  } catch (error) {
    if (isAbortError(error) && signal.aborted) {
      return;
    }
    showError(view);
    console.error(error);
  }
}