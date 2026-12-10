import { formDataToItem } from "./form-data.js";
import {
  trimmedLength,
  validateTitleUnique,
  validateNotInFuture,
  validateSeasonsByType
} from "./validators.js";

let totalChecks = 0;
let failedChecks = 0;

function check(condition, message) {
  totalChecks += 1;
  if (!condition) {
    failedChecks += 1;
  }
  console.assert(condition, message);
}

const sampleItems = [
  { id: "m1", title: "Interstellar" },
  { id: "m2", title: "The Matrix" }
];

const titleMin2 = trimmedLength(2, 80);

// 1. Назва, що відрізняється лише регістром і пробілами, вважається дублікатом
check(
  validateTitleUnique("  iNtErStElLaR   ", { items: sampleItems, currentId: null }) !== "",
  "1. Дублікат за регістром і пробілами має повертати помилку"
);

// 2. Позиція, що редагується, не вважається дублікатом сама себе
check(
  validateTitleUnique("Interstellar", { items: sampleItems, currentId: "m1" }) === "",
  "2. Редагована позиція не має вважатися дублікатом самої себе"
);

// 3. Збіг із чужою позицією під час редагування все ще є дублікатом
check(
  validateTitleUnique("the matrix", { items: sampleItems, currentId: "m1" }) !== "",
  "3. Збіг з іншою позицією під час редагування має повертати помилку"
);

// 4. Унікальна назва проходить перевірку
check(
  validateTitleUnique("Tenet", { items: sampleItems, currentId: null }) === "",
  "4. Унікальна назва не має викликати помилку"
);

// 5. Дата сьогодні коректна (з датою, переданою в контексті)
check(
  validateNotInFuture("2026-12-02", { today: "2026-12-02" }) === "",
  "5. Дата сьогодні має бути коректною"
);

// 6. Дата завтра некоректна (з датою, переданою в контексті)
check(
  validateNotInFuture("2026-12-03", { today: "2026-12-02" }) !== "",
  "6. Дата завтра має повертати помилку"
);

// 7. Текст із самих пробілів не проходить мінімальну довжину
check(
  titleMin2("     ") !== "",
  "7. Рядок лише з пробілів не має проходити перевірку довжини"
);

// 8. Коректний текст достатньої довжини проходить перевірку
check(
  titleMin2("  Dune  ") === "",
  "8. Коректний текст має проходити перевірку довжини"
);

// 9. Правило залежності: серіал із вказаними сезонами — коректна пара
check(
  validateSeasonsByType("3", { type: "series" }) === "",
  "9. Для серіалу непуста кількість сезонів має бути валідною"
);

// 10. Правило залежності: серіал без сезонів — некоректна пара
check(
  validateSeasonsByType("", { type: "series" }) !== "",
  "10. Для серіалу порожня кількість сезонів має повертати помилку"
);

// 11. Правило залежності: фільм без сезонів — коректна пара
check(
  validateSeasonsByType("", { type: "film" }) === "",
  "11. Для фільму порожня кількість сезонів має бути валідною"
);

// 12. Правило залежності: фільм із вказаними сезонами — некоректна пара
check(
  validateSeasonsByType("2", { type: "film" }) !== "",
  "12. Для фільму вказана кількість сезонів має повертати помилку"
);

// 13. Невідмічений прапорець перетворюється на false
const uncheckedFd = new FormData();
uncheckedFd.set("title", "Test Film");
uncheckedFd.set("type", "film");
uncheckedFd.set("year", "2020");
uncheckedFd.set("duration", "");
uncheckedFd.set("plot", "Короткий опис");
uncheckedFd.set("addedAt", "2026-12-02");
uncheckedFd.set("code", "TEST-01");

const itemWithoutWatched = formDataToItem(uncheckedFd, { id: "m99" });
check(
  itemWithoutWatched.watched === false,
  "13. Невідмічений чекбокс watched має перетворюватися на false"
);

// 14. Порожнє необов'язкове число перетворюється на null
check(
  itemWithoutWatched.duration === null,
  "14. Порожнє поле duration має перетворюватися на null"
);

// 15. Відмічений прапорець і заповнене число коректно переносяться в об'єкт
const checkedFd = new FormData();
checkedFd.set("title", "  Test Series  ");
checkedFd.set("type", "series");
checkedFd.set("year", "2022");
checkedFd.set("duration", "45");
checkedFd.set("plot", "Опис серіалу");
checkedFd.set("addedAt", "2026-12-02");
checkedFd.set("code", "SRIE-02");
checkedFd.set("watched", "true");

const itemWithWatched = formDataToItem(checkedFd, { id: "m100" });
check(
  itemWithWatched.watched === true &&
    itemWithWatched.duration === 45 &&
    itemWithWatched.title === "Test Series",
  "15. Відмічений watched, числове duration і нормалізований title мають бути коректними"
);

if (failedChecks === 0) {
  console.log(`Усі перевірки пройдено (${totalChecks}/${totalChecks})`);
} else {
  console.warn(`Провалено перевірок: ${failedChecks} з ${totalChecks}`);
}