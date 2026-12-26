import { CATEGORIES } from "./item.js";
export const CATEGORY_FILTERS = ["all", ...CATEGORIES];
export const SORT_KEYS = ["name-asc", "duration-asc", "duration-desc", "year-asc", "year-desc", "added-asc", "added-desc", "rating-desc", "rating-asc"];
export const TYPE_FILTERS = ["all", "film", "series"];
export const DEFAULT_STATE = {
    query: "",
    category: "all",
    sort: "name-asc"
};
//# sourceMappingURL=filter-state.js.map