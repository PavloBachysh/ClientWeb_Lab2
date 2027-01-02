export function prefersReducedMotion(): boolean {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function canUseViewTransitions(): boolean {
  return typeof document.startViewTransition === "function" && !prefersReducedMotion();
}

export async function updateWithTransition(update: () => void): Promise<void> {
  if (!canUseViewTransitions()) {
    update();
    return;
  }
  const transition = document.startViewTransition(update);
  await transition.finished;
}

export function setTransitionName(image: HTMLImageElement, id: string): void {
  image.style.viewTransitionName = `item-${CSS.escape(id)}`;
}