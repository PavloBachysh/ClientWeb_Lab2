import { findItem, items } from "./data.js";
import { readItemId, renderDetails } from "./details.js";
import { requireElement } from "./dom.js";
const container = requireElement(document, "#film article.item");
const crumb = requireElement(document, ".breadcrumbs__list li:last-child [aria-current='page']");
const review = requireElement(document, "#item-review");
renderDetails(container, crumb, review, findItem(items, readItemId(window.location.search)));
//# sourceMappingURL=details-page.js.map