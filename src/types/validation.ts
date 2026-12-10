import type { Category, Item } from "./item.js";

export type ItemKind = "film" | "series" | "";

export interface ValidationContext {
  items: readonly Item[];
  currentId: string | null;
  today: string;
  category: Category | "";
  type?: ItemKind;
  minYear?: number;
  maxYear?: number;
  minDuration?: number;
  maxDuration?: number;
  maxCustomLength?: number;
}

export type Validator = (value: string, context: ValidationContext) => string;