export function setPending(
  form: HTMLFormElement,
  status: HTMLElement,
  pending: boolean,
  message: string,
): void {
  for (const button of form.querySelectorAll("button")) {
    button.disabled = pending;
  }
  if (pending) {
    form.setAttribute("aria-busy", "true");
  } else {
    form.removeAttribute("aria-busy");
  }
  status.textContent = message;
}

export function isPending(form: HTMLFormElement): boolean {
  return form.getAttribute("aria-busy") === "true";
}