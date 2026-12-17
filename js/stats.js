import { formatCategory, formatDuration } from "./format.js";
const DASH = "—";
function isCategoryKey(key, byCategory) {
    return Object.prototype.hasOwnProperty.call(byCategory, key);
}
export function renderStats(list, stats, byCategory) {
    const categoryRows = [];
    for (const [key, count] of Object.entries(byCategory)) {
        if (isCategoryKey(key, byCategory) && typeof count === "number") {
            categoryRows.push(statRow(formatCategory(key), String(count)));
        }
    }
    const rows = [
        statRow("Кількість", String(stats.count)),
        statRow("Середня тривалість", stats.average === null ? DASH : formatDuration(stats.average)),
        statRow("Сумарна тривалість", stats.total === null ? DASH : formatDuration(stats.total)),
        statRow("Переглянуто", String(stats.watched)),
        ...categoryRows,
    ];
    list.replaceChildren(...rows);
}
function statRow(term, value) {
    const group = document.createElement("div");
    group.className = "specs__pair";
    const name = document.createElement("dt");
    name.className = "specs__term";
    name.textContent = term;
    const amount = document.createElement("dd");
    amount.className = "specs__value";
    amount.textContent = value;
    group.append(name, amount);
    return group;
}
//# sourceMappingURL=stats.js.map