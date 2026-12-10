const titleCollator = new Intl.Collator("uk-UA");
export function normalize(value) {
    return String(value ?? "").trim().toLowerCase();
}
export function matchesQuery(item, query) {
    const needle = normalize(query);
    if (needle === "") {
        return true;
    }
    return normalize(item.title).includes(needle)
        || normalize(item.shortDescription).includes(needle);
}
export function filterByQuery(items, query) {
    return items.filter((item) => matchesQuery(item, query));
}
export function filterByCategory(items, category) {
    if (category === "all") {
        return items.slice();
    }
    return items.filter((item) => item.category === category);
}
export function compareByTitle(a, b) {
    // return a.title < b.title ? -1 : a.title > b.title ? 1 : 0;
    return titleCollator.compare(a.title, b.title);
}
export function compareByDurationAsc(a, b) {
    return a.durationMinutes - b.durationMinutes;
}
export function compareByDurationDesc(a, b) {
    return b.durationMinutes - a.durationMinutes;
}
export function compareByYearAsc(a, b) {
    return a.year - b.year;
}
export function compareByYearDesc(a, b) {
    return b.year - a.year;
}
export function compareByDateAsc(a, b) {
    return a.addedAt.localeCompare(b.addedAt);
}
export function compareByDateDesc(a, b) {
    return b.addedAt.localeCompare(a.addedAt);
}
const COMPARATORS = {
    "name-asc": compareByTitle,
    "duration-asc": compareByDurationAsc,
    "duration-desc": compareByDurationDesc,
    "year-asc": compareByYearAsc,
    "year-desc": compareByYearDesc,
    "added-asc": compareByDateAsc,
    "added-desc": compareByDateDesc
};
export function getComparator(sortKey) {
    return COMPARATORS[sortKey] ?? compareByTitle;
}
export function applyFilters(items, state) {
    return filterByCategory(filterByQuery(items, state.query), state.category)
        .toSorted(getComparator(state.sort));
}
export function calculateStats(items) {
    const initial = { count: 0, total: 0, min: Infinity, max: -Infinity, watched: 0 };
    const acc = items.reduce((result, item) => ({
        count: result.count + 1,
        total: result.total + item.durationMinutes,
        min: Math.min(result.min, item.durationMinutes),
        max: Math.max(result.max, item.durationMinutes),
        watched: result.watched + (item.watched ? 1 : 0)
    }), initial);
    return {
        count: acc.count,
        total: acc.total,
        average: acc.count === 0 ? null : acc.total / acc.count,
        min: acc.count === 0 ? null : acc.min,
        max: acc.count === 0 ? null : acc.max,
        watched: acc.watched
    };
}
export function countByCategory(items) {
    return items.reduce((result, item) => ({
        ...result,
        [item.category]: (result[item.category] ?? 0) + 1
    }), {});
}
//# sourceMappingURL=collection.js.map