import { updateFavoriteCount } from "./actions.js";
import { renderCatalogState, type CatalogView } from "./catalog-view.js";
import { calculateStats, countByCategory } from "./collection.js";
import { isAbortError } from "./errors.js";
import { describeError, toListState } from "./load-state.js";
import type { MenuService } from "./menu-service.js";
import { renderStats } from "./stats.js";
import type { CatalogQuery, Page } from "./types/catalog-query.js";
import type { ItemType } from "./types/item.js";

export type CatalogLoadResult =
  | { status: "shown"; page: Page<ItemType> }
  | { status: "aborted" }
  | { status: "failed" };

export async function loadCatalog(
  service: MenuService,
  view: CatalogView,
  query: CatalogQuery,
  signal: AbortSignal,
): Promise<CatalogLoadResult> {
  renderCatalogState(view, { status: "loading" }, query);
  try {
    const page = await service.getPage(query, signal);
    if (signal.aborted) {
      return { status: "aborted" };
    }
    renderCatalogState(view, toListState(page.data), query, page.total);
    updateFavoriteCount(view.counter, view.list);
    renderStats(
      view.statsList,
      calculateStats(page.data),
      countByCategory(page.data),
    );
    return { status: "shown", page };
  } catch (error) {
    if (isAbortError(error) && signal.aborted) {
      return { status: "aborted" };
    }
    console.error(error);
    renderCatalogState(
      view,
      { status: "error", ...describeError(error) },
      query,
    );
    return { status: "failed" };
  }
}