import { parseOptionalNumber, readText } from "./form-values.js";
import { isCategory, isItemKindValue } from "./guards.js";
import type { ItemType, Season } from "./types/item.js";

export interface ItemFormContext {
  id?: string | null;
  image?: string | null;
  imageAlt?: string | null;
  fullDescription?: string | null;
  rating?: number;
  seasons?: readonly Season[];
}

export function normalizeText(value: string): string {
  return value.trim().replace(/\s+/g, " ");
}

function chosenFileName(formData: FormData): string | null {
  const file = formData.get("image");
  if (
    typeof File === "function" &&
    file instanceof File &&
    file.name !== "" &&
    file.size > 0
  ) {
    return file.name;
  }
  return null;
}

export type ParseResult =
  | { ok: true; item: ItemType }
  | { ok: false; field: "type" | "category" | "year" | "duration" };

export function formDataToItem(
  formData: FormData,
  context: ItemFormContext = {},
): ParseResult {
  const type = readText(formData, "type");
  if (!isItemKindValue(type)) {
    return { ok: false, field: "type" };
  }
  const category = readText(formData, "category");
  if (!isCategory(category)) {
    return { ok: false, field: "category" };
  }
  const year = parseOptionalNumber(readText(formData, "year"));
  if (year === null) {
    return { ok: false, field: "year" };
  }

  const common = {
    id: context.id || `item-${todayIso()}`,
    title: normalizeText(readText(formData, "title")),
    image: chosenFileName(formData) ?? (context.image || "placeholder.jpg"),
    imageAlt:
      context.imageAlt || `Постер ${normalizeText(readText(formData, "title"))}`,
    category,
    year,
    addedAt: readText(formData, "addedAt") || todayIso(),
    plot: normalizeText(readText(formData, "plot")),
    code: normalizeText(readText(formData, "code")),
    watched: formData.has("watched"),
    fullDescription: context.fullDescription ?? null,
    rating: context.rating ?? 0,
  };

  if (type === "series") {
    const seasons = context.seasons ? [...context.seasons] : [];
    return { ok: true, item: { ...common, type, seasons } };
  }

  const duration = parseOptionalNumber(readText(formData, "duration"));
  if (duration === null) {
    return { ok: false, field: "duration" };
  }
  return { ok: true, item: { ...common, type, duration } };
}

const VALUE_FIELDS = [
  "title",
  "type",
  "category",
  "year",
  "duration",
  "plot",
  "addedAt",
  "code",
] as const;

export function fillForm(form: HTMLFormElement, item: ItemType): void {
  for (const name of VALUE_FIELDS) {
    const control = form.elements.namedItem(name);
    if (
      !(control instanceof HTMLInputElement) &&
      !(control instanceof HTMLSelectElement) &&
      !(control instanceof HTMLTextAreaElement)
    ) {
      continue;
    }

    if (name === "duration") {
      control.value = item.type === "film" ? String(item.duration) : "";
      continue;
    }

    const fieldValue = item[name];
    control.value =
      fieldValue === null || fieldValue === undefined ? "" : String(fieldValue);
  }

  const watchedControl = form.elements.namedItem("watched");
  if (watchedControl instanceof HTMLInputElement) {
    watchedControl.checked = item.watched;
  }

  const idControl = form.elements.namedItem("id");
  if (idControl instanceof HTMLInputElement) {
    idControl.value = item.id;
  }

  const seasons = form.elements.namedItem("seasons");
  if (seasons instanceof HTMLInputElement) {
    seasons.value = item.type === "series" ? String(item.seasons.length) : "";
  }
}

export function todayIso(now: Date = new Date()): string {
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}