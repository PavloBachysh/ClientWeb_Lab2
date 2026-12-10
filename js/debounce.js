export function debounce(callback, delayMs) {
    let timerId;
    return (...args) => {
        clearTimeout(timerId);
        timerId = setTimeout(() => {
            callback(...args);
        }, delayMs);
    };
}
//# sourceMappingURL=debounce.js.map