export const NOTICES = {
  created: "Позицію додано",
  deleted: "Позицію видалено",
} as const;

export type Notice = keyof typeof NOTICES;

function isNotice(value: string): value is Notice {
  return Object.keys(NOTICES).some((key) => key === value);
}

export function readNotice(params: URLSearchParams): Notice | null {
  const value = params.get("notice");
  return value !== null && isNotice(value) ? value : null;
}

export function showNotice(element: HTMLElement, notice: Notice): void {
  element.textContent = NOTICES[notice];
  element.hidden = false;
}

export function stripNotice(): void {
  const params = new URLSearchParams(window.location.search);
  if (!params.has("notice")) {
    return;
  }
  params.delete("notice");
  const text = params.toString();
  const address = `${window.location.pathname}${text === "" ? "" : `?${text}`}${window.location.hash}`;
  history.replaceState(null, "", address);
}