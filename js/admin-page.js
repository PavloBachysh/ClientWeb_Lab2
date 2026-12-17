import { createCard } from "./card.js";
import { calculateStats, countByCategory } from "./collection.js";
import { items } from "./data.js";
import { requireElement } from "./dom.js";
import { formDataToItem, todayIso } from "./form-data.js";
import { createRuleMap, showModelError, handleFieldBlur, handleFieldChange, handleFieldInput, handleReset, handleSubmit, } from "./form-validation.js";
import { renderStats } from "./stats.js";
import { itemFieldRules } from "./validators.js";
import { syncTypeGroups } from "./type-switch.js";
const stats = requireElement(".catalog__stats", HTMLDListElement);
renderStats(stats, calculateStats(items), countByCategory(items));
const form = requireElement("#add-film", HTMLFormElement);
const summary = requireElement("#add-film-errors", HTMLElement);
const preview = requireElement("#add-film-preview", HTMLElement);
const previewList = requireElement("#add-film-preview-list", HTMLElement);
const previewJson = requireElement("#add-film-preview-json", HTMLElement);
const template = requireElement("#card-template", HTMLTemplateElement);
function readFormType() {
    const control = form.elements.namedItem("type");
    if (control instanceof HTMLSelectElement || control instanceof HTMLInputElement) {
        return control.value === "series" ? "series" : "film";
    }
    return "film";
}
const options = {
    rules: createRuleMap(itemFieldRules),
    summary,
    dependents: { type: ["seasons"] },
    getContext() {
        return {
            items,
            currentId: null,
            today: todayIso(),
            category: "",
            type: readFormType(),
        };
    },
    onInvalid: hidePreview,
    onReset() {
        hidePreview();
        syncTypeGroups(form);
    },
    onValid(current) {
        const result = formDataToItem(new FormData(current), {
            id: `m-${crypto.randomUUID().slice(0, 8)}`,
            seasons: [],
        });
        if (!result.ok) {
            hidePreview();
            showModelError(current, result.field);
            return;
        }
        showPreview(result.item);
    },
};
form.noValidate = true;
form.addEventListener("input", (event) => handleFieldInput(event, options));
form.addEventListener("focusout", (event) => handleFieldBlur(event, options));
form.addEventListener("change", (event) => handleFieldChange(event, options));
form.addEventListener("submit", (event) => handleSubmit(event, form, options));
form.addEventListener("reset", (event) => handleReset(event, form, options));
form.addEventListener("change", () => syncTypeGroups(form));
syncTypeGroups(form);
function hidePreview() {
    preview.hidden = true;
    previewList.replaceChildren();
    previewJson.textContent = "";
}
function showPreview(item) {
    const entry = document.createElement("li");
    entry.className = "catalog__item";
    entry.append(createCard(item, template, document.baseURI));
    previewList.replaceChildren(entry);
    previewJson.textContent = JSON.stringify(item, null, 2);
    preview.hidden = false;
}
//# sourceMappingURL=admin-page.js.map