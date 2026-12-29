export const IMAGE_WIDTHS = [320, 480, 640, 960];
export const CARD_SIZES = "(width >= 64rem) 20rem, (width >= 40rem) 45vw, 100vw";
export function buildImagePath(id, width) {
    return `images/${encodeURIComponent(id)}-${width}.webp`;
}
export function buildSrcset(id, widths) {
    return widths
        .map((width) => `${buildImagePath(id, width)} ${width}w`)
        .join(", ");
}
export const POSTER_WIDTHS = [480, 720];
export const WIDE_WIDTHS = [960, 1440];
export const WIDE_MEDIA = "(width >= 40rem)";
export const WIDE_SIZES = "(width >= 64rem) 60vw, (width >= 40rem) 90vw, 100vw";
export const POSTER_SIZES = "100vw";
export function buildVariantPath(id, variant, width) {
    return `images/${encodeURIComponent(id)}-${variant}-${width}.webp`;
}
export function buildVariantSrcset(id, variant, widths) {
    return widths
        .map((width) => `${buildVariantPath(id, variant, width)} ${width}w`)
        .join(", ");
}
//# sourceMappingURL=images.js.map