import { createCard } from "./card.js";

export function createEmptyState() {
  const item = document.createElement("li");
  item.className = "catalog__empty";
  const message = document.createElement("p");
  message.textContent = "У каталозі ще немає фільмів.";
  item.append(message);
  return item;
}

export function renderCatalog(list, items, template, pageHref) {
  if (items.length === 0) {
    list.replaceChildren(createEmptyState());
    return 0;
  }

  const cards = items.map((item) => createCard(item, template, pageHref));

  list.replaceChildren(...cards);
  return cards.length;
}