import { matchesQuery } from "./collection.js";
import { items } from "./data.js";
import { delay } from "./delay.js";
import { NotFoundError, ServiceError } from "./errors.js";
import type { MenuService } from "./menu-service.js";
import { isMenuItem, isReview, isSeason, parseList, parseOne } from "./parse.js";
import { reviews } from "./reviews-data.js";

export interface MockOptions {
  minDelayMs: number;
  maxDelayMs: number;
  failureRate: number;
  random: () => number;
}

export const DEFAULT_MOCK_OPTIONS: MockOptions = {
  minDelayMs: 300,
  maxDelayMs: 1200,
  failureRate: 0,
  random: Math.random,
};

export function readMockOptions(search: string): MockOptions {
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

function pickDelay(options: MockOptions): number {
  const span = options.maxDelayMs - options.minDelayMs;
  return options.minDelayMs + Math.floor(options.random() * (span + 1));
}

async function respond(
  body: unknown,
  options: MockOptions,
  signal?: AbortSignal,
): Promise<string> {
  await delay(pickDelay(options), signal);
  if (options.random() < options.failureRate) {
    throw new ServiceError("Сервіс тимчасово недоступний");
  }
  return JSON.stringify(body);
}

export function createMockService(
  options: MockOptions = DEFAULT_MOCK_OPTIONS,
): MenuService {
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
    getPage() {
      return Promise.reject(new Error("Не реалізовано"));
    },
    createItem() {
      return Promise.reject(new Error("Не реалізовано"));
    },
    updateItem() {
      return Promise.reject(new Error("Не реалізовано"));
    },
    deleteItem() {
      return Promise.reject(new Error("Не реалізовано"));
    },
  };

  


}