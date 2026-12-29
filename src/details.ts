import {
  formatCategory,
  formatDate,
  formatDuration,
  formatItemRuntime,
  formatSeasons,
  formatWatched,
} from "./format.js";
import { createCard } from "./card.js";
import type { DetailsData } from "./details-loader.js";
import type { ItemType, Season } from "./types/item.js";
import type { Review } from "./types/review.js";
import {
  buildVariantPath,
  buildVariantSrcset,
  POSTER_SIZES,
  POSTER_WIDTHS,
  WIDE_MEDIA,
  WIDE_SIZES,
  WIDE_WIDTHS,
} from "./images.js";

export function readItemId(search: string): string | null {
  const value = new URLSearchParams(search).get("id");
  if (value === null) {
    return null;
  }
  const id = value.trim();
  return id === "" ? null : id;
}

export type DetailsState =
  | { status: "found"; data: DetailsData }
  | { status: "not-found" }
  | { status: "error"; message: string; canRetry: boolean };

export function renderDetails(
  article: HTMLElement,
  crumb: HTMLElement | null,
  review: HTMLElement | null,
  state: DetailsState,
  template: HTMLTemplateElement,
  onRetry: () => void,
): void {
  const item = state.status === "found" ? state.data.item : null;
  const found = item !== null;

  if (review !== null) {
    review.hidden = !found;
  }

  document.title =
    item !== null ? `${item.title} — Фільми` : "Фільм не знайдено — Фільми";

  const breadcrumbs = crumb?.closest(".breadcrumbs") ?? null;
  const categoryLink =
    breadcrumbs?.querySelector(".breadcrumbs__item:first-child a") ?? null;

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

  article.replaceChildren(...createSections(state, template, onRetry));
}

function createSections(
  state: DetailsState,
  template: HTMLTemplateElement,
  onRetry: () => void,
): HTMLElement[] {
  switch (state.status) {
    case "found":
      return createItemSections(state.data, template);
    case "not-found":
      return createNotFoundSections();
    case "error":
      return createErrorSections(state.message, state.canRetry, onRetry);
    default: {
      const unreachable: never = state;
      throw new Error(`Невідомий стан ${String(unreachable)}`);
    }
  }
}

function createErrorSections(
  messageText: string,
  canRetry: boolean,
  onRetry: () => void,
): HTMLElement[] {
  const heading = document.createElement("h1");
  heading.id = "item-title";
  heading.textContent = "Не вдалося завантажити сторінку";

  const alert = document.createElement("div");
  alert.setAttribute("role", "alert");
  const message = document.createElement("p");
  message.textContent = messageText;
  alert.append(message);

  const actions = document.createElement("p");
  if (canRetry) {
    const retryButton = document.createElement("button");
    retryButton.className = "button button--secondary";
    retryButton.type = "button";
    retryButton.textContent = "Спробувати ще раз";
    retryButton.addEventListener("click", onRetry);
    actions.append(retryButton, " ");
  }
  const backLink = document.createElement("a");
  backLink.className = "button button--secondary";
  backLink.href = "index.html";
  backLink.textContent = "До каталогу фільмів";
  actions.append(backLink);

  return [heading, alert, actions];
}

