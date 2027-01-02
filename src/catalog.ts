import { createCard } from "./card.js";
import { requireElement } from "./dom.js";
import { createHighlightedText } from "./highlight.js";
import type { Category, ItemType } from "./types/item.js";

export interface CatalogViewOptions {
  query?: string;
  category?: Category | "all";
  categoryLabel?: string;
  catalogEmpty?: boolean;
  formId?: string;
}

export function createEmptyState(): HTMLLIElement {
  const item = document.createElement("li");
  item.className = "catalog__empty";

  const message = document.createElement("p");
  message.textContent = "У каталозі ще немає фільмів.";

  item.append(message);
  return item;
}

export function renderCatalog(
  list: HTMLUListElement,
  items: readonly ItemType[],
  template: HTMLTemplateElement,
  pageHref: string,
  view: CatalogViewOptions = {},
): number {
  const query = view.query ?? "";
  if (items.length === 0) {
    const empty =
      view.catalogEmpty === false
        ? createFilteredEmptyState(view)
        : createEmptyState();
    list.replaceChildren(empty);
    return 0;
  }

  const cards = items.map((item, index) => {
    const entry = document.createElement("li");
    entry.className = "catalog__item";
    entry.style.viewTransitionName = `card-${CSS.escape(item.id)}`;

    const card = createCard(item, template, pageHref, index < 2, index);
    const titleLink = requireElement(".card__title-link", HTMLAnchorElement, card);
    titleLink.replaceChildren(...createHighlightedText(item.title, query));

    entry.append(card);
    return entry;
  });

  list.replaceChildren(...cards);
  return cards.length;
}

function emptyFilterMessage(view: CatalogViewOptions): string {
  const query = (view.query ?? "").trim();
  const category = view.category ?? "all";
  const label = view.categoryLabel ?? "";
  if (query === "") {
    return `У категорії «${label}» немає позицій.`;
  }
  if (category === "all") {
    return `За запитом «${query}» нічого не знайдено.`;
  }
  return `За запитом «${query}» у категорії «${label}» нічого не знайдено.`;
}

function createFilteredEmptyState(view: CatalogViewOptions): HTMLLIElement {
  const item = document.createElement("li");
  item.className = "catalog__empty";

  const message = document.createElement("p");
  message.textContent = emptyFilterMessage(view);

  const reset = document.createElement("button");
  reset.className = "button button--secondary";
  reset.type = "reset";
  if (view.formId !== undefined && view.formId !== "") {
    reset.setAttribute("form", view.formId);
  }
  reset.textContent = "Скинути фільтри";

  item.append(message, reset);
  return item;
}