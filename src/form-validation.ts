import { getNativeMessage, type ConstraintControl } from "./messages.js";
import type { ValidationContext, Validator } from "./types/validation.js";

export interface FieldError {
  field: ConstraintControl;
  message: string;
}

export interface ValidationOptions {
  rules: ReadonlyMap<string, readonly Validator[]>;
  summary: HTMLElement;
  dependents: Readonly<Partial<Record<string, readonly string[]>>>;
  getContext: () => ValidationContext;
  onInvalid?: () => void;
  onReset?: () => void;
  onValid: (form: HTMLFormElement) => void;
  restore?: () => void;
}

export function createRuleMap(
  rules: Partial<Record<string, readonly Validator[]>>,
): ReadonlyMap<string, readonly Validator[]> {
  const map = new Map<string, readonly Validator[]>();
  for (const [name, validators] of Object.entries(rules)) {
    if (validators !== undefined) {
      map.set(name, validators);
    }
  }
  return map;
}

export function getRules(
  rules: ReadonlyMap<string, readonly Validator[]>,
  name: string,
): readonly Validator[] {
  return rules.get(name) ?? [];
}

function isConstraintControl(element: Element): element is ConstraintControl {
  return (
    element instanceof HTMLInputElement ||
    element instanceof HTMLSelectElement ||
    element instanceof HTMLTextAreaElement
  );
}

function constraintControl(field: ConstraintControl): ConstraintControl {
  if (!(field instanceof HTMLInputElement) || field.type !== "radio") {
    return field;
  }
  const elements = field.form?.elements.namedItem(field.name);
  if (!(elements instanceof RadioNodeList)) {
    return field;
  }
  const radios: HTMLInputElement[] = [];
  for (const entry of elements) {
    if (entry instanceof HTMLInputElement) {
      radios.push(entry);
    }
  }
  return radios.find((radio) => radio.required) ?? radios[0] ?? field;
}

function groupMembers(field: ConstraintControl): ConstraintControl[] {
  if (!(field instanceof HTMLInputElement) || field.type !== "radio") {
    return [field];
  }
  const elements = field.form?.elements.namedItem(field.name);
  if (!(elements instanceof RadioNodeList)) {
    return [field];
  }
  const members: ConstraintControl[] = [];
  for (const entry of elements) {
    if (entry instanceof Element && isConstraintControl(entry)) {
      members.push(entry);
    }
  }
  return members.length > 0 ? members : [field];
}

function fieldValue(field: ConstraintControl): string {
  if (field instanceof HTMLInputElement && field.type === "radio") {
    const group = field.form?.elements.namedItem(field.name);
    if (group instanceof RadioNodeList) {
      return group.value;
    }
    return field.checked ? field.value : "";
  }
  if (field instanceof HTMLInputElement && field.type === "checkbox") {
    return field.checked ? (field.value !== "" ? field.value : "on") : "";
  }
  return field.value;
}

export function validateField(
  field: ConstraintControl,
  rules: ReadonlyMap<string, readonly Validator[]>,
  context: ValidationContext,
): string {
  const control = constraintControl(field);
  for (const item of groupMembers(field)) {
    item.setCustomValidity("");
  }

  const nativeMessage = getNativeMessage(control);
  if (nativeMessage !== "") {
    return nativeMessage;
  }

  for (const rule of getRules(rules, field.name)) {
    const message = rule(fieldValue(field), context);
    if (message !== "") {
      control.setCustomValidity(message);
      return message;
    }
  }
  return "";
}