function createNotFoundSections(): HTMLElement[] {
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

function createItemSections(
  data: DetailsData,
  template: HTMLTemplateElement,
): HTMLElement[] {
  const { item } = data;
  const title = document.createElement("h1");
  title.id = "item-title";
  title.textContent = item.title;

  const layout = document.createElement("div");
  layout.className = "item-layout";
  layout.append(createPoster(item), createPlot(item), createSpecs(item));

  const sections: HTMLElement[] = [title, createToc(data), layout];

  if (data.seasons.length > 0) {
    sections.push(createSeasonsTable(data.seasons));
  }

  sections.push(createReviewsSection(data.reviews));

  if (data.related.length > 0) {
    sections.push(createRelatedSection(data.related.slice(0, 3), template));
  }

  return sections;
}

function createToc(data: DetailsData): HTMLElement {
  const nav = document.createElement("nav");
  nav.className = "toc";
  nav.setAttribute("aria-label", "На цій сторінці");

  const heading = document.createElement("h2");
  heading.textContent = "На цій сторінці";

  const list = document.createElement("ul");
  list.className = "toc__list";

  const links: Array<readonly [string, string]> = [
    ["#item-photo", "Фото"],
    ["#item-short-plot", "Короткий сюжет"],
    ["#item-description", "Опис"],
  ];

  if (data.seasons.length > 0) {
    links.push(["#item-seasons", "Сезони та випуски"]);
  }

  links.push(["#item-reviews", "Відгуки"]);

  if (data.related.length > 0) {
    links.push(["#item-related", "Схожі позиції"]);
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

function createPoster(item: ItemType): HTMLElement {
  const section = document.createElement("section");
  section.className = "item-photo";
  section.id = "item-photo";
  section.setAttribute("aria-labelledby", "item-photo-title");

  const heading = document.createElement("h2");
  heading.id = "item-photo-title";
  heading.textContent = "Фото";

  const figure = document.createElement("figure");
  const picture = document.createElement("picture");

  const altText = item.imageAlt !== "" ? item.imageAlt : item.title;

  const wideSource = document.createElement("source");
  wideSource.media = WIDE_MEDIA;
  wideSource.type = "image/webp";
  wideSource.srcset = buildVariantSrcset(item.id, "wide", WIDE_WIDTHS);
  wideSource.sizes = WIDE_SIZES;
  wideSource.width = 960;
  wideSource.height = 540;

  const posterSource = document.createElement("source");
  posterSource.type = "image/webp";
  posterSource.srcset = buildVariantSrcset(item.id, "poster", POSTER_WIDTHS);
  posterSource.sizes = POSTER_SIZES;
  posterSource.width = 480;
  posterSource.height = 720;

  const image = document.createElement("img");
  image.src = buildVariantPath(item.id, "poster", 480);
  image.width = 480;
  image.height = 720;
  image.alt = altText;
  image.fetchPriority = "high";
  image.addEventListener(
    "error",
    () => {
      wideSource.remove();
      posterSource.remove();
      image.src = `images/${item.image}`;
    },
    { once: true },
  );

  picture.append(wideSource, posterSource, image);

  const caption = document.createElement("figcaption");
  caption.textContent = item.title;

  figure.append(picture, caption);
  section.append(heading, figure);
  return section;
}

function createPlot(item: ItemType): HTMLElement {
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

function createSpecs(item: ItemType): HTMLElement {
  const section = document.createElement("section");
  section.id = "item-description";
  section.setAttribute("aria-labelledby", "item-description-title");

  const heading = document.createElement("h2");
  heading.id = "item-description-title";
  heading.textContent = "Опис";

  const list = document.createElement("dl");
  list.className = "specs";

  list.append(
    createPair("Жанр", textValue(formatCategory(item.category))),
    createPair("Рік випуску", dataValue(String(item.year), `${item.year} рік`)),
  );

  if (item.type === "film") {
    list.append(
      createPair(
        "Тривалість",
        dataValue(String(item.duration), formatDuration(item.duration)),
      ),
    );
  } else{
    list.append(
      createPair(
        "Кількість сезонів",
        dataValue(String(item.seasons.length), formatItemRuntime(item))
      )
    );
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

function createReviewsSection(reviews: readonly Review[] | null): HTMLElement {
  const section = document.createElement("section");
  section.id = "item-reviews";
  section.setAttribute("aria-labelledby", "item-reviews-title");

  const heading = document.createElement("h2");
  heading.id = "item-reviews-title";
  heading.textContent = "Відгуки";
  section.append(heading);

  if (reviews === null) {
    section.append(createParagraph("Відгуки тимчасово недоступні"));
    return section;
  }
  if (reviews.length === 0) {
    section.append(createParagraph("Відгуків поки немає"));
    return section;
  }

  const list = document.createElement("ul");
  list.className = "reviews";
  for (const review of reviews) {
    const entry = document.createElement("li");
    const author = document.createElement("strong");
    author.textContent = review.author;
    const meta = document.createElement("span");
    meta.textContent = ` · оцінка ${review.rating} з 5 · `;
    const date = document.createElement("time");
    date.dateTime = review.createdAt;
    date.textContent = formatDate(review.createdAt);
    const head = document.createElement("p");
    head.append(author, meta, date);
    entry.append(head, createParagraph(review.comment));
    list.append(entry);
  }
  section.append(list);
  return section;
}

function createRelatedSection(
  related: readonly ItemType[],
  template: HTMLTemplateElement,
): HTMLElement {
  const section = document.createElement("section");
  section.id = "item-related";
  section.setAttribute("aria-labelledby", "item-related-title");

  const heading = document.createElement("h2");
  heading.id = "item-related-title";
  heading.textContent = "Схожі позиції";

  const list = document.createElement("ul");
  list.className = "catalog__list";
  for (const other of related) {
    const entry = document.createElement("li");
    entry.className = "catalog__item";
    const card = createCard(other, template, document.baseURI);
    for (const button of card.querySelectorAll("[data-action]")) {
      button.remove();
    }
    entry.append(card);
    list.append(entry);
  }

  section.append(heading, list);
  return section;
}

function createParagraph(text: string): HTMLParagraphElement {
  const paragraph = document.createElement("p");
  paragraph.textContent = text;
  return paragraph;
}

function createSeasonsTable(seasons: readonly Season[]): HTMLElement {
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
  const headers: ReadonlyArray<readonly [string, boolean]> = [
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
  const wrapper = document.createElement("div");
  wrapper.className = "table-scroll";
  wrapper.tabIndex = 0;
  wrapper.setAttribute("role", "region");
  wrapper.setAttribute("aria-label", "Сезони та випуски");
  wrapper.append(table);

  section.append(heading, wrapper);
  return section;
}

function createSeasonRow(season: Season): HTMLTableRowElement {
  const row = document.createElement("tr");

  const name = document.createElement("th");
  name.scope = "row";
  name.textContent = season.title;

  const yearCell = document.createElement("td");
  yearCell.className = "data-table__number";
  yearCell.append(dataValue(String(season.year), String(season.year)));

  const lengthCell = document.createElement("td");
  lengthCell.className = "data-table__number";
  lengthCell.append(
    dataValue(
      String(season.episodesCount),
      formatSeasons(season.episodesCount),
    ),
  );

  row.append(name, yearCell, lengthCell);
  return row;
}

function createPair(term: string, value: HTMLElement): HTMLDivElement {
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

function textValue(text: string): HTMLSpanElement {
  const span = document.createElement("span");
  span.textContent = text;
  return span;
}

function dataValue(value: string, text: string): HTMLDataElement {
  const data = document.createElement("data");
  data.value = value;
  data.textContent = text;
  return data;
}

