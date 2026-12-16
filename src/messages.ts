export type ConstraintControl =
  | HTMLInputElement
  | HTMLSelectElement
  | HTMLTextAreaElement;

type ValidityFlag =
  | "valueMissing"
  | "typeMismatch"
  | "patternMismatch"
  | "tooShort"
  | "tooLong"
  | "rangeUnderflow"
  | "rangeOverflow"
  | "stepMismatch"
  | "badInput";

type MessageBuilder = (field: ConstraintControl) => string;

const VALIDITY_FLAGS: readonly ValidityFlag[] = [
  "valueMissing",
  "typeMismatch",
  "patternMismatch",
  "tooShort",
  "tooLong",
  "rangeUnderflow",
  "rangeOverflow",
  "stepMismatch",
  "badInput",
];

const MESSAGES: Record<ValidityFlag, MessageBuilder> = {
  valueMissing: (field) => missingMessage(field),
  typeMismatch: (field) =>
    field instanceof HTMLInputElement && field.type === "email"
      ? "Введіть адресу у форматі name@example.com"
      : "Введіть значення у правильному форматі",
  patternMismatch: (field) => {
    const custom = field.dataset.patternMessage;
    if (custom !== undefined && custom !== "") {
      return custom;
    }
    if (field.title !== "") {
      return field.title;
    }
    return "Введіть значення у правильному форматі";
  },
  tooShort: (field) =>
    `Введіть щонайменше ${field instanceof HTMLInputElement || field instanceof HTMLTextAreaElement ? field.minLength : 1} символів`,
  tooLong: (field) =>
    `Введіть не більше ${field instanceof HTMLInputElement || field instanceof HTMLTextAreaElement ? field.maxLength : 255} символів`,
  rangeUnderflow: (field) => rangeMessage(field, "min"),
  rangeOverflow: (field) => rangeMessage(field, "max"),
  stepMismatch: (field) =>
    `Вкажіть значення з кроком ${field instanceof HTMLInputElement ? field.step : "1"}`,
  badInput: () => "Введіть коректне число",
};

function missingMessage(field: ConstraintControl): string {
  if (
    field.dataset.valueMissing !== undefined &&
    field.dataset.valueMissing !== ""
  ) {
    return field.dataset.valueMissing;
  }
  if (field instanceof HTMLInputElement && field.type === "radio") {
    const group = field.form?.elements.namedItem(field.name);
    if (group instanceof RadioNodeList) {
      for (const entry of group) {
        if (
          entry instanceof HTMLInputElement &&
          entry.dataset.valueMissing !== undefined &&
          entry.dataset.valueMissing !== ""
        ) {
          return entry.dataset.valueMissing;
        }
      }
    }
    if (field.name === "rating") {
      return "Оберіть оцінку";
    }
  }
  if (
    field instanceof HTMLInputElement &&
    field.type === "checkbox" &&
    field.name === "consent"
  ) {
    return "Підтвердьте згоду на обробку даних відгуку";
  }
  if (field instanceof HTMLSelectElement) {
    return "Оберіть варіант зі списку";
  }
  return "Заповніть це поле";
}

function rangeMessage(
  field: ConstraintControl,
  edge: "min" | "max",
): string {
  const bound =
    field instanceof HTMLInputElement
      ? edge === "min"
        ? field.min
        : field.max
      : "";

  if (field.name === "year") {
    return edge === "min"
      ? `Рік випуску має бути не раніше ${bound}`
      : `Рік випуску має бути не пізніше ${bound}`;
  }
  if (field.name === "duration") {
    return edge === "min"
      ? `Тривалість має бути не менше ${bound} хв.`
      : `Тривалість має бути не більше ${bound} хв.`;
  }
  if (field.name === "seasons") {
    return edge === "min"
      ? `Кількість сезонів має бути не менше ${bound}`
      : `Кількість сезонів має бути не більше ${bound}`;
  }
  if (field instanceof HTMLInputElement && field.type === "date") {
    return edge === "min"
      ? `Дата має бути не раніше ${bound}`
      : `Дата має бути не пізніше ${bound}`;
  }
  return edge === "min"
    ? `Значення має бути не менше ${bound}`
    : `Значення має бути не більше ${bound}`;
}

export function getNativeMessage(field: ConstraintControl | null): string {
  if (field === null) {
    return "";
  }
  const failed = VALIDITY_FLAGS.find((flag) => field.validity[flag]);
  return failed === undefined ? "" : MESSAGES[failed](field);
}