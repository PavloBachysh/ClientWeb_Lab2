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
import { NotFoundError, ServiceError } from "./errors.js";
import { loadDetails } from "./details-loader.js";
import { createLatestRequest } from "./latest-request.js";
import { isMenuItem, parseList } from "./parse.js";
import { items } from "./data.js";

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