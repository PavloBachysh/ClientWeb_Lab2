export function debounce<Args extends unknown[]>(
  callback: (...args: Args) => void,
  delayMs: number
): (...args: Args) => void {
  let timerId: ReturnType<typeof setTimeout> | undefined;
  return (...args: Args): void => {
    clearTimeout(timerId);
    timerId = setTimeout(() => {
      callback(...args);
    }, delayMs);
  };
}