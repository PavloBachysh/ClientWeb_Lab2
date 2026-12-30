import type { Item } from "./types/item.js";

export const SITE_URL = "https://pavlobachysh.github.io/ClientWeb_Lab2";

export function updatePageMeta(item: Item | null): void {
  if (item === null) {
    document.title = "Фільм не знайдено — Фільми";
    return;
  }

  const title = `${item.title} — Фільми`;
  const description = `${item.title} (${item.year}). ${item.plot}`;
  const url = `${SITE_URL}/details.html?id=${encodeURIComponent(item.id)}`;

  document.title = title;
  setContent('meta[name="description"]', description);
  setContent('meta[property="og:title"]', title);
  setContent('meta[property="og:description"]', description);
  setContent('meta[property="og:url"]', url);

  const canonical = document.querySelector('link[rel="canonical"]');
  if (canonical instanceof HTMLLinkElement) {
    canonical.href = url;
  }
}

function setContent(selector: string, content: string): void {
  const meta = document.querySelector(selector);
  if (meta instanceof HTMLMetaElement) {
    meta.content = content;
  }
}