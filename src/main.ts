import { handleCatalogClick } from "./actions.js";
import { loadCatalog } from "./catalog-loader.js";
import { buildAddress, readCatalogQuery } from "./catalog-query.js";
import type { CatalogView } from "./catalog-view.js";
import { readDataSource } from "./config.js";
import { createService } from "./create-service.js";
import { debounce } from "./debounce.js";
import { requireElement } from "./dom.js";
import { fillFilterForm, readQueryFromForm } from "./filter-form.js";
import { createLatestRequest } from "./latest-request.js";
import { readMockOptions } from "./mock-service.js";
import { readNotice, showNotice, stripNotice } from "./notice.js";
import { readLinkTarget, renderPagination } from "./pagination-view.js";
import { DEFAULT_QUERY, type CatalogQuery } from "./types/catalog-query.js";


const SEARCH_DELAY_MS = 250;

type HistoryMode = "push" | "replace" | "none";

const list = requireElement(".catalog__list", HTMLUListElement);
const form = requireElement("#catalog-filters", HTMLFormElement);
const counter = requireElement(".favorites", HTMLElement);
const resetSort = requireElement("[data-action='reset-sort']", HTMLElement, form);
const pagination = requireElement("#pagination", HTMLElement);
const heading = requireElement("#menu-title", HTMLHeadingElement);
const notice = requireElement("#notice", HTMLElement);

const service = createService(
  readDataSource(new URL(window.location.href)),
  readMockOptions(window.location.search),
);
const nextSignal = createLatestRequest();
const view: CatalogView = {
  list,
  template: requireElement("#card-template", HTMLTemplateElement),
  status: requireElement(".catalog__count", HTMLElement),
  statsList: requireElement(".catalog__stats", HTMLDListElement),
  counter,
  empty: requireElement("#catalog-empty", HTMLElement),
  emptyMessage: requireElement("#catalog-empty-message", HTMLElement),
  emptyReset: requireElement("#catalog-empty-reset", HTMLButtonElement),
  error: requireElement("#catalog-error", HTMLElement),
  errorMessage: requireElement("#catalog-error-message", HTMLElement),
  retry: requireElement("#catalog-retry", HTMLButtonElement),
  formId: form.id,
};

const pendingNotice = readNotice(new URLSearchParams(window.location.search));
if (pendingNotice !== null) {
  showNotice(notice, pendingNotice);
}
stripNotice();

let query: CatalogQuery = readCatalogQuery(
  new URLSearchParams(window.location.search),
);
fillFilterForm(form, query);

function addressFor(next: CatalogQuery): string {
  const search = buildAddress(window.location.search, next);
  return `${window.location.pathname}${search}${window.location.hash}`;
}

function writeAddress(next: CatalogQuery, mode: HistoryMode): void {
  if (mode === "none") {
    return;
  }
  const address = addressFor(next);
  const current = `${window.location.pathname}${window.location.search}${window.location.hash}`;
  if (address === current) {
    return;
  }
  if (mode === "push") {
    history.pushState(null, "", address);
  } else {
    history.replaceState(null, "", address);
  }
}

async function show(next: CatalogQuery, mode: HistoryMode): Promise<boolean> {
  query = next;
  resetSort.hidden = next.sort === DEFAULT_QUERY.sort;
  writeAddress(next, mode);
  const result = await loadCatalog(service, view, next, nextSignal());
  if (result.status === "aborted") {
    return false;
  }
  if (result.status === "failed") {
    pagination.hidden = true;
    return false;
  }
  if (result.page.page !== query.page) {
    query = { ...query, page: result.page.page };
    writeAddress(query, "replace");
  }
  renderPagination(
    pagination,
    result.page.page,
    result.page.pages,
    (page) => addressFor({ ...query, page }),
  );
  return true;
}

const searchLater = debounce(() => {
  void show(readQueryFromForm(form), "replace");
}, SEARCH_DELAY_MS);

form.addEventListener("input", (event) => {
  if (event.target instanceof HTMLInputElement && event.target.name === "query") {
    searchLater();
  }
});

form.addEventListener("change", (event) => {
  if (
    (event.target instanceof HTMLInputElement ||
      event.target instanceof HTMLSelectElement) &&
    event.target.name === "query"
  ) {
    return;
  }
  void show(readQueryFromForm(form), "push");
});

form.addEventListener("submit", (event) => {
  event.preventDefault();
  void show(readQueryFromForm(form), "push");
});

form.addEventListener("reset", () => {
  void show({ ...DEFAULT_QUERY }, "push");
});

resetSort.addEventListener("click", () => {
  const sortControl = form.elements.namedItem("sort");
  if (sortControl instanceof HTMLSelectElement) {
    sortControl.value = DEFAULT_QUERY.sort;
  }
  void show(readQueryFromForm(form), "push");
});

view.retry.addEventListener("click", () => {
  void show(query, "none");
});

pagination.addEventListener("click", (event) => {
  if (
    event.button !== 0 ||
    event.ctrlKey ||
    event.metaKey ||
    event.shiftKey ||
    event.altKey
  ) {
    return;
  }
  if (!(event.target instanceof Element)) {
    return;
  }
  const link = event.target.closest("a");
  if (!(link instanceof HTMLAnchorElement) || !pagination.contains(link)) {
    return;
  }
  const page = readLinkTarget(link);
  if (page === null) {
    return;
  }
  event.preventDefault();
  void show({ ...query, page }, "push").then((shown) => {
    if (shown) {
      heading.focus();
    }
  });
});

window.addEventListener("popstate", () => {
  query = readCatalogQuery(new URLSearchParams(window.location.search));
  fillFilterForm(form, query);
  void show(query, "none");
});

list.addEventListener("click", (event) => {
  handleCatalogClick(event, list, counter);
});

void show(query, "replace");