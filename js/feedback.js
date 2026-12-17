import { items } from "./data.js";
import { readItemId } from "./details.js";
import { requireElement } from "./dom.js";
import { todayIso } from "./form-data.js";
import { createRuleMap, handleFieldBlur, handleFieldChange, handleFieldInput, handleReset, handleSubmit, } from "./form-validation.js";
import { reviewFieldRules } from "./validators.js";
const form = requireElement("#review-form", HTMLFormElement);
const summary = requireElement("#review-errors", HTMLElement);
const status = requireElement("#review-status", HTMLElement);
let keepStatus = false;
const options = {
    rules: createRuleMap(reviewFieldRules),
    summary,
    dependents: {},
    getContext() {
        return {
            items,
            currentId: readItemId(window.location.search),
            today: todayIso(),
            category: "",
        };
    },
    onInvalid() {
        status.textContent = "";
    },
    onReset() {
        if (keepStatus) {
            keepStatus = false;
            return;
        }
        status.textContent = "";
    },
    onValid(current) {
        keepStatus = true;
        current.reset();
        status.textContent = "Дякуємо, ваш відгук на фільм або серіал прийнято.";
        status.hidden = false;
    },
};
form.noValidate = true;
form.addEventListener("input", (event) => handleFieldInput(event, options));
form.addEventListener("focusout", (event) => handleFieldBlur(event, options));
form.addEventListener("change", (event) => handleFieldChange(event, options));
form.addEventListener("submit", (event) => handleSubmit(event, form, options));
form.addEventListener("reset", (event) => handleReset(event, form, options));
//# sourceMappingURL=feedback.js.map