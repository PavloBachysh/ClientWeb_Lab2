import { createCard } from "./card.js";
import { findItem, items } from "./data.js";
import { readItemId } from "./details.js";
import { requireElement } from "./dom.js";
import { fillForm, formDataToItem, todayIso } from "./form-data.js";
import { handleFieldBlur, handleFieldChange, handleFieldInput, handleReset, handleSubmit } from "./form-validation.js";
import { itemFieldRules } from "./validators.js";
const form = requireElement(document, "#edit-film");
const summary = requireElement(document, "#edit-film-errors");
const preview = requireElement(document, "#edit-film-preview");
const previewList = requireElement(document, "#edit-film-preview-list");
const previewJson = requireElement(document, "#edit-film-preview-json");
const template = requireElement(document, "#card-template");
const heading = requireElement(document, "#edit-title");
const crumb = requireElement(document, "#crumb-current");
const missing = requireElement(document, "#edit-missing");
const currentImage = requireElement(document, "#current-image");
const item = findItem(items, readItemId(window.location.search));
if (item === null) {
    form.hidden = true;
    preview.hidden = true;
    missing.hidden = false;
    heading.textContent = "Фільм або серіал не знайдено";
    crumb.textContent = "Не знайдено";
    document.title = "Не знайдено – Фільми";
}
else {
    heading.textContent = `Редагування: ${item.title}`;
    crumb.textContent = `Редагування: ${item.title}`;
    document.title = `Редагування: ${item.title} – Фільми`;
    fillForm(form, item);
    currentImage.hidden = false;
    currentImage.textContent = `Поточний постер: ${item.posterSrc ?? "не вказано"}. Новий файл можна обрати нижче.`;
    if (form.elements.image) {
        form.elements.image.required = false;
    }
    const options = {
        rules: itemFieldRules,
        summary,
        dependents: { type: ["seasons"] },
        getContext() {
            return {
                items,
                currentId: item.id,
                today: todayIso(),
                type: form.elements.type?.value ?? "film"
            };
        },
        restore() {
            fillForm(form, item);
            if (form.elements.image) {
                form.elements.image.value = "";
            }
        },
        onInvalid: hidePreview,
        onReset: hidePreview,
        onValid(current) {
            showPreview(formDataToItem(new FormData(current), {
                id: item.id,
                posterSrc: item.posterSrc,
                posterAlt: item.posterAlt,
                fullDescription: item.fullDescription,
                seasons: item.seasons
            }));
        }
    };
    form.noValidate = true;
    form.addEventListener("input", (event) => handleFieldInput(event, options));
    form.addEventListener("focusout", (event) => handleFieldBlur(event, options));
    form.addEventListener("change", (event) => handleFieldChange(event, options));
    form.addEventListener("submit", (event) => handleSubmit(event, options));
    form.addEventListener("reset", (event) => handleReset(event, options));
}
function hidePreview() {
    preview.hidden = true;
    previewList.replaceChildren();
    previewJson.textContent = "";
}
function showPreview(next) {
    const entry = document.createElement("li");
    entry.className = "catalog__item";
    entry.append(createCard({
        ...next,
        posterSrc: next.posterSrc || "images/placeholder.svg",
        posterAlt: next.posterAlt || next.title
    }, template, document.baseURI));
    previewList.replaceChildren(entry);
    previewJson.textContent = JSON.stringify(next, null, 2);
    preview.hidden = false;
}
//# sourceMappingURL=admin-edit-page.js.map