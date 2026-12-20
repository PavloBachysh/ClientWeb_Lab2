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