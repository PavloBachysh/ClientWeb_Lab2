export function readText(formData, name) {
    const value = formData.get(name);
    return typeof value === "string" ? value : "";
}
export function readOptionalText(formData, name) {
    const value = formData.get(name);
    return typeof value === "string" ? value : null;
}
export function hasChecked(formData, name) {
    return formData.has(name);
}
export function parseOptionalNumber(value) {
    if (value.trim() === "") {
        return null;
    }
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : null;
}
//# sourceMappingURL=form-values.js.map