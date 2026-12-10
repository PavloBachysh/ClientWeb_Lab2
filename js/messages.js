const MESSAGES = {
    valueMissing: (field) => missingMessage(field),
    typeMismatch: (field) => field.type === "email"
        ? "Введіть адресу у форматі name@example.com"
        : "Введіть значення у правильному форматі",
    patternMismatch: (field) => field.dataset.patternMessage
        || field.title
        || "Введіть значення у правильному форматі",
    tooShort: (field) => `Введіть щонайменше ${field.minLength} символів`,
    tooLong: (field) => `Введіть не більше ${field.maxLength} символів`,
    rangeUnderflow: (field) => rangeMessage(field, "min"),
    rangeOverflow: (field) => rangeMessage(field, "max"),
    stepMismatch: (field) => `Вкажіть значення з кроком ${field.step}`,
    badInput: () => "Введіть коректне число"
};
function missingMessage(field) {
    if (field.dataset.valueMissing) {
        return field.dataset.valueMissing;
    }
    if (field.type === "radio") {
        const group = field.form?.elements?.[field.name];
        const radios = group instanceof RadioNodeList ? [...group] : [];
        const custom = radios.find((radio) => radio.dataset.valueMissing);
        if (custom) {
            return custom.dataset.valueMissing;
        }
        if (field.name === "rating") {
            return "Оберіть оцінку";
        }
    }
    if (field.type === "checkbox" && field.name === "consent") {
        return "Підтвердьте згоду на обробку даних відгуку";
    }
    if (field.tagName === "SELECT") {
        return "Оберіть варіант зі списку";
    }
    return "Заповніть це поле";
}
function rangeMessage(field, edge) {
    if (field.name === "year") {
        return edge === "min"
            ? `Рік випуску має бути не раніше ${field.min}`
            : `Рік випуску має бути не пізніше ${field.max}`;
    }
    if (field.name === "duration") {
        return edge === "min"
            ? `Тривалість має бути не менше ${field.min} хв.`
            : `Тривалість має бути не більше ${field.max} хв.`;
    }
    if (field.name === "seasons") {
        return edge === "min"
            ? `Кількість сезонів має бути не менше ${field.min}`
            : `Кількість сезонів має бути не більше ${field.max}`;
    }
    if (field.type === "date") {
        return edge === "min"
            ? `Дата має бути не раніше ${field.min}`
            : `Дата має бути не пізніше ${field.max}`;
    }
    return edge === "min"
        ? `Значення має бути не менше ${field.min}`
        : `Значення має бути не більше ${field.max}`;
}
export function getNativeMessage(field) {
    if (!field || !field.validity) {
        return "";
    }
    const failed = Object.keys(MESSAGES).find((key) => field.validity[key]);
    return failed === undefined ? "" : MESSAGES[failed](field);
}
//# sourceMappingURL=messages.js.map