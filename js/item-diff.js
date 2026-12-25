export const EDITABLE_FIELDS = [
    "title",
    "category",
    "year",
    "addedAt",
    "plot",
    "code",
    "watched",
    "image",
    "imageAlt",
    "fullDescription",
];
function isSameValue(a, b) {
    return JSON.stringify(a) === JSON.stringify(b);
}
function copyField(patch, source, key) {
    patch[key] = source[key];
}
export function diffItem(original, edited) {
    const common = {};
    for (const key of EDITABLE_FIELDS) {
        if (!isSameValue(original[key], edited[key])) {
            copyField(common, edited, key);
        }
    }
    const patch = { ...common };
    if (original.type !== edited.type) {
        patch.type = edited.type;
    }
    if (edited.type === "film") {
        if (original.type !== "film" || original.duration !== edited.duration) {
            patch.duration = edited.duration;
        }
        if (original.type === "series") {
            patch.seasons = [];
        }
    }
    else if (original.type !== "series"
        || !isSameValue(original.seasons, edited.seasons)) {
        patch.seasons = edited.seasons;
    }
    return patch;
}
export function isEmptyPatch(patch) {
    return Object.keys(patch).length === 0;
}
//# sourceMappingURL=item-diff.js.map