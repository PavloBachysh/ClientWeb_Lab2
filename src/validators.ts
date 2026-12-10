import { normalize } from "./collection.js";
import type { Film, Series } from "./types/item.js";
import type { ValidationContext, Validator } from "./types/validation.js";

type ItemFieldKey = keyof Omit<Film, "id"> | keyof Omit<Series, "id">;

function collapsed(value: string): string {
  return normalize(value).replace(/\s+/g, " ");
}

export function trimmedLength(min: number, max: number): Validator {
  return (value: string): string => {
    const trimmed = value.trim();
    if (trimmed === "" && value !== "") {
      return "Введіть текст, а не лише пробіли";
    }
    if (trimmed.length < min) {
      return `Введіть щонайменше ${min} символів`;
    }
    if (trimmed.length > max) {
      return `Введіть не більше ${max} символів`;
    }
    return "";
  };
}

export function optionalTrimmedLength(min: number, max: number): Validator {
  return (value: string, context: ValidationContext): string => {
    if (value.trim() === "") {
      return value === "" ? "" : "Введіть текст, а не лише пробіли";
    }
    return trimmedLength(min, max)(value, context);
  };
}

export function validateTitleUnique(value: string, context: ValidationContext): string {
  const needle = collapsed(value);
  if (needle === "") {
    return "";
  }
  const duplicate = context.items.some(
    (item) => item.id !== context.currentId && collapsed(item.title) === needle,
  );
  return duplicate ? "Позиція з такою назвою вже є в каталозі" : "";
}

export function validateNotInFuture(value: string, context: ValidationContext): string {
  const dateValue = value.trim();
  if (dateValue === "" || context.today === "") {
    return "";
  }
  return dateValue > context.today
    ? "Дата додавання не може бути в майбутньому"
    : "";
}

export function validateSeasonsByType(value: string, context: ValidationContext): string {
  const seasons = value.trim();
  const type = context.type;

  if (type === "series" && seasons === "") {
    return "Вкажіть кількість сезонів для серіалу";
  }
  if (type === "film" && seasons !== "") {
    return "Для фільму кількість сезонів має бути порожньою";
  }
  return "";
}

export function validateYearRange(value: string, context: ValidationContext): string {
  const raw = value.trim();
  if (raw === "") {
    return "";
  }
  const year = Number(raw);
  const minYear = context.minYear ?? 1888;
  const maxYear = context.maxYear ?? 2027;

  if (!Number.isInteger(year) || year < minYear || year > maxYear) {
    return `Рік має бути цілим числом від ${minYear} до ${maxYear}`;
  }
  return "";
}

export function validateDurationRange(value: string, context: ValidationContext): string {
  const raw = value.trim();
  if (raw === "") {
    return "";
  }
  const minutes = Number(raw);
  const min = context.minDuration ?? 1;
  const max = context.maxDuration ?? 600;

  if (!Number.isInteger(minutes) || minutes < min || minutes > max) {
    return `Тривалість має бути від ${min} до ${max} хвилин`;
  }
  return "";
}

export function validateRatingChosen(value: string): string {
  return value.trim() === "" ? "Оберіть оцінку" : "";
}

export function validateConsentChecked(value: string): string {
  return value.trim() !== "" ? "" : "Підтвердьте згоду на обробку даних відгуку";
}

export function validateOptionalPhone(value: string): string {
  const raw = value.trim();
  if (raw === "") {
    return "";
  }
  return /^\+?[0-9\s()-]{7,20}$/.test(raw)
    ? ""
    : "Введіть коректний номер телефону";
}

export function validateChoiceOrCustomMax(value: string, context: ValidationContext): string {
  const text = value.trim();
  const maxLen = context.maxCustomLength ?? 40;
  if (text.length > maxLen) {
    return `Значення має бути не довше ${maxLen} символів`;
  }
  return "";
}

export const itemFieldRules = {
  title: [trimmedLength(2, 80), validateTitleUnique],
  seasons: [validateSeasonsByType],
  year: [validateYearRange],
  duration: [validateDurationRange],
  plot: [trimmedLength(1, 300)],
  addedAt: [validateNotInFuture],
} satisfies Partial<Record<ItemFieldKey, readonly Validator[]>>;

export const reviewFieldRules = {
  authorName: [trimmedLength(2, 80)],
  phone: [validateOptionalPhone],
  rating: [validateRatingChosen],
  with: [validateChoiceOrCustomMax],
  comment: [optionalTrimmedLength(10, 500)],
  consent: [validateConsentChecked],
} satisfies Record<"authorName" | "phone" | "rating" | "with" | "comment" | "consent", readonly Validator[]>;