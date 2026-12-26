import { parsePage } from "./catalog-query.js";

export function renderPagination(
  nav: HTMLElement,
  page: number,
  pages: number,
  hrefFor: (page: number) => string,
): void {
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
    list.append(
      number === page
        ? currentPage(number)
        : pageLink(String(number), hrefFor(number)),
    );
  }
  if (page < pages) {
    list.append(pageLink("Наступна", hrefFor(page + 1)));
  }
  nav.replaceChildren(list);
}

export function readLinkTarget(link: HTMLAnchorElement): number | null {
  let url: URL;
  try {
    url = new URL(link.href, window.location.href);
  } catch {
    return null;
  }
  return parsePage(url.searchParams.get("page"));
}

function pageLink(label: string, href: string): HTMLLIElement {
  const item = document.createElement("li");
  const anchor = document.createElement("a");
  anchor.href = href;
  anchor.textContent = label;
  item.append(anchor);
  return item;
}

function currentPage(page: number): HTMLLIElement {
  const item = document.createElement("li");
  const mark = document.createElement("span");
  mark.textContent = String(page);
  mark.setAttribute("aria-current", "page");
  item.append(mark);
  return item;
}