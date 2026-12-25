export function setPending(form, status, pending, message) {
    for (const button of form.querySelectorAll("button")) {
        button.disabled = pending;
    }
    if (pending) {
        form.setAttribute("aria-busy", "true");
    }
    else {
        form.removeAttribute("aria-busy");
    }
    status.textContent = message;
}
export function isPending(form) {
    return form.getAttribute("aria-busy") === "true";
}
//# sourceMappingURL=form-state.js.map