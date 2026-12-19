import { matchesQuery } from "./collection.js";
import { items } from "./data.js";
import { delay } from "./delay.js";
import { NotFoundError, ServiceError } from "./errors.js";
import { isMenuItem, isReview, isSeason, parseList, parseOne } from "./parse.js";
import { reviews } from "./reviews-data.js";
export const DEFAULT_MOCK_OPTIONS = {
    minDelayMs: 300,
    maxDelayMs: 1200,
    failureRate: 0,
    random: Math.random,
};
function pickDelay(options) {
    const span = options.maxDelayMs - options.minDelayMs;
    return options.minDelayMs + Math.floor(options.random() * (span + 1));
}
async function respond(body, options, signal) {
    await delay(pickDelay(options), signal);
    if (options.random() < options.failureRate) {
        throw new ServiceError("Сервіс тимчасово недоступний");
    }
    return JSON.stringify(body);
}
export function createMockService(options = DEFAULT_MOCK_OPTIONS) {
    return {
        async getItems(signal) {
            return parseList(await respond(items, options, signal), isMenuItem);
        },
        async getItem(id, signal) {
            const found = items.find((item) => item.id === id) ?? null;
            const item = parseOne(await respond(found, options, signal), isMenuItem);
            if (item === null) {
                throw new NotFoundError(id);
            }
            return item;
        },
        async getItemsByCategory(category, signal) {
            const body = items.filter((item) => item.category === category);
            return parseList(await respond(body, options, signal), isMenuItem);
        },
        async searchItems(query, signal) {
            const body = items.filter((item) => matchesQuery(item, query));
            return parseList(await respond(body, options, signal), isMenuItem);
        },
        async getReviews(itemId, signal) {
            const body = reviews.filter((review) => review.itemId === itemId);
            return parseList(await respond(body, options, signal), isReview);
        },
        async getSeasons(itemId, signal) {
            const found = items.find((item) => item.id === itemId);
            const body = found?.type === "series" ? found.seasons : [];
            return parseList(await respond(body, options, signal), isSeason);
        },
    };
}
//# sourceMappingURL=mock-service.js.map