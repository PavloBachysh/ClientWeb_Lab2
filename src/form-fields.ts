export type FormField =
  | HTMLInputElement
  | HTMLSelectElement
  | HTMLTextAreaElement;

export function isFormField(element: Element): element is FormField {
  return element instanceof HTMLInputElement
    || element instanceof HTMLSelectElement
    || element instanceof HTMLTextAreaElement;
}

export function getFields(form: HTMLFormElement): FormField[] {
  return Array.from(form.elements).filter(isFormField);
}