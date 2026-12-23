import { createCard } from "./card.js";
import { lookupItem, items } from "./data.js";
import { readItemId } from "./details.js";
import { requireElement } from "./dom.js";
import { fillForm, formDataToItem, todayIso } from "./form-data.js";
import { showModelError, createRuleMap, handleFieldBlur, handleFieldChange, handleFieldInput, handleReset, handleSubmit, } from "./form-validation.js";
import { itemFieldRules } from "./validators.js";
import { syncTypeGroups } from "./type-switch.js";
const form = requireElement("#edit-film", HTMLFormElement);
const summary = requireElement("#edit-film-errors", HTMLElement);
const preview = requireElement("#edit-film-preview", HTMLElement);
const previewList = requireElement("#edit-film-preview-list", HTMLElement);
const previewJson = requireElement("#edit-film-preview-json", HTMLElement);
const template = requireElement("#card-template", HTMLTemplateElement);
const heading = requireElement("#edit-title", HTMLElement);
const crumb = requireElement("#crumb-current", HTMLElement);
const missing = requireElement("#edit-missing", HTMLElement);
const currentImage = requireElement("#current-image", HTMLElement);
const result = lookupItem(items, readItemId(window.location.search));
const item = result.status === "found" ? result.item : null;
function readFormType() {
    const control = form.elements.namedItem("type");
    if (control instanceof HTMLSelectElement || control instanceof HTMLInputElement) {
        return control.value === "series" ? "series" : "film";
    }
    return "film";
}
if (item === null) {
    form.hidden = true;
    preview.hidden = true;
    missing.hidden = false;
    heading.textContent = "Фільм або серіал не знайдено";
    crumb.textContent = "Не знайдено";
    document.title = "Не знайдено – Фільми";
}
else {
    const currentItem = item;
    heading.textContent = `Редагування: ${currentItem.title}`;
    crumb.textContent = `Редагування: ${currentItem.title}`;
    document.title = `Редагування: ${currentItem.title} – Фільми`;
    fillForm(form, currentItem);
    currentImage.hidden = false;
    currentImage.textContent = `Поточний постер: ${currentItem.image || "не вказано"}. Новий файл можна обрати нижче.`;
    const imageControl = form.elements.namedItem("image");
    if (imageControl instanceof HTMLInputElement) {
        imageControl.required = false;
    }
    const options = {
        rules: createRuleMap(itemFieldRules),
        summary,
        dependents: { type: ["seasons"] },
        getContext() {
            return {
                items,
                currentId: currentItem.id,
                today: todayIso(),
                category: currentItem.category,
                type: readFormType(),
            };
        },
        restore() {
            fillForm(form, currentItem);
            const resetImageControl = form.elements.namedItem("image");
            if (resetImageControl instanceof HTMLInputElement) {
                resetImageControl.value = "";
            }
            syncTypeGroups(form);
        },
        onInvalid: hidePreview,
        onReset: hidePreview,
        onValid(current) {
            const result = formDataToItem(new FormData(current), {
                id: currentItem.id,
                image: currentItem.image,
                imageAlt: currentItem.imageAlt,
                fullDescription: currentItem.fullDescription,
                rating: currentItem.rating,
                seasons: currentItem.type === "series" ? currentItem.seasons : [],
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
}
function hidePreview() {
    preview.hidden = true;
    previewList.replaceChildren();
    previewJson.textContent = "";
}
function showPreview(next) {
    const entry = document.createElement("li");
    entry.className = "catalog__item";
    const previewItem = next.image !== ""
        ? next
        : {
            ...next,
            image: "placeholder.jpg",
            imageAlt: next.imageAlt !== "" ? next.imageAlt : next.title,
        };
    entry.append(createCard(previewItem, template, document.baseURI));
    previewList.replaceChildren(entry);
    previewJson.textContent = JSON.stringify(next, null, 2);
    preview.hidden = false;
}
//# sourceMappingURL=admin-edit-page.js.map