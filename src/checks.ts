import { formDataToItem } from "./form-data.js";
import type { ItemType } from "./types/item.js";
import {
  trimmedLength,
  validateNotInFuture,
  validateSeasonsByType,
  validateTitleUnique,
} from "./validators.js";
import { isCardAction } from "./actions.js";
import { DEFAULT_STATE, readFilterState } from "./filters.js";
import { parseOptionalNumber } from "./form-values.js";
import { isCategory, isSortKey } from "./guards.js";
import { createMockService, readMockOptions } from "./mock-service.js";
import type { MockOptions } from "./mock-service.js";
import { delay } from "./delay.js";
import {
  HttpError,
  NetworkError,
  NotFoundError,
  ParseError,
  ServiceError,
} from "./errors.js";
import { loadDetails } from "./details-loader.js";
import { createLatestRequest } from "./latest-request.js";
import { isMenuItem, parseList } from "./parse.js";
import { items } from "./data.js";
import { readDataSource } from "./config.js";
import {
  buildAddress,
  buildCatalogParams,
  readCatalogQuery,
  writeCatalogQuery,
} from "./catalog-query.js";
import { diffItem, EDITABLE_FIELDS, isEmptyPatch } from "./item-diff.js";
import { readNotice } from "./notice.js";
import { buildImagePath, buildSrcset, CARD_SIZES, IMAGE_WIDTHS } from "./images.js";
import { paginate } from "./paginate.js";
import { parsePageResponse } from "./parse.js";
import { DEFAULT_QUERY } from "./types/catalog-query.js";
import {
  buildSearchParams,
  buildUrl,
  createHttpService,
  type FetchFn,
} from "./http-service.js";
import { describeError, toListState } from "./load-state.js";
import { backoffDelay, isRetryable } from "./retry.js";

let totalChecks = 0;
let failedChecks = 0;

function check(condition: boolean, message: string): void {
  totalChecks += 1;
  if (!condition) {
    failedChecks += 1;
  }
  console.assert(condition, message);
}

const sampleItems: readonly ItemType[] = [
  {
    id: "m1",
    title: "Interstellar",
    image: "interstellar.jpg",
    imageAlt: "Постер Interstellar",
    type: "film",
    category: "fantasy",
    year: 2014,
    addedAt: "2026-11-29",
    plot: "Короткий сюжет",
    code: "INT-14",
    watched: true,
    fullDescription: null,
    rating: 0,
    duration: 169,
  },
  {
    id: "m2",
    title: "The Matrix",
    image: "the_matrix.jpg",
    imageAlt: "Постер The Matrix",
    type: "film",
    category: "fantasy",
    year: 1999,
    addedAt: "2026-11-29",
    plot: "Короткий сюжет",
    code: "MAT-99",
    watched: true,
    fullDescription: null,
    rating: 0,
    duration: 136,
  },
] as const;

const titleMin2 = trimmedLength(2, 80);

check(
  validateTitleUnique("  iNtErStElLaR   ", {
    items: sampleItems,
    currentId: null,
    today: "2026-12-02",
    category: "",
  }) !== "",
  "1. Дублікат за регістром і пробілами має повертати помилку",
);

check(
  validateTitleUnique("Interstellar", {
    items: sampleItems,
    currentId: "m1",
    today: "2026-12-02",
    category: "",
  }) === "",
  "2. Редагована позиція не має вважатися дублікатом самої себе",
);

check(
  validateTitleUnique("the matrix", {
    items: sampleItems,
    currentId: "m1",
    today: "2026-12-02",
    category: "",
  }) !== "",
  "3. Збіг з іншою позицією під час редагування має повертати помилку",
);

check(
  validateTitleUnique("Tenet", {
    items: sampleItems,
    currentId: null,
    today: "2026-12-02",
    category: "",
  }) === "",
  "4. Унікальна назва не має викликати помилку",
);

check(
  validateNotInFuture("2026-12-02", {
    items: sampleItems,
    currentId: null,
    today: "2026-12-02",
    category: "",
  }) === "",
  "5. Дата сьогодні має бути коректною",
);

check(
  validateNotInFuture("2026-12-03", {
    items: sampleItems,
    currentId: null,
    today: "2026-12-02",
    category: "",
  }) !== "",
  "6. Дата завтра має повертати помилку",
);

