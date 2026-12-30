import { readItemId, renderDetails } from "./details.js";
import { loadDetails } from "./details-loader.js";
import { requireElement } from "./dom.js";
import { NotFoundError } from "./errors.js";
import { readDataSource } from "./config.js";
import { createService } from "./create-service.js";
import { readMockOptions } from "./mock-service.js";
import { readNotice, showNotice, stripNotice } from "./notice.js";
import { describeError } from "./load-state.js";
const startedAt = performance.now();
const container = requireElement("#film article.item", HTMLElement);
const crumb = requireElement(".breadcrumbs__list li:last-child [aria-current='page']", HTMLElement);
const review = requireElement("#item-review", HTMLElement);
const status = requireElement("#details-status", HTMLElement);
const notice = requireElement("#notice", HTMLElement);
const template = requireElement("#card-template", HTMLTemplateElement);
const pendingNotice = readNotice(new URLSearchParams(window.location.search));
if (pendingNotice !== null) {
    showNotice(notice, pendingNotice);
}
stripNotice();
const service = createService(readDataSource(new URL(window.location.href)), readMockOptions(window.location.search));
function show(state) {
    renderDetails(container, crumb, review, state, template, () => {
        void showDetails();
    });
}
async function showDetails() {
    const id = readItemId(window.location.search);
    if (id === null) {
        show({ status: "not-found" });
        return;
    }
    status.textContent = "Завантаження…";
    container.setAttribute("aria-busy", "true");
    const heading = document.createElement("h1");
    heading.id = "item-title";
    heading.textContent = "Фільм";
    container.replaceChildren(heading);
    review.hidden = true;
    try {
        const data = await loadDetails(service, id);
        show({ status: "found", data });
    }
    catch (error) {
        if (error instanceof NotFoundError) {
            show({ status: "not-found" });
        }
        else {
            console.error(error);
            show({ status: "error", ...describeError(error) });
        }
    }
    finally {
        status.textContent = "";
        container.removeAttribute("aria-busy");
        console.log(`Сторінку деталей завантажено за ${Math.round(performance.now() - startedAt)} мс`);
    }
}
void showDetails();
//# sourceMappingURL=details-page.js.map