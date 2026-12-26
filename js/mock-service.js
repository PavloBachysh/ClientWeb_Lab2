import { applyFilters, matchesQuery } from "./collection.js";
import { items } from "./data.js";
import { delay } from "./delay.js";
import { NotFoundError, ParseError, ServiceError } from "./errors.js";
import { isMenuItem, isReview, isSeason, parseList, parseOne, parsePageResponse, } from "./parse.js";
import { reviews } from "./reviews-data.js";
import { paginate } from "./paginate.js";
import { PER_PAGE } from "./types/catalog-query.js";
export const DEFAULT_MOCK_OPTIONS = {
    minDelayMs: 300,
    maxDelayMs: 1200,
    failureRate: 0,
    random: Math.random,
};
export function readMockOptions(search) {
    const params = new URLSearchParams(search);
    let { minDelayMs, maxDelayMs, failureRate } = DEFAULT_MOCK_OPTIONS;
    const delayRaw = params.get("delay");
    if (delayRaw !== null && delayRaw.trim() !== "") {
        const delayMs = Number(delayRaw);
        if (Number.isFinite(delayMs) && delayMs >= 0) {
            minDelayMs = delayMs;
            maxDelayMs = delayMs;
        }
    }
    const rateRaw = params.get("failureRate");
    if (rateRaw !== null && rateRaw.trim() !== "") {
        const rate = Number(rateRaw);
        if (Number.isFinite(rate) && rate >= 0 && rate <= 1) {
            failureRate = rate;
        }
    }
    return { minDelayMs, maxDelayMs, failureRate, random: Math.random };
}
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
    let catalog = items;
    let reviewStore = reviews;
    const createId = options.createId ?? (() => crypto.randomUUID());
    return {
        async getItems(signal) {
            return parseList(await respond(catalog, options, signal), isMenuItem);
        },
        async getItem(id, signal) {
            const found = catalog.find((item) => item.id === id) ?? null;
            const item = parseOne(await respond(found, options, signal), isMenuItem);
            if (item === null) {
                throw new NotFoundError(id);
            }
            return item;
        },
        async getItemsByCategory(category, signal) {
            const body = catalog.filter((item) => item.category === category);
            return parseList(await respond(body, options, signal), isMenuItem);
        },
        async searchItems(query, signal) {
            const body = catalog.filter((item) => matchesQuery(item, query));
            return parseList(await respond(body, options, signal), isMenuItem);
        },
        async getReviews(itemId, signal) {
            const body = reviewStore.filter((review) => review.itemId === itemId);
            return parseList(await respond(body, options, signal), isReview);
        },
        async getSeasons(itemId, signal) {
            const found = catalog.find((item) => item.id === itemId);
            const body = found?.type === "series" ? found.seasons : [];
            return parseList(await respond(body, options, signal), isSeason);
        },
        async getPage(query, signal) {
            const ofType = catalog.filter((item) => query.type === "all" || item.type === query.type);
            const page = paginate(applyFilters(ofType, query), query.page, PER_PAGE);
            const body = {
                first: 1,
                prev: page.page > 1 ? page.page - 1 : null,
                pages: page.pages,
                items: page.total,
                data: page.data,
            };
            const parsed = parsePageResponse(await respond(body, options, signal));
            if (parsed === null) {
                throw new ParseError();
            }
            return parsed;
        },
        async createItem(item, signal) {
            const created = { ...item, id: createId() };
            const saved = parseOne(await respond(created, options, signal), isMenuItem);
            if (saved === null) {
                throw new ParseError();
            }
            catalog = [...catalog, saved];
            return saved;
        },
        async updateItem(id, patch, signal) {
            const found = catalog.find((item) => item.id === id);
            const merged = found === undefined ? null : { ...found, ...patch };
            const saved = parseOne(await respond(merged, options, signal), isMenuItem);
            if (found === undefined) {
                throw new NotFoundError(id);
            }
            if (saved === null) {
                throw new ParseError();
            }
            catalog = catalog.map((item) => (item.id === id ? saved : item));
            return saved;
        },
        async deleteItem(id, signal) {
            const found = catalog.find((item) => item.id === id) ?? null;
            await respond(found, options, signal);
            if (found === null) {
                throw new NotFoundError(id);
            }
            catalog = catalog.filter((item) => item.id !== id);
            reviewStore = reviewStore.filter((review) => review.itemId !== id);
        },
    };
}
//# sourceMappingURL=mock-service.js.map