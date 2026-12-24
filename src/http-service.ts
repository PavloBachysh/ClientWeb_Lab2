import { buildCatalogParams } from "./catalog-query.js";
import { normalize } from "./collection.js";
import {
  API_BASE_URL,
  MAX_ATTEMPTS,
  REQUEST_TIMEOUT_MS,
  RETRY_BASE_DELAY_MS,
} from "./config.js";
import {
  HttpError,
  isAbortError,
  NetworkError,
  NotFoundError,
  ParseError,
} from "./errors.js";
import { withTimeout } from "./latest-request.js";
import type { MenuService } from "./menu-service.js";
import { PER_PAGE } from "./types/catalog-query.js";
import {
  isMenuItem,
  isReview,
  isSeason,
  parseList,
  parseOne,
  parsePageResponse,
} from "./parse.js";
import { retry } from "./retry.js";

export type FetchFn = typeof fetch;

export function buildUrl(
  baseUrl: string,
  path: string,
  params: Record<string, string> = {},
): URL {
  const url = new URL(path, baseUrl);
  for (const [name, value] of Object.entries(params)) {
    url.searchParams.set(name, value);
  }
  return url;
}

export function buildSearchParams(query: string): Record<string, string> {
  const needle = normalize(query);
  if (needle === "") {
    return {};
  }
  const where = {
    or: [
      { title: { contains: needle } },
      { plot: { contains: needle } },
    ],
  };
  return { _where: JSON.stringify(where) };
}

export type HttpMethod = "GET" | "POST" | "PATCH" | "DELETE";

export function createRequestInit(
  method: HttpMethod,
  body?: unknown,
  signal?: AbortSignal,
): RequestInit {
  const headers: Record<string, string> = { Accept: "application/json" };
  if (body === undefined) {
    return { method, headers, signal };
  }
  headers["Content-Type"] = "application/json";
  return { method, headers, body: JSON.stringify(body), signal };
}

export async function requestText(
  fetchFn: FetchFn,
  url: URL,
  init: RequestInit,
): Promise<string> {
  let response: Response;
  try {
    response = await fetchFn(url, init);
  } catch (error) {
    if (isAbortError(error)) {
      throw error;
    }
    throw new NetworkError({ cause: error });
  }
  if (!response.ok) {
    throw new HttpError(response.status, url.pathname);
  }
  return response.text();
}

function parseOrThrow<T>(parse: () => T): T {
  try {
    return parse();
  } catch (error) {
    throw new ParseError({ cause: error });
  }
}

export interface HttpServiceOptions {
  baseDelayMs?: number;
  timeoutMs?: number;
  random?: () => number;
}

export function createHttpService(
  baseUrl: string = API_BASE_URL,
  fetchFn: FetchFn = fetch,
  options: HttpServiceOptions = {},
): MenuService {
  const baseDelayMs = options.baseDelayMs ?? RETRY_BASE_DELAY_MS;
  const timeoutMs = options.timeoutMs ?? REQUEST_TIMEOUT_MS;

  function attemptSignal(signal?: AbortSignal): AbortSignal {
    return signal === undefined
      ? AbortSignal.timeout(timeoutMs)
      : withTimeout(signal, timeoutMs);
  }

  function send(
    method: HttpMethod,
    url: URL,
    body: unknown,
    signal?: AbortSignal,
  ): Promise<string> {
    return requestText(
      fetchFn,
      url,
      createRequestInit(method, body, attemptSignal(signal)),
    );
  }

  async function sendForItem(
    method: HttpMethod,
    id: string,
    body: unknown,
    params: Record<string, string>,
    signal?: AbortSignal,
  ): Promise<string> {
    const url = buildUrl(baseUrl, `titles/${encodeURIComponent(id)}`, params);
    try {
      return await send(method, url, body, signal);
    } catch (error) {
      if (error instanceof HttpError && error.status === 404) {
        throw new NotFoundError(id);
      }
      throw error;
    }
  }

  function fetchText(url: URL, signal?: AbortSignal): Promise<string> {
    return retry(
      () => requestText(
        fetchFn,
        url,
        createRequestInit("GET", undefined, attemptSignal(signal)),
      ),
      { attempts: MAX_ATTEMPTS, baseDelayMs, signal, random: options.random },
    );
  }

  async function getList<T>(
    path: string,
    params: Record<string, string>,
    isElement: (value: unknown) => value is T,
    signal?: AbortSignal,
  ): Promise<T[]> {
    const url = buildUrl(baseUrl, path, params);
    const text = await fetchText(url, signal);
    return parseOrThrow(() => parseList(text, isElement));
  }

  return {
    getItems(signal) {
      return getList("titles", {}, isMenuItem, signal);
    },
    async getItem(id, signal) {
      const url = buildUrl(baseUrl, `titles/${encodeURIComponent(id)}`);
      let text: string;
      try {
        text = await fetchText(url, signal);
      } catch (error) {
        if (error instanceof HttpError && error.status === 404) {
          throw new NotFoundError(id);
        }
        throw error;
      }
      const item = parseOrThrow(() => parseOne(text, isMenuItem));
      if (item === null) {
        throw new ParseError();
      }
      return item;
    },
    getItemsByCategory(category, signal) {
      return getList("titles", { category }, isMenuItem, signal);
    },
    searchItems(query, signal) {
      return getList("titles", buildSearchParams(query), isMenuItem, signal);
    },
    getReviews(itemId, signal) {
      return getList("reviews", { itemId }, isReview, signal);
    },
    getSeasons(itemId, signal) {
      return getList("seasons", { titleId: itemId }, isSeason, signal);
    },
    async getPage(query, signal) {
      const url = buildUrl(baseUrl, "titles", buildCatalogParams(query, PER_PAGE));
      const text = await fetchText(url, signal);
      const page = parseOrThrow(() => parsePageResponse(text));
      if (page === null) {
        throw new ParseError();
      }
      return page;
    },
    async createItem(item, signal) {
      const text = await send("POST", buildUrl(baseUrl, "titles"), item, signal);
      const created = parseOrThrow(() => parseOne(text, isMenuItem));
      if (created === null) {
        throw new ParseError();
      }
      return created;
    },
    async updateItem(id, patch, signal) {
      const text = await sendForItem("PATCH", id, patch, {}, signal);
      const updated = parseOrThrow(() => parseOne(text, isMenuItem));
      if (updated === null) {
        throw new ParseError();
      }
      return updated;
    },
    async deleteItem(id, signal) {
      await sendForItem("DELETE", id, undefined, { _dependent: "seasons" }, signal);
    },
  };
}