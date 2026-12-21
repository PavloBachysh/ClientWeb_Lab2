import { API_BASE_URL } from "./config.js";
import { createHttpService } from "./http-service.js";
import { createMockService, DEFAULT_MOCK_OPTIONS, } from "./mock-service.js";
export function createService(source, mockOptions = DEFAULT_MOCK_OPTIONS) {
    switch (source) {
        case "api":
            return createHttpService(API_BASE_URL);
        case "mock":
            return createMockService(mockOptions);
        default: {
            const unreachable = source;
            throw new Error(`Невідоме джерело даних ${String(unreachable)}`);
        }
    }
}
//# sourceMappingURL=create-service.js.map