check(
  titleMin2("     ", {
    items: sampleItems,
    currentId: null,
    today: "2026-12-02",
    category: "",
  }) !== "",
  "7. Рядок лише з пробілів не має проходити перевірку довжини",
);

check(
  titleMin2("  Dune  ", {
    items: sampleItems,
    currentId: null,
    today: "2026-12-02",
    category: "",
  }) === "",
  "8. Коректний текст має проходити перевірку довжини",
);

check(
  validateSeasonsByType("3", {
    items: sampleItems,
    currentId: null,
    today: "2026-12-02",
    category: "",
    type: "series",
  }) === "",
  "9. Для серіалу непуста кількість сезонів має бути валідною",
);

check(
  validateSeasonsByType("", {
    items: sampleItems,
    currentId: null,
    today: "2026-12-02",
    category: "",
    type: "series",
  }) !== "",
  "10. Для серіалу порожня кількість сезонів має повертати помилку",
);

check(
  validateSeasonsByType("", {
    items: sampleItems,
    currentId: null,
    today: "2026-12-02",
    category: "",
    type: "film",
  }) === "",
  "11. Для фільму порожня кількість сезонів має бути валідною",
);

check(
  validateSeasonsByType("2", {
    items: sampleItems,
    currentId: null,
    today: "2026-12-02",
    category: "",
    type: "film",
  }) !== "",
  "12. Для фільму вказана кількість сезонів має повертати помилку",
);

const uncheckedFd = new FormData();
uncheckedFd.set("title", "Test Film");
uncheckedFd.set("type", "film");
uncheckedFd.set("category", "comedy");
uncheckedFd.set("year", "2020");
uncheckedFd.set("duration", "");
uncheckedFd.set("plot", "Короткий опис");
uncheckedFd.set("addedAt", "2026-12-02");
uncheckedFd.set("code", "TEST-01");

const emptyDuration = formDataToItem(uncheckedFd, { id: "m99" });
check(
  !emptyDuration.ok && emptyDuration.field === "duration",
  "13. Порожня тривалість фільму дає помилку поля duration",
);

uncheckedFd.set("duration", "90");
const withoutWatched = formDataToItem(uncheckedFd, { id: "m99" });
check(
  withoutWatched.ok && withoutWatched.item.watched === false,
  "14. Невідмічений watched перетворюється на false",
);

const checkedFd = new FormData();
checkedFd.set("title", "  Test Film 2  ");
checkedFd.set("type", "film");
checkedFd.set("category", "comedy");
checkedFd.set("year", "2022");
checkedFd.set("duration", "45");
checkedFd.set("plot", "Опис фільму");
checkedFd.set("addedAt", "2026-12-02");
checkedFd.set("code", "FILM-02");
checkedFd.set("watched", "true");

const withWatched = formDataToItem(checkedFd, { id: "m100" });
check(
  withWatched.ok &&
    withWatched.item.watched === true &&
    withWatched.item.type === "film" &&
    withWatched.item.duration === 45 &&
    withWatched.item.title === "Test Film 2",
  "15. watched, duration і title перетворюються коректно",
);

if (failedChecks === 0) {
  console.log(`Усі перевірки пройдено (${totalChecks}/${totalChecks})`);
} else {
  console.warn(`Провалено перевірок: ${failedChecks} з ${totalChecks}`);
}

// ЛР12
function toFormData(values: Record<string, string>): FormData {
  const data = new FormData();
  for (const [name, value] of Object.entries(values)) {
    data.set(name, value);
  }
  return data;
}

console.assert(isCategory("comedy"), "isCategory: коректне значення");
console.assert(!isCategory("Comedy"), "isCategory: інший регістр");
console.assert(!isCategory(""), "isCategory: порожній рядок");
console.assert(isSortKey(DEFAULT_STATE.sort), "isSortKey: коректне значення");
console.assert(!isCardAction(undefined), "isCardAction: undefined");

const forged = readFilterState(toFormData({ category: "hack", sort: "hack" }));
console.assert(
  forged.category === DEFAULT_STATE.category && forged.sort === DEFAULT_STATE.sort,
  "readFilterState: підроблені значення",
);
const empty = readFilterState(new FormData());
console.assert(
  empty.query === "" && empty.category === DEFAULT_STATE.category,
  "readFilterState: порожній FormData",
);

console.assert(parseOptionalNumber("") === null, "parseOptionalNumber: порожній");
console.assert(parseOptionalNumber("   ") === null, "parseOptionalNumber: пробіли");
console.assert(parseOptionalNumber("abc") === null, "parseOptionalNumber: не число");

