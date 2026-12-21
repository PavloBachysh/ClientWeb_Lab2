import { HttpError, isTimeoutError, NetworkError, NotFoundError, ParseError, } from "./errors.js";
export function describeError(error) {
    if (error instanceof NotFoundError) {
        return { message: "Позицію не знайдено", canRetry: false };
    }
    if (error instanceof NetworkError) {
        return {
            message: "Немає з’єднання із сервером. Перевірте мережу.",
            canRetry: true,
        };
    }
    if (isTimeoutError(error)) {
        return { message: "Сервер не відповідає.", canRetry: true };
    }
    if (error instanceof HttpError && error.status >= 500) {
        return { message: "Сервер тимчасово недоступний.", canRetry: true };
    }
    if (error instanceof ParseError) {
        return { message: "Сервер повернув некоректні дані.", canRetry: false };
    }
    return { message: "Не вдалося завантажити дані.", canRetry: true };
}
export function toListState(items) {
    return items.length === 0
        ? { status: "empty" }
        : { status: "success", data: items };
}
//# sourceMappingURL=load-state.js.map