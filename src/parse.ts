import { isCategory, isItemKindValue } from "./guards.js";
import type { Page } from "./types/catalog-query.js";
import type { ItemType, Season } from "./types/item.js";
import type { Review } from "./types/review.js";

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function isSeason(value: unknown): value is Season {
  return isRecord(value)
    && typeof value.title === "string"
    && typeof value.year === "number"
    && typeof value.episodesCount === "number";
}

export function isMenuItem(value: unknown): value is ItemType {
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
  const seasons: unknown = value.seasons;
  if (!Array.isArray(seasons)) {
    return false;
  }
  const list: readonly unknown[] = seasons;
  return list.every(isSeason);
}

export function isReview(value: unknown): value is Review {
  return isRecord(value)
    && typeof value.id === "string"
    && typeof value.itemId === "string"
    && typeof value.author === "string"
    && typeof value.rating === "number"
    && typeof value.comment === "string"
    && typeof value.createdAt === "string";
}

export function parseList<T>(
  json: string,
  isElement: (value: unknown) => value is T,
): T[] {
  const data: unknown = JSON.parse(json);
  if (!Array.isArray(data)) {
    return [];
  }
  const values: readonly unknown[] = data;
  return values.filter(isElement);
}

export function parseOne<T>(
  json: string,
  isElement: (value: unknown) => value is T,
): T | null {
  const data: unknown = JSON.parse(json);
  return isElement(data) ? data : null;
}

interface PageResponse {
  first: number;
  prev: number | null;
  pages: number;
  items: number;
  data: readonly unknown[];
}

export function isPageResponse(value: unknown): value is PageResponse {
  return isRecord(value)
    && typeof value.first === "number"
    && (value.prev === null || typeof value.prev === "number")
    && typeof value.pages === "number"
    && typeof value.items === "number"
    && Array.isArray(value.data);
}

export function parsePageResponse(text: string): Page<ItemType> | null {
  const response: unknown = JSON.parse(text);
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