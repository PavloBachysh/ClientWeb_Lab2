import { createCard } from "./card.js";
import { calculateStats, countByCategory } from "./collection.js";
import { items } from "./data.js";
import { requireElement } from "./dom.js";
import { formDataToItem, todayIso } from "./form-data.js";
import { handleFieldBlur, handleFieldChange, handleFieldInput, handleReset, handleSubmit } from "./form-validation.js";
import { renderStats } from "./stats.js";
import { itemFieldRules } from "./validators.js";
const stats = requireElement(document, ".catalog__stats");
renderStats(stats, calculateStats(items), countByCategory(items));
const form = requireElement(document, "#add-film");
const summary = requireElement(document, "#add-film-errors");
const preview = requireElement(document, "#add-film-preview");
const previewList = requireElement(document, "#add-film-preview-list");
const previewJson = requireElement(document, "#add-film-preview-json");
const template = requireElement(document, "#card-template");
const options = {
    rules: itemFieldRules,
    summary,
    dependents: { type: ["seasons"] },
    getContext() {
        return {
            items,
            currentId: null,
            today: todayIso(),
            type: form.elements.type?.value ?? "film"
        };
    },
    onInvalid: hidePreview,
    onReset: hidePreview,
    onValid(current) {
        const item = formDataToItem(new FormData(current), {
            id: `m-${crypto.randomUUID().slice(0, 8)}`,
            //   posterSrc: null,
            //   posterAlt: null,
            seasons: []
        });
        showPreview(item);
    }
};
form.noValidate = true;
form.addEventListener("input", (event) => handleFieldInput(event, options));
form.addEventListener("focusout", (event) => handleFieldBlur(event, options));
form.addEventListener("change", (event) => handleFieldChange(event, options));
form.addEventListener("submit", (event) => handleSubmit(event, options));
form.addEventListener("reset", (event) => handleReset(event, options));
function hidePreview() {
    preview.hidden = true;
    previewList.replaceChildren();
    previewJson.textContent = "";
}
function showPreview(item) {
    const entry = document.createElement("li");
    entry.className = "catalog__item";
    entry.append(createCard({
        ...item,
        // posterSrc: item.posterSrc || "images/placeholder.svg",
        // posterAlt: item.posterAlt || item.title
    }, template, document.baseURI));
    previewList.replaceChildren(entry);
    previewJson.textContent = JSON.stringify(item, null, 2);
    preview.hidden = false;
}
//# sourceMappingURL=admin-page.js.map