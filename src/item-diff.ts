import type { Item, ItemType } from "./types/item.js";
import type { MenuItemPatch } from "./types/menu-item-patch.js";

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
] as const satisfies readonly (keyof Item)[];

type EditableKey = (typeof EDITABLE_FIELDS)[number];
type EditableValues = Pick<Item, EditableKey>;
type EditablePatch = Partial<EditableValues>;

function isSameValue(a: unknown, b: unknown): boolean {
  return JSON.stringify(a) === JSON.stringify(b);
}

function copyField<K extends EditableKey>(
  patch: EditablePatch,
  source: EditableValues,
  key: K,
): void {
  patch[key] = source[key];
}

export function diffItem(original: ItemType, edited: ItemType): MenuItemPatch {
  const common: EditablePatch = {};
  for (const key of EDITABLE_FIELDS) {
    if (!isSameValue(original[key], edited[key])) {
      copyField(common, edited, key);
    }
  }
  const patch: MenuItemPatch = { ...common };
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
  } else if (
    original.type !== "series"
    || !isSameValue(original.seasons, edited.seasons)
  ) {
    patch.seasons = edited.seasons;
  }
  return patch;
}

export function isEmptyPatch(patch: MenuItemPatch): boolean {
  return Object.keys(patch).length === 0;
}