const badCategory = formDataToItem(toFormData({ type: "film", category: "x" }));
console.assert(
  !badCategory.ok && badCategory.field === "category",
  "formDataToItem: некоректна категорія",
);

// ЛР13
async function captureError(promise: Promise<unknown>): Promise<unknown> {
  try {
    await promise;
    return null;
  } catch (error) {
    return error;
  }
}

function testOptions(overrides: Partial<MockOptions> = {}): MockOptions {
  return {
    minDelayMs: 10,
    maxDelayMs: 10,
    failureRate: 0,
    random: () => 0.5,
    ...overrides,
  };
}

async function checkDelay(): Promise<void> {
  const aborted = new AbortController();
  aborted.abort();
  const before = await captureError(delay(50, aborted.signal));
  console.assert(
    before instanceof DOMException && before.name === "AbortError",
    "delay: скасування до запуску",
  );

  const running = new AbortController();
  const pending = captureError(delay(500, running.signal));
  running.abort();
  const during = await pending;
  console.assert(
    during instanceof DOMException && during.name === "AbortError",
    "delay: скасування під час очікування",
  );

  const timeout = await captureError(delay(500, AbortSignal.timeout(20)));
  console.assert(
    timeout instanceof DOMException && timeout.name === "TimeoutError",
    "delay: AbortSignal.timeout дає TimeoutError",
  );
}

async function checkService(): Promise<void> {
  const service = createMockService(testOptions());
  const all = await service.getItems();
  console.assert(all.length === items.length, "сервіс повертає всі позиції");

  const missing = await captureError(service.getItem("x9"));
  console.assert(
    missing instanceof NotFoundError && missing.id === "x9",
    "getItem: NotFoundError з правильним id",
  );

  const failing = createMockService(testOptions({ failureRate: 1 }));
  const failure = await captureError(failing.getItems());
  console.assert(
    failure instanceof ServiceError && !(failure instanceof NotFoundError),
    "failureRate 1: ServiceError, але не NotFoundError",
  );
}

function checkParse(): void {
  const mixed = parseList(
    JSON.stringify([items[0], { id: 1 }, null, "x"]),
    isMenuItem,
  );
  console.assert(mixed.length === 1, "parseList відкидає некоректні елементи");
  console.assert(
    parseList('{"a":1}', isMenuItem).length === 0,
    "parseList: не-масив дає порожній масив",
  );
}

async function checkDetails(): Promise<void> {
  const base = createMockService(testOptions());
  const broken = {
    ...base,
    getReviews: (): Promise<never> => Promise.reject(new ServiceError("збій")),
  };
  const data = await loadDetails(broken, "m1");
  console.assert(data.reviews === null, "loadDetails: reviews null при збої");

  const missing = await captureError(loadDetails(base, "x9"));
  console.assert(
    missing instanceof NotFoundError,
    "loadDetails: NotFoundError для неіснуючої позиції",
  );
}

async function checkLatestRequest(): Promise<void> {
  const nextSignal = createLatestRequest();
  const first = nextSignal();
  const firstResult = captureError(delay(30, first));
  const second = nextSignal();
  const secondResult = captureError(delay(30, second));
  console.assert(
    (await firstResult) !== null && first.aborted,
    "createLatestRequest: перший запит скасовано",
  );
  console.assert(
    (await secondResult) === null && !second.aborted,
    "createLatestRequest: другий запит виконано",
  );
}

function checkOptions(): void {
  const valid = readMockOptions("?delay=100&failureRate=0.5");
  console.assert(
    valid.minDelayMs === 100 && valid.maxDelayMs === 100 && valid.failureRate === 0.5,
    "readMockOptions: коректні параметри",
  );
  const invalid = readMockOptions("?delay=abc&failureRate=2");
  console.assert(
    invalid.minDelayMs === 300 && invalid.maxDelayMs === 1200 && invalid.failureRate === 0,
    "readMockOptions: некоректні параметри ігноруються",
  );
}

async function checkTiming(): Promise<void> {
  const service = createMockService(testOptions({ minDelayMs: 100, maxDelayMs: 100 }));

  const sequentialStart = performance.now();
  await service.getItems();
  await service.getItems();
  await service.getItems();
  const sequential = performance.now() - sequentialStart;

  const parallelStart = performance.now();
  await Promise.all([service.getItems(), service.getItems(), service.getItems()]);
  const parallel = performance.now() - parallelStart;

  console.log(`Послідовно: ${Math.round(sequential)} мс`);
  console.log(`Паралельно: ${Math.round(parallel)} мс`);
  console.assert(
    parallel * 2 <= sequential,
    "паралельне виконання щонайменше вдвічі швидше",
  );
}

