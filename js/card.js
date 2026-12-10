import { buildDetailsUrl, formatCategory, formatDuration, formatWatched } from "./format.js";
export function createCard(item, template, pageHref) {
    const fragment = template.content.cloneNode(true);
    const listItem = fragment.firstElementChild;
    const card = listItem.querySelector(".card");
    card.dataset.id = item.id;
    card.dataset.watched = String(item.watched);
    card.classList.add(item.watched ? "card--watched" : "card--unwatched");
    const detailsUrl = buildDetailsUrl(item.id, pageHref);
    const link = card.querySelector(".card__title-link");
    link.href = detailsUrl;
    link.textContent = item.title;
    const image = card.querySelector(".card__media img");
    image.src = `images/${item.image}` ?? item.posterSrc;
    image.alt = item.posterAlt;
    card.querySelector(".card__genre").textContent = formatCategory(item.category);
    const yearData = card.querySelector(".card__year data");
    yearData.value = String(item.year);
    yearData.textContent = `${item.year} рік`;
    card.querySelector(".card__description").textContent = item.shortDescription;
    const fullDescription = card.querySelector(".card__full-description");
    fullDescription.id = `description-${item.id}`;
    fullDescription.textContent = item.fullDescription;
    const toggle = card.querySelector("[data-action='toggle-description']");
    toggle.setAttribute("aria-controls", fullDescription.id);
    const durationData = card.querySelector(".card__duration data");
    durationData.value = String(item.duration) ?? String(item.durationMinutes);
    durationData.textContent = formatDuration(item.duration) ?? formatDuration(item.durationMinutes);
    const status = card.querySelector(".status");
    status.classList.add(item.watched ? "status--watched" : "status--unwatched");
    status.textContent = formatWatched(item.watched);
    const detailsLink = card.querySelector(".card__details-link");
    detailsLink.href = detailsUrl;
    return listItem;
}
//# sourceMappingURL=card.js.map