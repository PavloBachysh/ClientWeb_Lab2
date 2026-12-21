import { updateFavoriteCount } from "./actions.js";
import { renderCatalogState, type CatalogView } from "./catalog-view.js";
import {
  applyFilters,
  calculateStats,
  countByCategory,
  type FilterState,
} from "./collection.js";
import { REQUEST_TIMEOUT_MS } from "./config.js";
import { isAbortError } from "./errors.js";
import { withTimeout } from "./latest-request.js";
import { describeError, toListState } from "./load-state.js";
import type { MenuService } from "./menu-service.js";
import { renderStats } from "./stats.js";

export async function loadCatalog(
  service: MenuService,
  view: CatalogView,
  filter: FilterState,
  signal: AbortSignal,
): Promise<void> {
  renderCatalogState(view, { status: "loading" }, filter);
  try {
    const found = await service.searchItems(
      filter.query,
      withTimeout(signal, REQUEST_TIMEOUT_MS),
    );
    const visible = applyFilters(found, filter);
    renderCatalogState(view, toListState(visible), filter);
    updateFavoriteCount(view.counter, view.list);
    renderStats(
      view.statsList,
      calculateStats(visible),
      countByCategory(visible),
    );
  } catch (error) {
    if (isAbortError(error) && signal.aborted) {
      return;
    }
    console.error(error);
    renderCatalogState(view, { status: "error", ...describeError(error) }, filter);
  }
}