await checkDelay();
await checkService();
checkParse();
await checkDetails();
await checkLatestRequest();
checkOptions();
await checkTiming();
console.log("Асинхронні перевірки завершено");


// ЛР14
function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), { status });
}

function fakeFetch(
  responses: readonly (() => Response)[],
): { fetchFn: FetchFn; calls: () => number } {
  let count = 0;
  const fetchFn: FetchFn = async () => {
    const next = responses[Math.min(count, responses.length - 1)];
    count += 1;
    if (next === undefined) {
      throw new Error("Немає підготовленої відповіді");
    }
    return next();
  };
  return { fetchFn, calls: () => count };
}

const fastRetry = { baseDelayMs: 1, random: () => 0 };
const BASE = "http://localhost:3000/";

async function checkHttpService(): Promise<void> {
  const list = fakeFetch([() => jsonResponse(items)]);
  const loaded = await createHttpService(BASE, list.fetchFn, fastRetry).getItems();
  console.assert(loaded.length === items.length, "http: список позицій");

  const notFound = fakeFetch([() => jsonResponse({ error: "Not Found" }, 404)]);
  const missing = await captureError(
    createHttpService(BASE, notFound.fetchFn, fastRetry).getItem("x9"),
  );
  console.assert(
    missing instanceof NotFoundError && missing.id === "x9",
    "http: 404 дає NotFoundError з id",
  );
  console.assert(notFound.calls() === 1, "http: для 404 один виклик");

  const offline = createHttpService(
    BASE,
    () => Promise.reject(new TypeError("fetch failed")),
    { ...fastRetry },
  );
  const networkError = await captureError(offline.getItems());
  console.assert(
    networkError instanceof NetworkError && networkError.cause instanceof TypeError,
    "http: NetworkError з TypeError у cause",
  );

  const notJson = fakeFetch([() => new Response("<html>", { status: 200 })]);
  const parseError = await captureError(
    createHttpService(BASE, notJson.fetchFn, fastRetry).getItems(),
  );
  console.assert(parseError instanceof ParseError, "http: ParseError для не-JSON");

  const broken = fakeFetch([() => jsonResponse({ error: "boom" }, 500)]);
  const httpError = await captureError(
    createHttpService(BASE, broken.fetchFn, fastRetry).getItems(),
  );
  console.assert(
    httpError instanceof HttpError && httpError.status === 500,
    "http: HttpError зі статусом 500",
  );
  console.assert(broken.calls() === 3, "http: три виклики для постійної 500");

  const flaky = fakeFetch([() => jsonResponse({}, 503), () => jsonResponse(items)]);
  const recovered = await createHttpService(BASE, flaky.fetchFn, fastRetry).getItems();
  console.assert(
    recovered.length === items.length && flaky.calls() === 2,
    "http: повтор після 503 дає два виклики",
  );
}

function checkPureFunctions(): void {
  console.assert(backoffDelay(1, 500, () => 0) === 250, "backoffDelay: мінімум");
  console.assert(backoffDelay(1, 500, () => 1) === 500, "backoffDelay: максимум");
  console.assert(
    isRetryable(new HttpError(429, "/titles")) && !isRetryable(new HttpError(400, "/titles")),
    "isRetryable: 429 повторюється, 400 ні",
  );
  console.assert(
    buildUrl(BASE, `titles/${encodeURIComponent("a b")}`).pathname === "/titles/a%20b",
    "buildUrl: пробіл в ідентифікаторі",
  );
  console.assert(
    Object.keys(buildSearchParams("")).length === 0
      && Object.keys(buildSearchParams("   ")).length === 0,
    "buildSearchParams: порожній рядок і пробіли",
  );
  console.assert(
    (buildSearchParams("ТЕНЕТ")["_where"] ?? "").includes('"contains":"тенет"'),
    "buildSearchParams: нижній регістр",
  );
  console.assert(toListState([]).status === "empty", "toListState: порожній масив");
  console.assert(
    !describeError(new NotFoundError("x")).canRetry
      && describeError(new NetworkError()).canRetry,
    "describeError: NotFoundError без повтору, NetworkError з повтором",
  );
  console.assert(
    readDataSource(new URL("http://localhost:5500/")) === "api"
      && readDataSource(new URL("https://pavlobachysh.github.io/ClientWeb_Lab2/")) === "mock"
      && readDataSource(new URL("https://pavlobachysh.github.io/?source=api")) === "api",
    "readDataSource: localhost, GitHub Pages, параметр source",
  );
}