export function findErrorElement(field: ConstraintControl): HTMLElement | null {
  const describedBy = (field.getAttribute("aria-describedby") ?? "").trim();
  const ids = describedBy !== "" ? describedBy.split(/\s+/) : [];
  for (const id of ids) {
    if (id.endsWith("-error")) {
      const element = document.getElementById(id);
      if (element instanceof HTMLElement) {
        return element;
      }
    }
  }

  if (field instanceof HTMLInputElement && field.type === "radio") {
    const fieldset = field.closest("fieldset");
    const fieldsetDescribed = (
      fieldset?.getAttribute("aria-describedby") ?? ""
    ).trim();
    const fieldsetIds =
      fieldsetDescribed !== "" ? fieldsetDescribed.split(/\s+/) : [];
    for (const id of fieldsetIds) {
      if (id.endsWith("-error")) {
        const element = document.getElementById(id);
        if (element instanceof HTMLElement) {
          return element;
        }
      }
    }
    const fallbackError = fieldset?.querySelector(".form__error") ?? null;
    return fallbackError instanceof HTMLElement ? fallbackError : null;
  }

  return null;
}

export function showFieldError(
  field: ConstraintControl,
  message: string,
): void {
  for (const item of groupMembers(field)) {
    item.setAttribute("aria-invalid", "true");
  }
  if (field instanceof HTMLInputElement && field.type === "radio") {
    field.closest("fieldset")?.setAttribute("aria-invalid", "true");
  }
  const error = findErrorElement(field);
  if (error !== null) {
    error.textContent = message;
  }
}

export function clearFieldError(field: ConstraintControl): void {
  for (const item of groupMembers(field)) {
    item.removeAttribute("aria-invalid");
    item.setCustomValidity("");
  }
  if (field instanceof HTMLInputElement && field.type === "radio") {
    field.closest("fieldset")?.removeAttribute("aria-invalid");
  }
  const error = findErrorElement(field);
  if (error !== null) {
    error.textContent = "";
  }
}

function labelOf(field: ConstraintControl): string {
  if (field instanceof HTMLInputElement && field.type === "radio") {
    const legend = field.closest("fieldset")?.querySelector("legend");
    if (legend instanceof HTMLElement && legend.textContent !== null) {
      return legend.textContent.trim();
    }
  }
  const label = field.labels?.[0];
  if (label !== undefined && label.textContent !== null) {
    return label.textContent.trim().replace(/\s+/g, " ");
  }
  return field.name;
}

export function renderErrorSummary(
  container: HTMLElement,
  errors: readonly FieldError[],
): void {
  container.replaceChildren();
  if (errors.length === 0) {
    container.hidden = true;
    return;
  }

  const title = document.createElement("h3");
  title.className = "form-errors__title";
  title.textContent = `У формі є помилки: ${errors.length}`;

  const list = document.createElement("ul");
  list.className = "form-errors__list";
  for (const error of errors) {
    const item = document.createElement("li");
    const link = document.createElement("a");
    link.href = error.field.id !== "" ? `#${error.field.id}` : "#";
    link.textContent = `${labelOf(error.field)}: ${error.message}`;
    item.append(link);
    list.append(item);
  }

  container.append(title, list);
  container.hidden = false;
}

function canValidate(element: Element): element is ConstraintControl {
  if (!isConstraintControl(element)) {
    return false;
  }
  if (element.name === "" || element.disabled) {
    return false;
  }
  if (element instanceof HTMLInputElement) {
    return (
      element.type !== "hidden" &&
      element.type !== "file" &&
      element.type !== "range" &&
      element.type !== "submit" &&
      element.type !== "reset" &&
      element.type !== "button"
    );
  }
  return true;
}

export function validateForm(
  form: HTMLFormElement,
  rules: ReadonlyMap<string, readonly Validator[]>,
  context: ValidationContext,
  summary: HTMLElement,
): boolean {
  const errors: FieldError[] = [];
  const seen = new Set<string>();

  for (const element of form.elements) {
    if (!(element instanceof Element) || !canValidate(element) || seen.has(element.name)) {
      continue;
    }
    seen.add(element.name);
    const message = validateField(element, rules, context);
    if (message === "") {
      clearFieldError(element);
    } else {
      showFieldError(element, message);
      errors.push({ field: constraintControl(element), message });
    }
  }

  renderErrorSummary(summary, errors);
  if (errors.length > 0) {
    summary.focus();
    return false;
  }
  return true;
}

