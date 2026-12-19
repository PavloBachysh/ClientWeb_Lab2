export function createLatestRequest() {
    let controller = null;
    return () => {
        controller?.abort();
        controller = new AbortController();
        return controller.signal;
    };
}
export function withTimeout(signal, ms) {
    return AbortSignal.any([signal, AbortSignal.timeout(ms)]);
}
//# sourceMappingURL=latest-request.js.map