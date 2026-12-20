export class ServiceError extends Error {
  constructor(message: string, options?: ErrorOptions) {
    super(message, options);
    this.name = "ServiceError";
  }
}

export class NotFoundError extends ServiceError {
  readonly id: string;

  constructor(id: string) {
    super(`Позицію «${id}» не знайдено`);
    this.name = "NotFoundError";
    this.id = id;
  }
}

export function isAbortError(error: unknown): boolean {
  return error instanceof DOMException
    && (error.name === "AbortError" || error.name === "TimeoutError");
}

export function isTimeoutError(error: unknown): boolean {
  return error instanceof DOMException && error.name === "TimeoutError";
}

export class HttpError extends ServiceError {
  readonly status: number;

  constructor(status: number, url: string) {
    super(`Сервер відповів ${status} на запит ${url}`);
    this.name = "HttpError";
    this.status = status;
  }
}

export class NetworkError extends ServiceError {
  constructor(options?: ErrorOptions) {
    super("Немає з’єднання із сервером", options);
    this.name = "NetworkError";
  }
}

export class ParseError extends ServiceError {
  constructor(options?: ErrorOptions) {
    super("Сервер повернув некоректні дані", options);
    this.name = "ParseError";
  }
}