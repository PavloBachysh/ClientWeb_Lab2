const titleCollator = new Intl.Collator("uk-UA");
export function normalize(value) {
    return String(value ?? "").trim().toLowerCase();
}
function durationOf(item) {
    return item.type === "film" ? item.duration : 0;
}
export function matchesQuery(item, query) {
    const needle = normalize(query);
    if (needle === "") {
        return true;
    }
    return (normalize(item.title).includes(needle) ||
        normalize(item.plot).includes(needle));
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
    return titleCollator.compare(a.title, b.title);
}
export function compareByDurationAsc(a, b) {
    return durationOf(a) - durationOf(b);
}
export function compareByDurationDesc(a, b) {
    return durationOf(b) - durationOf(a);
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
export function compareByRatingAsc(a, b) {
    return a.rating - b.rating;
}
export function compareByRatingDesc(a, b) {
    return b.rating - a.rating;
}
const COMPARATORS = {
    "name-asc": compareByTitle,
    "duration-asc": compareByDurationAsc,
    "duration-desc": compareByDurationDesc,
    "year-asc": compareByYearAsc,
    "year-desc": compareByYearDesc,
    "added-asc": compareByDateAsc,
    "added-desc": compareByDateDesc,
    "rating-asc": compareByRatingAsc,
    "rating-desc": compareByRatingDesc,
};
export function getComparator(sortKey) {
    return COMPARATORS[sortKey] ?? compareByTitle;
}
export function applyFilters(items, state) {
    return filterByCategory(filterByQuery(items, state.query), state.category).toSorted(getComparator(state.sort));
}
export function calculateStats(items) {
    let count = 0;
    let total = 0;
    let min = Number.POSITIVE_INFINITY;
    let max = Number.NEGATIVE_INFINITY;
    let watched = 0;
    for (const item of items) {
        const duration = durationOf(item);
        count += 1;
        total += duration;
        if (duration < min) {
            min = duration;
        }
        if (duration > max) {
            max = duration;
        }
        if (item.watched) {
            watched += 1;
        }
    }
    return {
        count,
        total,
        average: count === 0 ? null : total / count,
        min: count === 0 ? null : min,
        max: count === 0 ? null : max,
        watched,
    };
}
export function countByCategory(items) {
    const counts = {};
    for (const item of items) {
        counts[item.category] = (counts[item.category] ?? 0) + 1;
    }
    return counts;
}
//# sourceMappingURL=collection.js.map