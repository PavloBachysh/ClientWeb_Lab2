import { API_BASE_URL, type DataSource } from "./config.js";
import { createHttpService } from "./http-service.js";
import type { MenuService } from "./menu-service.js";
import {
  createMockService,
  DEFAULT_MOCK_OPTIONS,
  type MockOptions,
} from "./mock-service.js";

export function createService(
  source: DataSource,
  mockOptions: MockOptions = DEFAULT_MOCK_OPTIONS,
): MenuService {
  switch (source) {
    case "api":
      return createHttpService(API_BASE_URL);
    case "mock":
      return createMockService(mockOptions);
    default: {
      const unreachable: never = source;
      throw new Error(`Невідоме джерело даних ${String(unreachable)}`);
    }
  }
}