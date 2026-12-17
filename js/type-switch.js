import { isFormField } from "./form-fields.js";
import { clearFieldError } from "./form-validation.js";
import { isItemKindValue } from "./guards.js";
export function syncTypeGroups(form) {
    const control = form.elements.namedItem("type");
    if (!(control instanceof HTMLSelectElement) || !isItemKindValue(control.value)) {
        return;
    }
    for (const group of form.querySelectorAll("[data-type-group]")) {
        if (!(group instanceof HTMLElement)) {
            continue;
        }
        const active = group.dataset.typeGroup === control.value;
        group.hidden = !active;
        for (const field of group.querySelectorAll("input, select, textarea")) {
            if (isFormField(field)) {
                field.disabled = !active;
                if (!active) {
                    clearFieldError(field);
                }
            }
        }
    }
}
//# sourceMappingURL=type-switch.js.map