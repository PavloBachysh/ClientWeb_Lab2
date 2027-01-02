import { renderCatalog } from "./catalog.js";
import { formatFilterCategory, formatFoundCount } from "./format.js";
const SKELETON_COUNT = 6;
export function renderCatalogState(view, state, filter, total = 0) {
    switch (state.status) {
        case "loading":
            showLoading(view);
            break;
        case "success":
            showSuccess(view, state.data, filter, total);
            break;
        case "empty":
            showEmpty(view, filter);
            break;
        case "error":
            showError(view, state.message, state.canRetry);
            break;
        default: {
            const unreachable = state;
            throw new Error(`Невідомий стан каталогу ${String(unreachable)}`);
        }
    }
}
function showLoading(view) {
    view.empty.hidden = true;
    view.error.hidden = true;
    view.list.hidden = false;
    view.list.setAttribute("aria-busy", "true");
    view.status.textContent = "Завантаження…";
    if (view.list.querySelector(".card:not(.card--skeleton)") === null) {
        view.list.replaceChildren(...Array.from({ length: SKELETON_COUNT }, () => createSkeleton()));
    }
}
function showSuccess(view, items, filter, total) {
    view.empty.hidden = true;
    view.error.hidden = true;
    view.list.hidden = false;
    view.list.removeAttribute("aria-busy");
    renderCatalog(view.list, items, view.template, document.baseURI, {
        query: filter.query,
        category: filter.category,
        categoryLabel: formatFilterCategory(filter.category),
        catalogEmpty: false,
        formId: view.formId,
    });
    view.status.textContent = formatFoundCount(total);
}
function showEmpty(view, filter) {
    const catalogEmpty = filter.query.trim() === "" && filter.category === "all";
    view.list.replaceChildren();
    view.list.hidden = true;
    view.list.removeAttribute("aria-busy");
    view.error.hidden = true;
    view.emptyMessage.textContent = emptyMessage(filter, catalogEmpty);
    view.emptyReset.hidden = catalogEmpty;
    view.empty.hidden = false;
    view.status.textContent = view.emptyMessage.textContent;
}
function showError(view, message, canRetry) {
    view.list.replaceChildren();
    view.list.hidden = true;
    view.list.removeAttribute("aria-busy");
    view.empty.hidden = true;
    view.errorMessage.textContent = message;
    view.retry.hidden = !canRetry;
    view.error.hidden = false;
    view.status.textContent = "";
}
function emptyMessage(filter, catalogEmpty) {
    if (catalogEmpty) {
        return "У каталозі ще немає фільмів.";
    }
    const query = filter.query.trim();
    const label = formatFilterCategory(filter.category);
    if (query === "") {
        return `У категорії «${label}» немає позицій.`;
    }
    if (filter.category === "all") {
        return `За запитом «${query}» нічого не знайдено.`;
    }
    return `За запитом «${query}» у категорії «${label}» нічого не знайдено.`;
}
function createSkeleton() {
    const item = document.createElement("li");
    item.className = "catalog__item";
    const card = document.createElement("article");
    card.className = "card card--skeleton";
    card.setAttribute("aria-hidden", "true");
    const title = document.createElement("p");
    title.className = "card__title";
    const titleBar = document.createElement("span");
    titleBar.className = "skeleton skeleton--title";
    title.append(titleBar);
    const media = document.createElement("p");
    media.className = "card__media skeleton";
    const description = document.createElement("p");
    description.className = "card__description";
    const textBar = document.createElement("span");
    textBar.className = "skeleton skeleton--text";
    description.append(textBar);
    const footer = document.createElement("div");
    footer.className = "card__footer";
    const priceBar = document.createElement("span");
    priceBar.className = "skeleton skeleton--price";
    footer.append(priceBar);
    card.append(title, media, description, footer);
    item.append(card);
    return item;
}
//# sourceMappingURL=catalog-view.js.map