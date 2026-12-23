import type { Film, Series } from "./item.js";

export type MenuItemPatch =
  Partial<Omit<Film, "id" | "type" | "rating">>
  & Partial<Omit<Series, "id" | "type" | "rating">>
  & { type?: "film" | "series" };