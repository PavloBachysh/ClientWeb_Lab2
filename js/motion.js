export function prefersReducedMotion() {
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}
export function canUseViewTransitions() {
    return typeof document.startViewTransition === "function" && !prefersReducedMotion();
}
export async function updateWithTransition(update) {
    if (!canUseViewTransitions()) {
        update();
        return;
    }
    const transition = document.startViewTransition(update);
    await transition.finished;
}
export function setTransitionName(image, id) {
    image.style.viewTransitionName = `item-${CSS.escape(id)}`;
}
//# sourceMappingURL=motion.js.map