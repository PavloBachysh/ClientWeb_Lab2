import { normalize } from "./collection.js";
import { API_BASE_URL } from "./config.js";
import {
  HttpError,
  isAbortError,
  NetworkError,
  NotFoundError,
  ParseError,
} from "./errors.js";
import type { MenuService } from "./menu-service.js";
import {
  isMenuItem,
  isReview,
  isSeason,
  parseList,
  parseOne,
} from "./parse.js";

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

export async function requestText(
  fetchFn: FetchFn,
  url: URL,
  signal?: AbortSignal,
): Promise<string> {
  let response: Response;
  try {
    response = await fetchFn(url, {
      headers: { Accept: "application/json" },
      signal,
    });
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

export function createHttpService(
  baseUrl: string = API_BASE_URL,
  fetchFn: FetchFn = fetch,
): MenuService {
  async function getList<T>(
    path: string,
    params: Record<string, string>,
    isElement: (value: unknown) => value is T,
    signal?: AbortSignal,
  ): Promise<T[]> {
    const url = buildUrl(baseUrl, path, params);
    const text = await requestText(fetchFn, url, signal);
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
        text = await requestText(fetchFn, url, signal);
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
  };
}