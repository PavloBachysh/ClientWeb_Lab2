import { formatCategory, formatDate, formatDuration, formatItemRuntime, formatSeasons, formatWatched, } from "./format.js";
export function readItemId(search) {
    const value = new URLSearchParams(search).get("id");
    if (value === null) {
        return null;
    }
    const id = value.trim();
    return id === "" ? null : id;
}
export function renderDetails(article, crumb, review, result) {
    let item;
    switch (result.status) {
        case "found":
            item = result.item;
            break;
        case "missing-id":
        case "not-found":
            item = null;
            break;
        default: {
            const unreachable = result;
            throw new Error(`Невідомий результат ${String(unreachable)}`);
        }
    }
    const found = item !== null;
    if (review !== null) {
        review.hidden = !found;
    }
    document.title =
        item !== null ? `${item.title} — Фільми` : "Фільм не знайдено — Фільми";
    const breadcrumbs = crumb?.closest(".breadcrumbs") ?? null;
    const categoryLink = breadcrumbs?.querySelector(".breadcrumbs__item:first-child a") ?? null;
    if (breadcrumbs instanceof HTMLElement) {
        breadcrumbs.hidden = !found;
    }
    if (item !== null && categoryLink instanceof HTMLAnchorElement) {
        categoryLink.textContent = formatCategory(item.category);
        categoryLink.href = `index.html?category=${encodeURIComponent(item.category)}`;
    }
    if (crumb !== null) {
        crumb.textContent = item !== null ? item.title : "Фільм не знайдено";
    }
    article.replaceChildren(...(item !== null ? createItemSections(item) : createNotFoundSections()));
}
function createNotFoundSections() {
    const heading = document.createElement("h1");
    heading.id = "item-title";
    heading.textContent = "Фільм не знайдено";
    const message = document.createElement("p");
    message.textContent =
        "Позицію не знайдено. Перевірте адресу або поверніться до каталогу.";
    const backParagraph = document.createElement("p");
    const backLink = document.createElement("a");
    backLink.className = "button button--secondary";
    backLink.href = "index.html";
    backLink.textContent = "До каталогу фільмів";
    backParagraph.append(backLink);
    return [heading, message, backParagraph];
}
function createItemSections(item) {
    const title = document.createElement("h1");
    title.id = "item-title";
    title.textContent = item.title;
    const layout = document.createElement("div");
    layout.className = "item-layout";
    layout.append(createPoster(item), createPlot(item), createSpecs(item));
    const sections = [title, createToc(item), layout];
    if (item.type === "series" && item.seasons.length > 0) {
        sections.push(createSeasonsTable(item.seasons));
    }
    return sections;
}
function createToc(item) {
    const nav = document.createElement("nav");
    nav.className = "toc";
    nav.setAttribute("aria-label", "На цій сторінці");
    const heading = document.createElement("h2");
    heading.textContent = "На цій сторінці";
    const list = document.createElement("ul");
    list.className = "toc__list";
    const links = [
        ["#item-photo", "Фото"],
        ["#item-short-plot", "Короткий сюжет"],
        ["#item-description", "Опис"],
    ];
    if (item.type === "series" && item.seasons.length > 0) {
        links.push(["#item-seasons", "Сезони та випуски"]);
    }
    links.push(["#item-review", "Відгук"]);
    for (const [href, label] of links) {
        const li = document.createElement("li");
        const link = document.createElement("a");
        link.href = href;
        link.textContent = label;
        li.append(link);
        list.append(li);
    }
    nav.append(heading, list);
    return nav;
}
function createPoster(item) {
    const section = document.createElement("section");
    section.className = "item-photo";
    section.id = "item-photo";
    section.setAttribute("aria-labelledby", "item-photo-title");
    const heading = document.createElement("h2");
    heading.id = "item-photo-title";
    heading.textContent = "Фото";
    const figure = document.createElement("figure");
    const picture = document.createElement("picture");
    const posterPath = item.image !== "" ? `images/${item.image}` : "";
    const altText = item.imageAlt !== "" ? item.imageAlt : item.title;
    const image = document.createElement("img");
    image.src = posterPath;
    image.width = 300;
    image.height = 450;
    image.alt = altText;
    picture.append(image);
    const caption = document.createElement("figcaption");
    caption.textContent = item.title;
    figure.append(picture, caption);
    section.append(heading, figure);
    return section;
}
function createPlot(item) {
    const section = document.createElement("section");
    section.id = "item-short-plot";
    section.setAttribute("aria-labelledby", "item-short-plot-title");
    const heading = document.createElement("h2");
    heading.id = "item-short-plot-title";
    heading.textContent = "Короткий сюжет";
    const paragraph = document.createElement("p");
    paragraph.textContent =
        item.fullDescription !== null && item.fullDescription !== ""
            ? item.fullDescription
            : item.plot;
    section.append(heading, paragraph);
    return section;
}
function createSpecs(item) {
    const section = document.createElement("section");
    section.id = "item-description";
    section.setAttribute("aria-labelledby", "item-description-title");
    const heading = document.createElement("h2");
    heading.id = "item-description-title";
    heading.textContent = "Опис";
    const list = document.createElement("dl");
    list.className = "specs";
    list.append(createPair("Жанр", textValue(formatCategory(item.category))), createPair("Рік випуску", dataValue(String(item.year), `${item.year} рік`)));
    if (item.type === "film") {
        list.append(createPair("Тривалість", dataValue(String(item.duration), formatDuration(item.duration))));
    }
    else {
        list.append(createPair("Кількість сезонів", dataValue(String(item.seasons.length), formatItemRuntime(item))));
    }
    if (item.addedAt !== "") {
        const added = document.createElement("time");
        added.dateTime = item.addedAt;
        added.textContent = formatDate(item.addedAt);
        list.append(createPair("Дата додавання", added));
    }
    const status = document.createElement("span");
    status.className = item.watched
        ? "status status--watched"
        : "status status--unwatched";
    status.textContent = formatWatched(item.watched);
    list.append(createPair("Стан", status));
    section.append(heading, list);
    return section;
}
function createSeasonsTable(seasons) {
    const section = document.createElement("section");
    section.id = "item-seasons";
    section.setAttribute("aria-labelledby", "item-seasons-title");
    const heading = document.createElement("h2");
    heading.id = "item-seasons-title";
    heading.textContent = "Сезони та випуски";
    const table = document.createElement("table");
    table.className = "data-table";
    const caption = document.createElement("caption");
    caption.textContent = "Сезони та випуски";
    const head = document.createElement("thead");
    const headRow = document.createElement("tr");
    const headers = [
        ["Сезон/Випуск", false],
        ["Рік", true],
        ["Кількість епізодів", true],
    ];
    headers.forEach(([label, isNumeric], index) => {
        const cell = document.createElement("th");
        cell.scope = "col";
        cell.textContent = label;
        if (index > 0 || isNumeric) {
            if (index > 0) {
                cell.className = "data-table__number";
            }
        }
        headRow.append(cell);
    });
    head.append(headRow);
    const body = document.createElement("tbody");
    for (const season of seasons) {
        body.append(createSeasonRow(season));
    }
    table.append(caption, head, body);
    section.append(heading, table);
    return section;
}
function createSeasonRow(season) {
    const row = document.createElement("tr");
    const name = document.createElement("th");
    name.scope = "row";
    name.textContent = season.title;
    const yearCell = document.createElement("td");
    yearCell.className = "data-table__number";
    yearCell.append(dataValue(String(season.year), String(season.year)));
    const lengthCell = document.createElement("td");
    lengthCell.className = "data-table__number";
    lengthCell.append(dataValue(String(season.episodesCount), formatSeasons(season.episodesCount)));
    row.append(name, yearCell, lengthCell);
    return row;
}
function createPair(term, value) {
    const pair = document.createElement("div");
    pair.className = "specs__pair";
    const name = document.createElement("dt");
    name.className = "specs__term";
    name.textContent = term;
    const description = document.createElement("dd");
    description.className = "specs__value";
    description.append(value);
    pair.append(name, description);
    return pair;
}
function textValue(text) {
    const span = document.createElement("span");
    span.textContent = text;
    return span;
}
function dataValue(value, text) {
    const data = document.createElement("data");
    data.value = value;
    data.textContent = text;
    return data;
}
//# sourceMappingURL=details.js.map