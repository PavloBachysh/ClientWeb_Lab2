import { delay } from "./delay.js";
import { HttpError, isTimeoutError, NetworkError } from "./errors.js";

export interface RetryOptions {
  attempts: number;
  baseDelayMs: number;
  signal?: AbortSignal;
  random?: () => number;
}

export function isRetryable(error: unknown, signal?: AbortSignal): boolean {
  if (signal?.aborted) {
    return false;
  }
  if (error instanceof NetworkError) {
    return true;
  }
  if (error instanceof HttpError) {
    return error.status >= 500 || error.status === 429;
  }
  return isTimeoutError(error);
}

export function backoffDelay(
  attempt: number,
  baseDelayMs: number,
  random: () => number = Math.random,
): number {
  const exponential = baseDelayMs * 2 ** (attempt - 1);
  return Math.round(exponential / 2 + random() * (exponential / 2));
}

export async function retry<T>(
  operation: (attempt: number) => Promise<T>,
  options: RetryOptions,
): Promise<T> {
  for (let attempt = 1; ; attempt += 1) {
    try {
      return await operation(attempt);
    } catch (error) {
      if (attempt >= options.attempts || !isRetryable(error, options.signal)) {
        throw error;
      }
      const pause = backoffDelay(attempt, options.baseDelayMs, options.random);
      await delay(pause, options.signal);
    }
  }
}