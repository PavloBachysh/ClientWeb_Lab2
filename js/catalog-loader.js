import { updateFavoriteCount } from "./actions.js";
import { renderCatalogState } from "./catalog-view.js";
import { calculateStats, countByCategory } from "./collection.js";
import { isAbortError } from "./errors.js";
import { describeError, toListState } from "./load-state.js";
import { renderStats } from "./stats.js";
export async function loadCatalog(service, view, query, signal) {
    renderCatalogState(view, { status: "loading" }, query);
    try {
        const page = await service.getPage(query, signal);
        if (signal.aborted) {
            return { status: "aborted" };
        }
        renderCatalogState(view, toListState(page.data), query, page.total);
        updateFavoriteCount(view.counter, view.list);
        renderStats(view.statsList, calculateStats(page.data), countByCategory(page.data));
        return { status: "shown", page };
    }
    catch (error) {
        if (isAbortError(error) && signal.aborted) {
            return { status: "aborted" };
        }
        console.error(error);
        renderCatalogState(view, { status: "error", ...describeError(error) }, query);
        return { status: "failed" };
    }
}
//# sourceMappingURL=catalog-loader.js.map