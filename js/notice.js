export const NOTICES = {
    created: "Позицію додано",
    deleted: "Позицію видалено",
};
function isNotice(value) {
    return Object.keys(NOTICES).some((key) => key === value);
}
export function readNotice(params) {
    const value = params.get("notice");
    return value !== null && isNotice(value) ? value : null;
}
export function showNotice(element, notice) {
    element.textContent = NOTICES[notice];
    element.hidden = false;
}
export function stripNotice() {
    const params = new URLSearchParams(window.location.search);
    if (!params.has("notice")) {
        return;
    }
    params.delete("notice");
    const text = params.toString();
    const address = `${window.location.pathname}${text === "" ? "" : `?${text}`}${window.location.hash}`;
    history.replaceState(null, "", address);
}
//# sourceMappingURL=notice.js.map