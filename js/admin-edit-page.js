import { createCard } from "./card.js";
import { readDataSource } from "./config.js";
import { createService } from "./create-service.js";
import { readItemId } from "./details.js";
import { requireElement } from "./dom.js";
import { NotFoundError } from "./errors.js";
import { fillForm, formDataToItem, todayIso } from "./form-data.js";
import { isPending, setPending } from "./form-state.js";
import { showModelError, createRuleMap, handleFieldBlur, handleFieldChange, handleFieldInput, handleReset, handleSubmit, } from "./form-validation.js";
import { diffItem, isEmptyPatch } from "./item-diff.js";
import { describeError } from "./load-state.js";
import { readMockOptions } from "./mock-service.js";
import { syncTypeGroups } from "./type-switch.js";
import { itemFieldRules } from "./validators.js";
const source = readDataSource(new URL(window.location.href));
const service = createService(source, readMockOptions(window.location.search));
const form = requireElement("#edit-film", HTMLFormElement);
const summary = requireElement("#edit-film-errors", HTMLElement);
const status = requireElement("#edit-film-status", HTMLElement);
const preview = requireElement("#edit-film-preview", HTMLElement);
const previewList = requireElement("#edit-film-preview-list", HTMLElement);
const previewJson = requireElement("#edit-film-preview-json", HTMLElement);
const template = requireElement("#card-template", HTMLTemplateElement);
const heading = requireElement("#edit-title", HTMLElement);
const crumb = requireElement("#crumb-current", HTMLElement);
const missing = requireElement("#edit-missing", HTMLElement);
const loadError = requireElement("#edit-error", HTMLElement);
const loadErrorMessage = requireElement("#edit-error-message", HTMLElement);
const retryButton = requireElement("#edit-retry", HTMLButtonElement);
const currentImage = requireElement("#current-image", HTMLElement);
const deleteButton = requireElement("#delete-button", HTMLButtonElement);
const dialog = requireElement("#delete-dialog", HTMLDialogElement);
let current = null;
let existing = [];
let bound = false;
function readFormType() {
    const control = form.elements.namedItem("type");
    if (control instanceof HTMLSelectElement || control instanceof HTMLInputElement) {
        return control.value === "series" ? "series" : "film";
    }
    return "film";
}
function showTitle(item) {
    heading.textContent = `Редагування: ${item.title}`;
    crumb.textContent = `Редагування: ${item.title}`;
    document.title = `Редагування: ${item.title} – Фільми`;
    currentImage.hidden = false;
    currentImage.textContent = `Поточний постер: ${item.image || "не вказано"}. Новий файл можна обрати нижче.`;
}
function showMissing() {
    current = null;
    form.hidden = true;
    preview.hidden = true;
    loadError.hidden = true;
    missing.hidden = false;
    heading.textContent = "Фільм або серіал не знайдено";
    crumb.textContent = "Не знайдено";
    document.title = "Не знайдено – Фільми";
}
function showLoadError(message) {
    form.hidden = true;
    missing.hidden = true;
    loadErrorMessage.textContent = message;
    loadError.hidden = false;
}
function hidePreview() {
    preview.hidden = true;
    previewList.replaceChildren();
    previewJson.textContent = "";
}
function showPreview(next) {
    const entry = document.createElement("li");
    entry.className = "catalog__item";
    entry.append(createCard(next, template, document.baseURI));
    previewList.replaceChildren(entry);
    previewJson.textContent = JSON.stringify(next, null, 2);
    preview.hidden = false;
}
const options = {
    rules: createRuleMap(itemFieldRules),
    summary,
    dependents: { type: ["seasons"] },
    getContext() {
        return {
            items: existing,
            currentId: current?.id ?? null,
            today: todayIso(),
            category: current?.category ?? "",
            type: readFormType(),
        };
    },
    restore() {
        if (current !== null) {
            fillForm(form, current);
        }
        const imageControl = form.elements.namedItem("image");
        if (imageControl instanceof HTMLInputElement) {
            imageControl.value = "";
        }
        syncTypeGroups(form);
    },
    onInvalid: hidePreview,
    onReset() {
        hidePreview();
        status.textContent = "";
    },
    onValid(formElement) {
        void saveChanges(formElement);
    },
};
function bindForm() {
    if (bound) {
        return;
    }
    bound = true;
    const imageControl = form.elements.namedItem("image");
    if (imageControl instanceof HTMLInputElement) {
        imageControl.required = false;
    }
    form.noValidate = true;
    form.addEventListener("input", (event) => handleFieldInput(event, options));
    form.addEventListener("focusout", (event) => handleFieldBlur(event, options));
    form.addEventListener("change", (event) => handleFieldChange(event, options));
    form.addEventListener("submit", (event) => handleSubmit(event, form, options));
    form.addEventListener("reset", (event) => handleReset(event, form, options));
    form.addEventListener("change", () => syncTypeGroups(form));
}
async function saveChanges(formElement) {
    const base = current;
    if (base === null || isPending(formElement)) {
        return;
    }
    const result = formDataToItem(new FormData(formElement), {
        id: base.id,
        image: base.image,
        imageAlt: base.imageAlt,
        fullDescription: base.fullDescription,
        rating: base.rating,
        seasons: base.type === "series" ? base.seasons : [],
    });
    if (!result.ok) {
        hidePreview();
        showModelError(formElement, result.field);
        return;
    }
    const patch = diffItem(base, result.item);
    if (isEmptyPatch(patch)) {
        hidePreview();
        status.textContent = "Змін немає";
        status.scrollIntoView({ block: "center" });
        return;
    }
    setPending(formElement, status, true, "Збереження…");
    try {
        const updated = await service.updateItem(base.id, patch);
        current = updated;
        existing = existing.map((item) => (item.id === updated.id ? updated : item));
        fillForm(formElement, updated);
        syncTypeGroups(formElement);
        showTitle(updated);
        setPending(formElement, status, false, "Зміни збережено");
        status.scrollIntoView({ block: "center" });
        showPreview(updated);
    }
    catch (error) {
        setPending(formElement, status, false, "");
        if (error instanceof NotFoundError) {
            showMissing();
            return;
        }
        console.error(error);
        status.textContent = describeError(error).message;
    }
}
async function removeItem() {
    const base = current;
    if (base === null || isPending(form)) {
        return;
    }
    setPending(form, status, true, "Видалення…");
    try {
        await service.deleteItem(base.id);
        if (source === "api") {
            window.location.assign("index.html?notice=deleted");
            return;
        }
        current = null;
        form.hidden = true;
        hidePreview();
        heading.textContent = "Позицію видалено";
        setPending(form, status, false, "Позицію видалено (імітація: після перезавантаження сторінки вона повернеться)");
    }
    catch (error) {
        setPending(form, status, false, "");
        if (error instanceof NotFoundError) {
            showMissing();
            return;
        }
        console.error(error);
        status.textContent = describeError(error).message;
    }
}
async function start() {
    loadError.hidden = true;
    const id = readItemId(window.location.search);
    if (id === null) {
        showMissing();
        return;
    }
    status.textContent = "Завантаження…";
    try {
        const [itemResult, listResult] = await Promise.allSettled([
            service.getItem(id),
            service.getItems(),
        ]);
        if (itemResult.status === "rejected") {
            throw itemResult.reason;
        }
        existing = listResult.status === "fulfilled" ? listResult.value : [];
        current = itemResult.value;
        showTitle(current);
        fillForm(form, current);
        bindForm();
        syncTypeGroups(form);
        form.hidden = false;
        status.textContent = "";
    }
    catch (error) {
        status.textContent = "";
        if (error instanceof NotFoundError) {
            showMissing();
            return;
        }
        console.error(error);
        showLoadError(describeError(error).message);
    }
}
deleteButton.addEventListener("click", () => {
    dialog.returnValue = "";
    dialog.showModal();
});
dialog.addEventListener("close", () => {
    if (dialog.returnValue === "confirm") {
        void removeItem();
    }
});
retryButton.addEventListener("click", () => {
    void start();
});
void start();
//# sourceMappingURL=admin-edit-page.js.map