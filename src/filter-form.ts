import { readText } from "./form-values.js";
import { isCategoryFilter, isSortKey, isTypeFilter } from "./guards.js";
import { DEFAULT_QUERY, type CatalogQuery } from "./types/catalog-query.js";

const QUERY_MAX = 80;

export function readQueryFromForm(form: HTMLFormElement): CatalogQuery {
  const data = new FormData(form);
  const category = readText(data, "category");
  const type = readText(data, "type");
  const sort = readText(data, "sort");
  return {
    query: readText(data, "query").slice(0, QUERY_MAX),
    category: isCategoryFilter(category) ? category : DEFAULT_QUERY.category,
    type: isTypeFilter(type) ? type : DEFAULT_QUERY.type,
    sort: isSortKey(sort) ? sort : DEFAULT_QUERY.sort,
    page: DEFAULT_QUERY.page,
  };
}

function checkRadio(form: HTMLFormElement, name: string, value: string): void {
  const control = form.elements.namedItem(name);
  if (!(control instanceof RadioNodeList)) {
    return;
  }
  for (const entry of control) {
    if (entry instanceof HTMLInputElement) {
      entry.checked = entry.value === value;
    }
  }
}

export function fillFilterForm(form: HTMLFormElement, query: CatalogQuery): void {
  const queryControl = form.elements.namedItem("query");
  if (queryControl instanceof HTMLInputElement) {
    queryControl.value = query.query;
  }
  checkRadio(form, "category", query.category);
  checkRadio(form, "type", query.type);
  const sortControl = form.elements.namedItem("sort");
  if (sortControl instanceof HTMLSelectElement) {
    sortControl.value = query.sort;
  }
}