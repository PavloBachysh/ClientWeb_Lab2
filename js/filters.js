import { readText } from "./form-values.js";
import { isCategoryFilter, isSortKey } from "./guards.js";
import { DEFAULT_STATE, } from "./types/filter-state.js";
const QUERY_MAX = 80;
export { DEFAULT_STATE };
export function readFilterState(data) {
    const rawQuery = readText(data, "query").slice(0, QUERY_MAX);
    const rawCategory = readText(data, "category");
    const rawSort = readText(data, "sort");
    return {
        query: rawQuery,
        category: isCategoryFilter(rawCategory)
            ? rawCategory
            : DEFAULT_STATE.category,
        sort: isSortKey(rawSort) ? rawSort : DEFAULT_STATE.sort,
    };
}
export function readFilterStateFromSearch(search) {
    const params = new URLSearchParams(search.startsWith("?") ? search.slice(1) : search);
    const query = params.get("query");
    const category = params.get("category");
    const sort = params.get("sort");
    return {
        query: query === null ? DEFAULT_STATE.query : query.slice(0, QUERY_MAX),
        category: category !== null && isCategoryFilter(category)
            ? category
            : DEFAULT_STATE.category,
        sort: sort !== null && isSortKey(sort) ? sort : DEFAULT_STATE.sort,
    };
}
export function writeFilterState(form, state) {
    const queryControl = form.elements.namedItem("query");
    if (queryControl instanceof HTMLInputElement) {
        queryControl.value = state.query;
    }
    const categoryControl = form.elements.namedItem("category");
    if (categoryControl instanceof RadioNodeList) {
        for (const entry of categoryControl) {
            if (entry instanceof HTMLInputElement) {
                entry.checked = entry.value === state.category;
            }
        }
    }
    else if (categoryControl instanceof HTMLInputElement) {
        categoryControl.checked = categoryControl.value === state.category;
    }
    const sortControl = form.elements.namedItem("sort");
    if (sortControl instanceof HTMLSelectElement) {
        sortControl.value = state.sort;
    }
}
//# sourceMappingURL=filters.js.map