import { isCategory } from "./guards.js";
const dateFormat = new Intl.DateTimeFormat("uk-UA", {
    dateStyle: "long",
    timeZone: "UTC",
});
const numberFormat = new Intl.NumberFormat("uk-UA");
const pluralRules = new Intl.PluralRules("uk-UA");
const filmForms = {
    one: "фільм",
    few: "фільми",
    many: "фільмів",
    other: "фільми",
};
const minuteForms = {
    one: "хвилина",
    few: "хвилини",
    many: "хвилин",
    other: "хвилини",
};
const foundForms = {
    one: "запис",
    few: "записи",
    many: "записів",
    other: "записи",
};
const seasonCountForms = {
    one: "сезон",
    few: "сезони",
    many: "сезонів",
    other: "сезону",
};
const seasonForms = {
    one: "серія",
    few: "серії",
    many: "серій",
    other: "серії",
};
export function categoryLabel(category) {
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
            const unexpected = category;
            return unexpected;
        }
    }
}
export function formatCategory(category) {
    if (isCategory(category)) {
        return categoryLabel(category);
    }
    return category;
}
export function formatFilterCategory(category) {
    return category === "all" ? "Усі" : formatCategory(category);
}
export function formatDate(isoDate) {
    return dateFormat.format(new Date(isoDate));
}
export function formatNumber(value) {
    return numberFormat.format(value);
}
export function pluralize(count, forms) {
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
export function formatDuration(minutes) {
    return `${numberFormat.format(minutes)} ${pluralize(minutes, minuteForms)}`;
}
export function formatSeasonCount(count) {
    return `${numberFormat.format(count)} ${pluralize(count, seasonCountForms)}`;
}
export function formatSeasons(count) {
    return `${numberFormat.format(count)} ${pluralize(count, seasonForms)}`;
}
export function formatWatched(watched) {
    return watched ? "Переглянуто" : "Не переглянуто";
}
export function formatFavoriteCount(count) {
    return `У вибраному ${numberFormat.format(count)} ${pluralize(count, filmForms)}`;
}
export function formatFoundCount(count) {
    return `Знайдено ${numberFormat.format(count)} ${pluralize(count, foundForms)}`;
}
export function formatItemRuntime(item) {
    switch (item.type) {
        case "film":
            return formatDuration(item.duration);
        case "series":
            return formatSeasonCount(item.seasons.length);
        default: {
            const unexpected = item;
            return unexpected;
        }
    }
}
export function buildDetailsUrl(id, baseHref) {
    const url = new URL("details.html", baseHref);
    url.searchParams.set("id", id);
    return `details.html?${url.searchParams.toString()}`;
}
//# sourceMappingURL=format.js.map