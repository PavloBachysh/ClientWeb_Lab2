import { normalize } from "./collection.js";

function collapsed(value) {
  return normalize(value).replace(/\s+/g, " ");
}

export function trimmedLength(min, max) {
  return function validateTrimmedLength(value) {
    const raw = String(value ?? "");
    const trimmed = raw.trim();
    if (trimmed === "" && raw !== "") {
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

export function optionalTrimmedLength(min, max) {
  return function validateOptionalTrimmedLength(value) {
    const raw = String(value ?? "");
    if (raw.trim() === "") {
      return raw === "" ? "" : "Введіть текст, а не лише пробіли";
    }
    return trimmedLength(min, max)(raw);
  };
}

export function validateTitleUnique(value, context) {
  const needle = collapsed(value);
  if (needle === "") {
    return "";
  }
  const items = context?.items ?? [];
  const duplicate = items.some(
    (item) =>
      item.id !== context?.currentId &&
      collapsed(item.title ?? item.name ?? "") === needle
  );
  return duplicate ? "Позиція з такою назвою вже є в каталозі" : "";
}

export function validateNotInFuture(value, context) {
  const dateValue = String(value ?? "").trim();
  if (dateValue === "" || !context?.today) {
    return "";
  }
  return dateValue > context.today
    ? "Дата додавання не може бути в майбутньому"
    : "";
}

export function validateSeasonsByType(value, context) {
  const seasons = String(value ?? "").trim();
  const type = context?.type;

  if (type === "series" && seasons === "") {
    return "Вкажіть кількість сезонів для серіалу";
  }
  if (type === "film" && seasons !== "") {
    return "Для фільму кількість сезонів має бути порожньою";
  }
  return "";
}

export function validateYearRange(value, context) {
  const raw = String(value ?? "").trim();
  if (raw === "") {
    return "";
  }
  const year = Number(raw);
  const minYear = context?.minYear ?? 1888;
  const maxYear = context?.maxYear ?? 2027;

  if (!Number.isInteger(year) || year < minYear || year > maxYear) {
    return `Рік має бути цілим числом від ${minYear} до ${maxYear}`;
  }
  return "";
}

export function validateDurationRange(value, context) {
  const raw = String(value ?? "").trim();
  if (raw === "") {
    return "";
  }
  const minutes = Number(raw);
  const min = context?.minDuration ?? 1;
  const max = context?.maxDuration ?? 600;

  if (!Number.isInteger(minutes) || minutes < min || minutes > max) {
    return `Тривалість має бути від ${min} до ${max} хвилин`;
  }
  return "";
}

export function validateRatingChosen(value) {
  return String(value ?? "").trim() === "" ? "Оберіть оцінку" : "";
}

export function validateConsentChecked(value) {
  return value ? "" : "Підтвердьте згоду на обробку даних відгуку";
}

export function validateOptionalPhone(value) {
  const raw = String(value ?? "").trim();
  if (raw === "") {
    return "";
  }
  return /^\+?[0-9\s()-]{7,20}$/.test(raw)
    ? ""
    : "Введіть коректний номер телефону";
}

export function validateChoiceOrCustomMax(value, context) {
  const text = String(value ?? "").trim();
  const maxLen = context?.maxCustomLength ?? 40;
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
  addedAt: [validateNotInFuture]
};

export const reviewFieldRules = {
  authorName: [trimmedLength(2, 80)],
  phone: [validateOptionalPhone],
  rating: [validateRatingChosen],
  with: [trimmedLength(1, 40)],
  comment: [optionalTrimmedLength(10, 500)],
  consent: [validateConsentChecked]
};