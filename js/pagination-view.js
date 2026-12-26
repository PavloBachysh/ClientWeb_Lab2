import { parsePage } from "./catalog-query.js";
export function renderPagination(nav, page, pages, hrefFor) {
    if (pages <= 1) {
        nav.hidden = true;
        nav.replaceChildren();
        return;
    }
    nav.hidden = false;
    const list = document.createElement("ul");
    list.className = "pagination__list";
    if (page > 1) {
        list.append(pageLink("Попередня", hrefFor(page - 1)));
    }
    for (let number = 1; number <= pages; number += 1) {
        list.append(number === page
            ? currentPage(number)
            : pageLink(String(number), hrefFor(number)));
    }
    if (page < pages) {
        list.append(pageLink("Наступна", hrefFor(page + 1)));
    }
    nav.replaceChildren(list);
}
export function readLinkTarget(link) {
    let url;
    try {
        url = new URL(link.href, window.location.href);
    }
    catch {
        return null;
    }
    return parsePage(url.searchParams.get("page"));
}
function pageLink(label, href) {
    const item = document.createElement("li");
    const anchor = document.createElement("a");
    anchor.href = href;
    anchor.textContent = label;
    item.append(anchor);
    return item;
}
function currentPage(page) {
    const item = document.createElement("li");
    const mark = document.createElement("span");
    mark.textContent = String(page);
    mark.setAttribute("aria-current", "page");
    item.append(mark);
    return item;
}
//# sourceMappingURL=pagination-view.js.map