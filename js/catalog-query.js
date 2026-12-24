import { normalize } from "./collection.js";
const SORT_PARAMS = {
    "name-asc": "title",
    "duration-asc": "duration",
    "duration-desc": "-duration",
    "year-asc": "year",
    "year-desc": "-year",
    "added-asc": "addedAt",
    "added-desc": "-addedAt",
    "rating-desc": "-rating",
    "rating-asc": "rating",
};
export function buildWhere(query) {
    const where = {};
    if (query.category !== "all") {
        where.category = { eq: query.category };
    }
    if (query.type !== "all") {
        where.type = { eq: query.type };
    }
    const needle = normalize(query.query);
    if (needle !== "") {
        where.or = [
            { title: { contains: needle } },
            { plot: { contains: needle } },
        ];
    }
    return Object.keys(where).length === 0 ? null : where;
}
export function buildCatalogParams(query, perPage) {
    const params = {
        _sort: SORT_PARAMS[query.sort],
        _page: String(query.page),
        _per_page: String(perPage),
    };
    const where = buildWhere(query);
    if (where !== null) {
        params._where = JSON.stringify(where);
    }
    return params;
}
//# sourceMappingURL=catalog-query.js.map