function readField(event: Event): ConstraintControl | null {
  const target = event.target;
  if (!(target instanceof Element) || !canValidate(target)) {
    return null;
  }
  if (target.form !== event.currentTarget) {
    return null;
  }
  return target;
}

function isTextEntry(field: ConstraintControl): boolean {
  if (field instanceof HTMLTextAreaElement) {
    return true;
  }
  if (field instanceof HTMLInputElement) {
    return [
      "text",
      "search",
      "email",
      "tel",
      "url",
      "password",
      "number",
      "date",
    ].includes(field.type);
  }
  return false;
}

function isChoice(field: ConstraintControl): boolean {
  if (field instanceof HTMLSelectElement) {
    return true;
  }
  if (field instanceof HTMLInputElement) {
    return field.type === "radio" || field.type === "checkbox";
  }
  return false;
}

function isErrorShown(field: ConstraintControl): boolean {
  return groupMembers(field).some(
    (item) => item.getAttribute("aria-invalid") === "true",
  );
}

function refreshField(
  field: ConstraintControl,
  options: ValidationOptions,
): void {
  const message = validateField(field, options.rules, options.getContext());
  if (message === "") {
    clearFieldError(field);
  } else {
    showFieldError(field, message);
  }
}

function refreshDependents(
  field: ConstraintControl,
  options: ValidationOptions,
): void {
  const names = options.dependents[field.name] ?? [];
  for (const name of names) {
    const target = field.form?.elements.namedItem(name);
    const candidate =
      target instanceof RadioNodeList ? target.item(0) : target;
    if (
      candidate instanceof Element &&
      isConstraintControl(candidate) &&
      isErrorShown(candidate)
    ) {
      refreshField(candidate, options);
    }
  }
}

export function clearFormMessages(
  form: HTMLFormElement,
  summary: HTMLElement,
): void {
  const seen = new Set<string>();
  for (const element of form.elements) {
    if (!(element instanceof Element) || !canValidate(element) || seen.has(element.name)) {
      continue;
    }
    seen.add(element.name);
    clearFieldError(element);
  }
  renderErrorSummary(summary, []);
}

export function handleFieldInput(event: Event, options: ValidationOptions): void {
  const field = readField(event);
  if (field === null || !isTextEntry(field) || !isErrorShown(field)) {
    return;
  }
  refreshField(field, options);
  refreshDependents(field, options);
}

export function handleFieldBlur(event: Event, options: ValidationOptions): void {
  const field = readField(event);
  if (field === null || !isTextEntry(field)) {
    return;
  }
  refreshField(field, options);
  refreshDependents(field, options);
}

export function handleFieldChange(event: Event, options: ValidationOptions): void {
  const field = readField(event);
  if (field === null || !isChoice(field)) {
    return;
  }
  refreshField(field, options);
  refreshDependents(field, options);
}

export function handleSubmit(event: Event, options: ValidationOptions): void {
  event.preventDefault();
  if (!(event.currentTarget instanceof HTMLFormElement)) {
    return;
  }
  const form = event.currentTarget;
  const valid = validateForm(
    form,
    options.rules,
    options.getContext(),
    options.summary,
  );
  if (!valid) {
    options.onInvalid?.();
    return;
  }
  options.onValid(form);
}

export function handleReset(event: Event, options: ValidationOptions): void {
  if (!(event.currentTarget instanceof HTMLFormElement)) {
    return;
  }
  const form = event.currentTarget;
  if (options.restore !== undefined) {
    event.preventDefault();
    options.restore();
    clearFormMessages(form, options.summary);
    options.onReset?.();
    return;
  }
  window.setTimeout(() => {
    clearFormMessages(form, options.summary);
    options.onReset?.();
  }, 0);
}