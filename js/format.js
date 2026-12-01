const dateFormat = new Intl.DateTimeFormat("uk-UA", {
  dateStyle: "long",
  timeZone: "UTC"
});

const numberFormat = new Intl.NumberFormat("uk-UA");

const pluralRules = new Intl.PluralRules("uk-UA");

const categoryLabels = {
  comedy: "Комедія",
  fantasy: "Фантастика",
  detective: "Детектив",
  horror: "Хорор",
  action: "Екшн",
  thriller: "Трилер"
};

const filmForms = {
  one: "фільм",
  few: "фільми",
  many: "фільмів",
  other: "фільми"
};

const minuteForms = {
  one: "хвилина",
  few: "хвилини",
  many: "хвилин",
  other: "хвилини"
};

const foundForms = {
  one: "запис",
  few: "записи",
  many: "записів",
  other: "записи"
};

const seasonForms = {
  one: "серія",
  few: "серії",
  many: "серій",
  other: "серії"
};

export function formatDate(isoDate) {
  return dateFormat.format(new Date(isoDate));
}

export function formatNumber(value) {
  return numberFormat.format(value);
}

export function formatDuration(minutes) {
  return `${numberFormat.format(minutes)} ${pluralize(minutes, minuteForms)}`;
}

export function formatSeasons(count) {
  return `${numberFormat.format(count)} ${pluralize(count, seasonForms)}`;
}

export function formatCategory(category) {
  return categoryLabels[category] ?? category;
}

export function formatWatched(watched) {
  return watched ? "Переглянуто" : "Не переглянуто";
}

export function pluralize(count, forms) {
  return forms[pluralRules.select(count)];
}

export function formatFavoriteCount(count) {
  return `У вибраному ${numberFormat.format(count)} ${pluralize(count, filmForms)}`;
}

export function formatFoundCount(count) {
  return `Знайдено ${numberFormat.format(count)} ${pluralize(count, foundForms)}`;
}

export function formatFilterCategory(category) {
  return category === "all" ? "Усі" : formatCategory(category);
}

export function buildDetailsUrl(id, baseHref) {
  const url = new URL("details.html", baseHref);
  url.searchParams.set("id", id);
  return `details.html?${url.searchParams.toString()}`;
}