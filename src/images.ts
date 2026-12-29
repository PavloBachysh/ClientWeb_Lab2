export const IMAGE_WIDTHS = [320, 480, 640, 960] as const;

export const CARD_SIZES =
  "(width >= 64rem) 20rem, (width >= 40rem) 45vw, 100vw";

export function buildImagePath(id: string, width: number): string {
  return `images/${encodeURIComponent(id)}-${width}.webp`;
}

export function buildSrcset(id: string, widths: readonly number[]): string {
  return widths
    .map((width) => `${buildImagePath(id, width)} ${width}w`)
    .join(", ");
}