await checkHttpService();
checkPureFunctions();
console.log("Перевірки REST-клієнта завершено");



// ЛР15
interface RecordedCall {
  method: string;
  url: string;
  body: string | null;
  contentType: string | null;
}

function recordFetch(
  body: unknown,
  status = 200,
): { fetchFn: FetchFn; calls: RecordedCall[] } {
  const calls: RecordedCall[] = [];
  const fetchFn: FetchFn = async (input, init) => {
    const headers = new Headers(init?.headers);
    calls.push({
      method: init?.method ?? "GET",
      url: String(input),
      body: typeof init?.body === "string" ? init.body : null,
      contentType: headers.get("Content-Type"),
    });
    return new Response(JSON.stringify(body), { status });
  };
  return { fetchFn, calls };
}

function firstOf(list: readonly ItemType[]): ItemType {
  const first = list[0];
  if (first === undefined) {
    throw new Error("Немає даних для перевірок");
  }
  return first;
}

const firstItem = firstOf(items);
const { id: _unusedId, ...newItemDraft } = firstItem;

async function checkMutations(): Promise<void> {
  const created = recordFetch({ ...newItemDraft, id: "srv-1" }, 201);
  const createdItem = await createHttpService(BASE, created.fetchFn, fastRetry)
    .createItem(newItemDraft);
  const post = created.calls[0];
  console.assert(
    post?.method === "POST"
      && post.contentType === "application/json"
      && post.body !== null
      && !("id" in JSON.parse(post.body)),
    "createItem: POST з JSON і тілом без id",
  );
  console.assert(createdItem.id === "srv-1", "createItem: id із відповіді сервера");

  const patched = recordFetch({ ...firstItem, year: 1999 });
  await createHttpService(BASE, patched.fetchFn, fastRetry)
    .updateItem(firstItem.id, { year: 1999 });
  const patch = patched.calls[0];
  console.assert(
    patch?.method === "PATCH" && patch.body === '{"year":1999}',
    "updateItem: PATCH лише зі зміненим полем",
  );

  const removed = recordFetch(firstItem);
  await createHttpService(BASE, removed.fetchFn, fastRetry).deleteItem(firstItem.id);
  const del = removed.calls[0];
  console.assert(
    del?.method === "DELETE" && del.body === null && del.contentType === null,
    "deleteItem: DELETE без тіла",
  );

  const gone = recordFetch({ error: "Not Found" }, 404);
  const notFound = await captureError(
    createHttpService(BASE, gone.fetchFn, fastRetry).updateItem("x9", { year: 2000 }),
  );
  console.assert(
    notFound instanceof NotFoundError && gone.calls.length === 1,
    "updateItem: 404 дає NotFoundError без повторів",
  );

  const mock = createMockService(testOptions({ createId: () => "mock-1" }));
  const addedItem = await mock.createItem(newItemDraft);
  const total = (await mock.getItems()).length;
  const changed = await mock.updateItem("mock-1", { title: "Інша назва" });
  await mock.deleteItem("mock-1");
  console.assert(
    addedItem.id === "mock-1"
      && total === items.length + 1
      && changed.title === "Інша назва"
      && (await mock.getItems()).length === items.length,
    "імітація: створення, зміна й видалення",
  );
}

