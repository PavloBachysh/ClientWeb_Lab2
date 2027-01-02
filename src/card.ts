import { requireElement } from "./dom.js";
import {
  buildImagePath,
  buildSrcset,
  CARD_SIZES,
  IMAGE_WIDTHS,
} from "./images.js";
import {
  buildDetailsUrl,
  formatCategory,
  formatDuration,
  formatItemRuntime,
  formatWatched,
} from "./format.js";
import type { ItemType } from "./types/item.js";
import { setTransitionName } from "./motion.js";

export function createCard(
  item: ItemType,
  template: HTMLTemplateElement,
  pageHref: string,
  eager = false,
  index = 0,
): HTMLElement {
  const fragment = document.importNode(template.content, true);
  const card = requireElement(".card", HTMLElement, fragment);

  card.dataset.id = item.id;
  card.style.setProperty("--index", String(Math.min(index, 8)));
  card.dataset.watched = String(item.watched);
  card.classList.add(item.watched ? "card--watched" : "card--unwatched");

  const detailsUrl = buildDetailsUrl(item.id, pageHref);

  const link = requireElement(".card__title-link", HTMLAnchorElement, card);
  link.href = detailsUrl;
  link.textContent = item.title;

  const image = requireElement(".card__media img", HTMLImageElement, card);
  image.loading = eager ? "eager" : "lazy";
  if (eager) {
    image.fetchPriority = "high";
  }
  image.srcset = buildSrcset(item.id, IMAGE_WIDTHS);
  image.sizes = CARD_SIZES;
  image.src = buildImagePath(item.id, 640);
  image.width = 640;
  image.height = 960;
  image.alt = item.imageAlt;
  setTransitionName(image, item.id);
  image.addEventListener(
    "error",
    () => {
      image.removeAttribute("srcset");
      image.removeAttribute("sizes");
      image.src = `images/${item.image}`;
    },
    { once: true },
  );

  requireElement(".card__genre", HTMLParagraphElement, card).textContent =
    formatCategory(item.category);

  const yearData = requireElement(".card__year data", HTMLDataElement, card);
  yearData.value = String(item.year);
  yearData.textContent = `${String(item.year)} рік`;

  requireElement(".card__description", HTMLParagraphElement, card).textContent =
    item.plot;

  const fullDescription = requireElement(
    ".card__full-description",
    HTMLElement,
    card,
  );
  fullDescription.id = `description-${item.id}`;
  fullDescription.textContent = item.fullDescription ?? item.plot;

  const toggle = requireElement(
    "[data-action='toggle-description']",
    HTMLButtonElement,
    card,
  );
  toggle.setAttribute("aria-controls", fullDescription.id);

  const durationData = requireElement(
    ".card__duration data",
    HTMLDataElement,
    card,
  );
  if (item.type === "film") {
    durationData.value = String(item.duration);
  } else {
    durationData.value = String(item.seasons.length);
  }
    durationData.textContent = formatItemRuntime(item);

  const status = requireElement(".status", HTMLElement, card);
  status.classList.add(item.watched ? "status--watched" : "status--unwatched");
  status.textContent = formatWatched(item.watched);

  const detailsLink = requireElement(
    ".card__details-link",
    HTMLAnchorElement,
    card,
  );
  detailsLink.href = detailsUrl;
  const kind = item.type === "film" ? "фільм" : "серіал";
  detailsLink.textContent = `Детальніше про ${kind}`;
  detailsLink.setAttribute("aria-label", `Детальніше про ${kind} «${item.title}»`);

  return card;
}

// import {
//   buildDetailsUrl,
//   formatCategory,
//   formatDuration,
//   formatWatched
// } from "./format.js";

// export function createCard(item, template, pageHref) {
//   const fragment = template.content.cloneNode(true);
//   const listItem = fragment.firstElementChild;
//   const card = listItem.querySelector(".card");

//   card.dataset.id = item.id;
//   card.dataset.watched = String(item.watched);
//   card.classList.add(item.watched ? "card--watched" : "card--unwatched");

//   const detailsUrl = buildDetailsUrl(item.id, pageHref);

//   const link = card.querySelector(".card__title-link");
//   link.href = detailsUrl;
//   link.textContent = item.title;

//   const image = card.querySelector(".card__media img");
//   image.src = `images/${item.image}` ?? item.posterSrc;
//   image.alt = item.posterAlt;

//   card.querySelector(".card__genre").textContent = formatCategory(item.category);

//   const yearData = card.querySelector(".card__year data");
//   yearData.value = String(item.year);
//   yearData.textContent = `${item.year} рік`;

//   card.querySelector(".card__description").textContent = item.shortDescription;

//   const fullDescription = card.querySelector(".card__full-description");
//   fullDescription.id = `description-${item.id}`;
//   fullDescription.textContent = item.fullDescription;

//   const toggle = card.querySelector("[data-action='toggle-description']");
//   toggle.setAttribute("aria-controls", fullDescription.id);

//   const durationData = card.querySelector(".card__duration data");
//   durationData.value = String(item.duration) ?? String(item.durationMinutes);
//   durationData.textContent = formatDuration(item.duration) ?? formatDuration(item.durationMinutes);

//   const status = card.querySelector(".status");
//   status.classList.add(item.watched ? "status--watched" : "status--unwatched");
//   status.textContent = formatWatched(item.watched);

//   const detailsLink = card.querySelector(".card__details-link");
//   detailsLink.href = detailsUrl;

//   return listItem;
// }