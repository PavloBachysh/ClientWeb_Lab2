import { formatCategory } from "./format.js";
import { SITE_URL } from "./page-meta.js";
export function createItemJsonLd(item) {
    const common = {
        "@context": "https://schema.org",
        name: item.title,
        description: item.plot,
        image: new URL(item.image, `${SITE_URL}/`).href,
        url: `${SITE_URL}/details.html?id=${encodeURIComponent(item.id)}`,
        genre: formatCategory(item.category),
        datePublished: String(item.year),
    };
    if (item.type === "film") {
        return { ...common, "@type": "Movie", duration: `PT${item.duration}M` };
    }
    return {
        ...common,
        "@type": "TVSeries",
        numberOfSeasons: item.seasons.length,
        numberOfEpisodes: item.seasons.reduce((sum, season) => sum + season.episodesCount, 0),
    };
}
export function applyItemJsonLd(item) {
    document.getElementById("item-jsonld")?.remove();
    if (item === null) {
        return;
    }
    const script = document.createElement("script");
    script.id = "item-jsonld";
    script.type = "application/ld+json";
    script.textContent = JSON.stringify(createItemJsonLd(item));
    document.head.append(script);
}
//# sourceMappingURL=structured-data.js.map