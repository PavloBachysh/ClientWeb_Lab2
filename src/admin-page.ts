import { createCard } from "./card.js";
import { calculateStats, countByCategory } from "./collection.js";
import { readDataSource } from "./config.js";
import { createService } from "./create-service.js";
import { requireElement } from "./dom.js";
import { formDataToItem, todayIso } from "./form-data.js";
import { isPending, setPending } from "./form-state.js";
import {
  createRuleMap,
  showModelError,
  handleFieldBlur,
  handleFieldChange,
  handleFieldInput,
  handleReset,
  handleSubmit,
  type ValidationOptions,
} from "./form-validation.js";
import { describeError } from "./load-state.js";
import { readMockOptions } from "./mock-service.js";
import { renderStats } from "./stats.js";
import type { ItemType } from "./types/item.js";
import { itemFieldRules } from "./validators.js";
import { syncTypeGroups } from "./type-switch.js";

const source = readDataSource(new URL(window.location.href));
const service = createService(source, readMockOptions(window.location.search));

const stats = requireElement(".catalog__stats", HTMLDListElement);
const form = requireElement("#add-film", HTMLFormElement);
const summary = requireElement("#add-film-errors", HTMLElement);
const status = requireElement("#add-film-status", HTMLElement);
const preview = requireElement("#add-film-preview", HTMLElement);
const previewList = requireElement("#add-film-preview-list", HTMLElement);
const previewJson = requireElement("#add-film-preview-json", HTMLElement);
const template = requireElement("#card-template", HTMLTemplateElement);

let existing: readonly ItemType[] = [];

async function loadExisting(): Promise<void> {
  try {
    existing = await service.getItems();
    renderStats(stats, calculateStats(existing), countByCategory(existing));
  } catch (error) {
    console.error(error);
  }
}

function readFormType(): "film" | "series" {
  const control = form.elements.namedItem("type");
  if (control instanceof HTMLSelectElement || control instanceof HTMLInputElement) {
    return control.value === "series" ? "series" : "film";
  }
  return "film";
}

const options: ValidationOptions = {
  rules: createRuleMap(itemFieldRules),
  summary,
  dependents: { type: ["seasons"] },
  getContext() {
    return {
      items: existing,
      currentId: null,
      today: todayIso(),
      category: "",
      type: readFormType(),
    };
  },
  onInvalid: hidePreview,
  onReset() {
    hidePreview();
    status.textContent = "";
    syncTypeGroups(form);
  },
  onValid(current) {
    void createItem(current);
  },
};

async function createItem(current: HTMLFormElement): Promise<void> {
  if (isPending(current)) {
    return;
  }
  const result = formDataToItem(new FormData(current), { seasons: [] });
  if (!result.ok) {
    hidePreview();
    showModelError(current, result.field);
    return;
  }
  const { id: _generated, ...draft } = result.item;
  setPending(current, status, true, "Збереження…");
  try {
    const created = await service.createItem(draft);
    if (source === "api") {
            window.location.assign(
        `details.html?id=${encodeURIComponent(created.id)}&notice=created`,
      );
      return;
    }
    setPending(
      current,
      status,
      false,
      "Позицію додано (імітація: після перезавантаження сторінки зміни зникнуть)",
    );
    showPreview(created);
    void loadExisting();
  } catch (error) {
    console.error(error);
    setPending(current, status, false, describeError(error).message);
  }
}

form.noValidate = true;
form.addEventListener("input", (event) => handleFieldInput(event, options));
form.addEventListener("focusout", (event) => handleFieldBlur(event, options));
form.addEventListener("change", (event) => handleFieldChange(event, options));
form.addEventListener("submit", (event) => handleSubmit(event, form, options));
form.addEventListener("reset", (event) => handleReset(event, form, options));
form.addEventListener("change", () => syncTypeGroups(form));
syncTypeGroups(form);
void loadExisting();

function hidePreview(): void {
  preview.hidden = true;
  previewList.replaceChildren();
  previewJson.textContent = "";
}

function showPreview(item: ItemType): void {
  const entry = document.createElement("li");
  entry.className = "catalog__item";
  entry.append(createCard(item, template, document.baseURI));
  previewList.replaceChildren(entry);
  previewJson.textContent = JSON.stringify(item, null, 2);
  preview.hidden = false;
}