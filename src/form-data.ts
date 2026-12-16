import { readText } from "./form-values.js";
import { CATEGORIES, type Category, type ItemType, type Season } from "./types/item.js";

export interface ItemFormContext {
  id?: string | null;
  image?: string | null;
  imageAlt?: string | null;
  fullDescription?: string | null;
  seasons?: readonly Season[];
}

export function normalizeText(value: string): string {
  return value.trim().replace(/\s+/g, " ");
}

function parseIntOrDefault(value: string, fallback: number): number {
  const trimmed = value.trim();
  if (trimmed === "") {
    return fallback;
  }
  const parsed = Number(trimmed);
  return Number.isInteger(parsed) ? parsed : fallback;
}

function resolveCategory(value: string): Category {
  return CATEGORIES.find((category) => category === value) ?? "action";
}

function chosenFileName(formData: FormData): string | null {
  const file = formData.get("image");
  if (
    typeof File === "function" &&
    file instanceof File &&
    file.name !== "" &&
    file.size > 0
  ) {
    return `images/${file.name}`;
  }
  return null;
}

export function formDataToItem(
  formData: FormData,
  context: ItemFormContext = {},
): ItemType {
  const type = readText(formData, "type");
  const title = normalizeText(readText(formData, "title"));
  const category = resolveCategory(readText(formData, "category"));
  const year = parseIntOrDefault(readText(formData, "year"), 2026);
  const plot = normalizeText(readText(formData, "plot"));
  const addedAt = readText(formData, "addedAt") || todayIso();
  const code = normalizeText(readText(formData, "code"));
  const watched = formData.has("watched");
  const image =
    chosenFileName(formData) ??
    (context.image !== undefined && context.image !== null && context.image !== ""
      ? context.image
      : "placeholder.jpg");
  const imageAlt =
    context.imageAlt !== undefined && context.imageAlt !== null && context.imageAlt !== ""
      ? context.imageAlt
      : `Постер ${title}`;
  const fullDescription =
    context.fullDescription !== undefined ? context.fullDescription : null;
  const id =
    context.id !== undefined && context.id !== null && context.id !== ""
      ? context.id
      : `item-${todayIso()}`;

  if (type === "series") {
    return {
      id,
      title,
      image,
      imageAlt,
      type: "series",
      category,
      year,
      addedAt,
      plot,
      code,
      watched,
      fullDescription,
      seasons: context.seasons ? [...context.seasons] : [],
    };
  }

  return {
    id,
    title,
    image,
    imageAlt,
    type: "film",
    category,
    year,
    addedAt,
    plot,
    code,
    watched,
    fullDescription,
    duration: parseIntOrDefault(readText(formData, "duration"), 0),
  };
}

const VALUE_FIELDS = [
  "title",
  "type",
  "category",
  "year",
  "duration",
  "image",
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
}

export function todayIso(now: Date = new Date()): string {
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}