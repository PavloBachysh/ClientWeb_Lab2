import { handleCatalogClick, updateFavoriteCount } from "./actions.js";
import { loadCatalog } from "./catalog-loader.js";
import type { CatalogView } from "./catalog-view.js";
import type { FilterState } from "./collection.js";
import { debounce } from "./debounce.js";
import { requireElement } from "./dom.js";
import {
  DEFAULT_STATE,
  readFilterState,
  readFilterStateFromSearch,
  writeFilterState,
} from "./filters.js";
import { createLatestRequest } from "./latest-request.js";
import { readDataSource } from "./config.js";
import { createService } from "./create-service.js";
import { readMockOptions } from "./mock-service.js";

const SEARCH_DELAY_MS = 250;
let searchRuns = 0;

const list = requireElement(".catalog__list", HTMLUListElement);
const template = requireElement("#card-template", HTMLTemplateElement);
const counter = requireElement(".favorites", HTMLElement);
const form = requireElement("#catalog-filters", HTMLFormElement);
const status = requireElement(".catalog__count", HTMLElement);
const resetSort = requireElement("[data-action='reset-sort']", HTMLElement, form);
const statsList = requireElement(".catalog__stats", HTMLDListElement);

const service = createService(
  readDataSource(new URL(window.location.href)),
  readMockOptions(window.location.search),
);
const nextSignal = createLatestRequest();
const view: CatalogView = {
  list,
  template,
  status,
  statsList,
  counter,
  empty: requireElement("#catalog-empty", HTMLElement),
  emptyMessage: requireElement("#catalog-empty-message", HTMLElement),
  emptyReset: requireElement("#catalog-empty-reset", HTMLButtonElement),
  error: requireElement("#catalog-error", HTMLElement),
  errorMessage: requireElement("#catalog-error-message", HTMLElement),
  retry: requireElement("#catalog-retry", HTMLButtonElement),
  formId: form.id,
};
let state: FilterState = readFilterStateFromSearch(window.location.search);
writeFilterState(form, state);


function updatePage(): void {
  resetSort.hidden = state.sort === DEFAULT_STATE.sort;
  syncAddress(state);
    void loadCatalog(service, view, state, nextSignal());
}

// function updatePage(): void {
//   const visible = applyFilters(items, state);
//   renderCatalog(list, visible, template, document.baseURI, {
//     query: state.query,
//     category: state.category,
//     categoryLabel: formatFilterCategory(state.category),
//     catalogEmpty: items.length === 0,
//     formId: form.id,
//   });
//   status.textContent = formatFoundCount(visible.length);
//   updateFavoriteCount(counter, list);
//   resetSort.hidden = state.sort === DEFAULT_STATE.sort;
//   const stats = calculateStats(visible);
//   const byCategory = countByCategory(visible);
//   renderStats(statsList, stats, byCategory);
//   syncAddress(state);
// }

const renderQuery = debounce(() => {
  searchRuns += 1;
  const queryControl = form.elements.namedItem("query");
  const queryValue =
    queryControl instanceof HTMLInputElement ? queryControl.value : "";
  console.log("[debounce] виклик №", searchRuns, "| запит:", queryValue);
  state = readFilterState(new FormData(form));
  updatePage();
}, SEARCH_DELAY_MS);

form.addEventListener("input", (event) => {
  if (!(event.target instanceof HTMLInputElement) || event.target.name !== "query") {
    return;
  }
  renderQuery();
});

form.addEventListener("change", (event) => {
  if (
    (event.target instanceof HTMLInputElement ||
      event.target instanceof HTMLSelectElement) &&
    event.target.name === "query"
  ) {
    return;
  }
  state = readFilterState(new FormData(form));
  updatePage();
});

resetSort.addEventListener("click", () => {
  const sortControl = form.elements.namedItem("sort");
  if (sortControl instanceof HTMLSelectElement) {
    sortControl.value = DEFAULT_STATE.sort;
  }
  state = readFilterState(new FormData(form));
  updatePage();
});

form.addEventListener("submit", (event) => {
  event.preventDefault();
  state = readFilterState(new FormData(form));
  updatePage();
});

view.retry.addEventListener("click", () => {
  updatePage();
});

form.addEventListener("reset", () => {
  state = { ...DEFAULT_STATE };
  updatePage();
});

list.addEventListener("click", (event) => {
  handleCatalogClick(event, list, counter);
});

updatePage();

function syncAddress(nextState: FilterState): void {
  const url = new URL(window.location.href);
  assignParam(url.searchParams, "query", nextState.query, DEFAULT_STATE.query);
  assignParam(
    url.searchParams,
    "category",
    nextState.category,
    DEFAULT_STATE.category,
  );
  assignParam(url.searchParams, "sort", nextState.sort, DEFAULT_STATE.sort);
  const next = `${url.pathname}${url.search}${url.hash}`;
  const current = `${window.location.pathname}${window.location.search}${window.location.hash}`;
  if (next !== current) {
    history.replaceState(null, "", next);
  }
}

function assignParam(
  params: URLSearchParams,
  key: string,
  value: string,
  fallback: string,
): void {
  if (value === fallback) {
    params.delete(key);
  } else {
    params.set(key, value);
  }
}
