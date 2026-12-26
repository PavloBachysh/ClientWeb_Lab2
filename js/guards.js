import { CATEGORIES } from "./types/item.js";
import { CATEGORY_FILTERS, SORT_KEYS, TYPE_FILTERS, } from "./types/filter-state.js";
export const ITEM_TYPES = ["film", "series"];
export function isCategory(value) {
    return CATEGORIES.some((category) => category === value);
}
export function isCategoryFilter(value) {
    return CATEGORY_FILTERS.some((category) => category === value);
}
export function isSortKey(value) {
    return SORT_KEYS.some((key) => key === value);
}
export function isItemKindValue(value) {
    return ITEM_TYPES.some((kind) => kind === value);
}
export function isTypeFilter(value) {
    return TYPE_FILTERS.some((type) => type === value);
}
//# sourceMappingURL=guards.js.map