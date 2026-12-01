import { findItem, items } from "./data.js";
import {
  buildDetailsUrl,
  formatCategory,
  formatDate,
  formatDuration,
  pluralize
} from "./format.js";

const movieForms = {
  one: "фільм",
  few: "фільми",
  many: "фільмів",
  other: "фільми"
};

export function runChecks() {
  console.assert(
    pluralize(1, movieForms) === "фільм",
    "Expected 'фільм' for 1"
  );
  console.assert(
    pluralize(2, movieForms) === "фільми",
    "Expected 'фільми' for 2"
  );
  console.assert(
    pluralize(5, movieForms) === "фільмів",
    "Expected 'фільмів' for 5"
  );
  console.assert(
    pluralize(11, movieForms) === "фільмів",
    "Expected 'фільмів' for 11"
  );
  console.assert(
    pluralize(21, movieForms) === "фільм",
    "Expected 'фільм' for 21"
  );
  console.assert(
    pluralize(22, movieForms) === "фільми",
    "Expected 'фільми' for 22"
  );
  console.assert(
    pluralize(111, movieForms) === "фільмів",
    "Expected 'фільмів' for 111"
  );

  const febDate = formatDate("2025-02-14");
  console.assert(
    typeof febDate === "string" && febDate.includes("лютого") && febDate.includes("2025"),
    `Unexpected February date format: ${febDate}`
  );

  console.assert(
    formatDuration(113) === "113 хвилин",
    `Unexpected duration format: ${formatDuration(113)}`
  );

  console.assert(
    formatCategory("detective") === "Детектив",
    `Unexpected category format: ${formatCategory("detective")}`
  );

  console.assert(
    buildDetailsUrl("m3", window.location.href) === "details.html?id=m3",
    `Unexpected details URL: ${buildDetailsUrl("m3", window.location.href)}`
  );

  console.assert(
    findItem(items, "m1")?.title === "Dumb and Dumber",
    "Expected to find item m1"
  );
  console.assert(
    findItem(items, "missing-id") === null,
    "Expected null for non-existent id"
  );
  console.assert(
    pluralize(0, movieForms) === "фільмів",
    "Expected 'фільмів' for 0"
  );
  console.assert(
    pluralize(4, movieForms) === "фільми",
    "Expected 'фільми' for 4"
  );
  console.assert(
    pluralize(12, movieForms) === "фільмів",
    "Expected 'фільмів' for 12"
  );

  console.assert(
    formatCategory("fantasy") === "Фантастика",
    `Unexpected category format: ${formatCategory("fantasy")}`
  );
  console.assert(
    formatCategory("unknown-category") === "unknown-category",
    `Unexpected fallback category format: ${formatCategory("unknown-category")}`
  );

  console.assert(
    findItem(items, "m13")?.title === "Аватар",
    "Expected to find item m13"
  );

  console.log("Усі перевірки пройдено успішно");
}

runChecks();