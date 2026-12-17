import { lookupItem, items } from "./data.js";
import { readItemId, renderDetails } from "./details.js";
import { requireElement } from "./dom.js";
const container = requireElement("#film article.item", HTMLElement);
const crumb = requireElement(".breadcrumbs__list li:last-child [aria-current='page']", HTMLElement);
const review = requireElement("#item-review", HTMLElement);
renderDetails(container, crumb, review, lookupItem(items, readItemId(window.location.search)));
//# sourceMappingURL=details-page.js.map