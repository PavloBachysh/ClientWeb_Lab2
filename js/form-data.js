function readText(formData, name) {
    const value = formData.get(name);
    return typeof value === "string" ? value : "";
}
export function normalizeText(value) {
    return value.trim().replace(/\s+/g, " ");
}
function numberOrNull(value) {
    return value.trim() === "" ? null : Number(value);
}
function chosenFileName(formData) {
    const file = formData.get("image");
    if (typeof File === "function" && file instanceof File && file.name !== "" && file.size > 0) {
        return file.name;
    }
    return null;
}
export function formDataToItem(formData, context = {}) {
    const type = readText(formData, "type");
    return {
        id: context.id ?? null,
        title: normalizeText(readText(formData, "title")),
        type: type,
        category: readText(formData, "category"),
        year: numberOrNull(readText(formData, "year")),
        duration: numberOrNull(readText(formData, "duration")),
        image: `images/${chosenFileName(formData)}` ?? context.poster ?? null,
        plot: normalizeText(readText(formData, "plot")),
        addedAt: readText(formData, "addedAt") || todayIso(),
        code: normalizeText(readText(formData, "code")),
        watched: formData.has("watched")
        // code: normalizeText(readText(formData, "code")),
        // image: chosenFileName(formData) ?? context.poster ?? null,
        // seasons: type === "series" ? numberOrNull(readText(formData, "seasons")) : null,
        // addedAt: readText(formData, "addedAt") || todayIso(),
        // shortDescription: normalizeText(readText(formData, "shortDescription")),
        // fullDescription: normalizeText(readText(formData, "fullDescription")),
        // watched: formData.has("watched"),
        // seasons: context.seasons ?? []
    };
}
// const VALUE_FIELDS = ["title", "code", "type", "category", "year", "durationMinutes", "seasons", "addedAt", "shortDescription", "fullDescription"];
const VALUE_FIELDS = ["title", "type", "category", "year", "duration", "image", "plot", "addedAt", "code", "watched"];
export function fillForm(form, item) {
    for (const name of VALUE_FIELDS) {
        const field = form.elements[name];
        if (!field) {
            continue;
        }
        const value = item[name];
        field.value = value === null || value === undefined ? "" : String(value);
    }
    if (form.elements.watched) {
        form.elements.watched.checked = item.watched === true;
    }
    if (form.elements.id) {
        form.elements.id.value = item.id;
    }
}
export function todayIso(now = new Date()) {
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, "0");
    const day = String(now.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
}
//# sourceMappingURL=form-data.js.map