function checkCatalogState(): void {
  const invalid = readCatalogQuery(
    new URLSearchParams("category=juice&sort=random&page=-3&type=x"),
  );
  console.assert(
    invalid.category === "all"
      && invalid.sort === DEFAULT_QUERY.sort
      && invalid.page === 1
      && invalid.type === "all",
    "readCatalogQuery: некоректні значення замінюються",
  );
  console.assert(
    readCatalogQuery(new URLSearchParams("page=abc")).page === 1,
    "readCatalogQuery: нечислова сторінка",
  );
  console.assert(
    writeCatalogQuery(DEFAULT_QUERY) === "",
    "writeCatalogQuery: стан за замовчуванням дає порожній рядок",
  );
  console.assert(
    writeCatalogQuery({ ...DEFAULT_QUERY, category: "comedy", page: 2 })
      === "?category=comedy&page=2",
    "writeCatalogQuery: лише не типові значення",
  );
  console.assert(
    buildAddress("?source=mock&page=3", { ...DEFAULT_QUERY, sort: "rating-desc" })
      === "?source=mock&sort=rating-desc",
    "buildAddress: зберігає чужі параметри й замінює свої",
  );

  const withSearch = buildCatalogParams(
    { ...DEFAULT_QUERY, category: "comedy", query: " Шрек " },
    6,
  );
  const where = withSearch["_where"] ?? "";
  console.assert(
    where.includes('"category":{"eq":"comedy"}') && where.includes('"contains":"шрек"'),
    "buildCatalogParams: категорія й пошук в одному _where",
  );
  console.assert(
    !("_where" in buildCatalogParams(DEFAULT_QUERY, 6)),
    "buildCatalogParams: без умов немає _where",
  );

  const outOfRange = paginate([1, 2, 3, 4, 5, 6, 7], 9, 6);
  console.assert(
    outOfRange.page === 2 && outOfRange.data.length === 1,
    "paginate: сторінка за межами замінюється останньою",
  );
  const emptyPage = paginate([], 3, 6);
  console.assert(
    emptyPage.page === 1 && emptyPage.pages === 1 && emptyPage.total === 0,
    "paginate: порожній масив",
  );

  const response = JSON.stringify({
    first: 1,
    prev: 1,
    next: null,
    last: 2,
    pages: 2,
    items: 7,
    data: [items[0], { id: 1 }],
  });
  const parsed = parsePageResponse(response);
  console.assert(
    parsed !== null && parsed.page === 2 && parsed.total === 7 && parsed.data.length === 1,
    "parsePageResponse: номер сторінки, відкидання некоректних",
  );
  console.assert(parsePageResponse("[]") === null, "parsePageResponse: масив дає null");
}

function checkDiffAndNotice(): void {
  console.assert(
    isEmptyPatch(diffItem(firstItem, { ...firstItem })),
    "diffItem: без змін порожній патч",
  );
  const onlyTitle = diffItem(firstItem, { ...firstItem, title: "Нова назва" });
  console.assert(
    JSON.stringify(onlyTitle) === '{"title":"Нова назва"}',
    "diffItem: лише змінене поле",
  );
  const itemKeys: readonly string[] = Object.keys(firstItem);
  const skipped = ["id", "type", "rating", "duration", "seasons"];
  console.assert(
    itemKeys.every(
      (key) => skipped.includes(key) || EDITABLE_FIELDS.some((field) => field === key),
    ),
    "EDITABLE_FIELDS містить усі редаговані поля",
  );
  const series = items.find((item) => item.type === "series");
  if (series !== undefined) {
    const asFilm: ItemType = { ...series, type: "film", duration: 90 };
    const switched = diffItem(series, asFilm);
    console.assert(
      switched.type === "film" && switched.duration === 90
        && JSON.stringify(switched.seasons) === "[]",
      "diffItem: серіал у фільм дає type, duration і seasons: []",
    );
  }
  console.assert(
    readNotice(new URLSearchParams("notice=created")) === "created"
      && readNotice(new URLSearchParams("notice=<script>")) === null
      && readNotice(new URLSearchParams("")) === null,
    "readNotice: відомий ключ і сторонній текст",
  );
}

await checkMutations();
checkCatalogState();
checkDiffAndNotice();
console.log("Перевірки CRUD завершено");


// ЛР16
console.assert(
  buildImagePath("a b", 320) === "images/a%20b-320.webp",
  "buildImagePath: ідентифікатор із пробілом кодується",
);
console.assert(
  buildSrcset("m1", [320, 480]) === "images/m1-320.webp 320w, images/m1-480.webp 480w",
  "buildSrcset: порядок і формат",
);
console.assert(buildSrcset("m1", []) === "", "buildSrcset: порожній перелік ширин");
console.assert(
  CARD_SIZES === "(width >= 64rem) 20rem, (width >= 40rem) 45vw, 100vw",
  "CARD_SIZES: значення не змінилося випадково",
);
console.assert(
  IMAGE_WIDTHS.join(",") === "320,480,640,960",
  "IMAGE_WIDTHS: набір ширин",
);
console.log("Перевірки зображень завершено");