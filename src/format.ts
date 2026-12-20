import { isCategory } from "./guards.js";
import type { Category, ItemType } from "./types/item.js";

const dateFormat = new Intl.DateTimeFormat("uk-UA", {
  dateStyle: "long",
  timeZone: "UTC",
});

const numberFormat = new Intl.NumberFormat("uk-UA");

const pluralRules = new Intl.PluralRules("uk-UA");

export interface PluralForms {
  one: string;
  few: string;
  many: string;
  other: string;
}

const filmForms: PluralForms = {
  one: "фільм",
  few: "фільми",
  many: "фільмів",
  other: "фільми",
};

const minuteForms: PluralForms = {
  one: "хвилина",
  few: "хвилини",
  many: "хвилин",
  other: "хвилини",
};

const foundForms: PluralForms = {
  one: "запис",
  few: "записи",
  many: "записів",
  other: "записи",
};

const seasonCountForms: PluralForms = {
  one: "сезон",
  few: "сезони",
  many: "сезонів",
  other: "сезону",
};

const seasonForms: PluralForms = {
  one: "серія",
  few: "серії",
  many: "серій",
  other: "серії",
};

export function categoryLabel(category: Category): string {
  switch (category) {
    case "comedy":
      return "Комедія";
    case "fantasy":
      return "Фантастика";
    case "detective":
      return "Детектив";
    case "horror":
      return "Хорор";
    case "action":
      return "Екшн";
    case "thriller":
      return "Трилер";
    default: {
      const unexpected: never = category;
      return unexpected;
    }
  }
}

export function formatCategory(category: string): string {
  if (isCategory(category)) {
    return categoryLabel(category);
  }
  return category;
}

export function formatFilterCategory(category: string): string {
  return category === "all" ? "Усі" : formatCategory(category);
}

export function formatDate(isoDate: string): string {
  return dateFormat.format(new Date(isoDate));
}

export function formatNumber(value: number): string {
  return numberFormat.format(value);
}

export function pluralize(count: number, forms: PluralForms): string {
  const rule = pluralRules.select(count);
  switch (rule) {
    case "one":
    case "few":
    case "many":
      return forms[rule];
    default:
      return forms.other;
  }
}

export function formatDuration(minutes: number): string {
  return `${numberFormat.format(minutes)} ${pluralize(minutes, minuteForms)}`;
}

export function formatSeasonCount(count: number): string {
  return `${numberFormat.format(count)} ${pluralize(count, seasonCountForms)}`;
}

export function formatSeasons(count: number): string {
  return `${numberFormat.format(count)} ${pluralize(count, seasonForms)}`;
}

export function formatWatched(watched: boolean): string {
  return watched ? "Переглянуто" : "Не переглянуто";
}

export function formatFavoriteCount(count: number): string {
  return `У вибраному ${numberFormat.format(count)} ${pluralize(count, filmForms)}`;
}

export function formatFoundCount(count: number): string {
  return `Знайдено ${numberFormat.format(count)} ${pluralize(count, foundForms)}`;
}

export function formatItemRuntime(item: ItemType): string {
  switch (item.type) {
    case "film":
      return formatDuration(item.duration);
    case "series":
      return formatSeasonCount(item.seasons.length);
    default: {
      const unexpected: never = item;
      return unexpected;
    }
  }
}

export function buildDetailsUrl(id: string, baseHref: string): string {
  const url = new URL("details.html", baseHref);
  url.searchParams.set("id", id);
  return `details.html?${url.searchParams.toString()}`;
}