import { formatCategory, formatDuration } from "./format.js";

const DASH = "—";

export function renderStats(list, stats, byCategory) {
  const rows = [
    statRow("Кількість", String(stats.count)),
    statRow("Середня тривалість", stats.average === null ? DASH : formatDuration(stats.average)),
    statRow("Найнижча тривалість", stats.min === null ? DASH : formatDuration(stats.min)),
    statRow("Найвища тривалість", stats.max === null ? DASH : formatDuration(stats.max)),
    statRow("Переглянуто", String(stats.watched)),
    ...Object.entries(byCategory).map(([category, count]) => statRow(formatCategory(category), String(count)))
  ];
  list.replaceChildren(...rows);
}

function statRow(term, value) {
  const group = document.createElement("div");
  const name = document.createElement("dt");
  name.textContent = term;
  const amount = document.createElement("dd");
  amount.textContent = value;
  group.append(name, amount);
  return group;
}