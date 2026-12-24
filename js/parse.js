import { isCategory, isItemKindValue } from "./guards.js";
export function isRecord(value) {
    return typeof value === "object" && value !== null && !Array.isArray(value);
}
export function isSeason(value) {
    return isRecord(value)
        && typeof value.title === "string"
        && typeof value.year === "number"
        && typeof value.episodesCount === "number";
}
export function isMenuItem(value) {
    if (!isRecord(value)) {
        return false;
    }
    const { type, category } = value;
    const hasCommonFields = typeof value.id === "string"
        && typeof value.title === "string"
        && typeof value.image === "string"
        && typeof value.imageAlt === "string"
        && typeof value.year === "number"
        && typeof value.addedAt === "string"
        && typeof value.plot === "string"
        && typeof value.code === "string"
        && typeof value.watched === "boolean"
        && typeof value.rating === "number"
        && (typeof value.fullDescription === "string" || value.fullDescription === null)
        && typeof category === "string"
        && isCategory(category)
        && typeof type === "string"
        && isItemKindValue(type);
    if (!hasCommonFields) {
        return false;
    }
    if (type === "film") {
        return typeof value.duration === "number";
    }
    const seasons = value.seasons;
    if (!Array.isArray(seasons)) {
        return false;
    }
    const list = seasons;
    return list.every(isSeason);
}
export function isReview(value) {
    return isRecord(value)
        && typeof value.id === "string"
        && typeof value.itemId === "string"
        && typeof value.author === "string"
        && typeof value.rating === "number"
        && typeof value.comment === "string"
        && typeof value.createdAt === "string";
}
export function parseList(json, isElement) {
    const data = JSON.parse(json);
    if (!Array.isArray(data)) {
        return [];
    }
    const values = data;
    return values.filter(isElement);
}
export function parseOne(json, isElement) {
    const data = JSON.parse(json);
    return isElement(data) ? data : null;
}
export function isPageResponse(value) {
    return isRecord(value)
        && typeof value.first === "number"
        && (value.prev === null || typeof value.prev === "number")
        && typeof value.pages === "number"
        && typeof value.items === "number"
        && Array.isArray(value.data);
}
export function parsePageResponse(text) {
    const response = JSON.parse(text);
    if (!isPageResponse(response)) {
        return null;
    }
    return {
        data: response.data.filter(isMenuItem),
        page: response.prev === null ? response.first : response.prev + 1,
        pages: response.pages,
        total: response.items,
    };
}
//# sourceMappingURL=parse.js.map