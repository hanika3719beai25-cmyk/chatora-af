export class HttpError extends Error {
  constructor(message, { status = 0 } = {}) {
    super(message);
    this.name = 'HttpError';
    this.status = status;
  }
}

const abortError = () => new DOMException('Aborted', 'AbortError');

const sleep = (ms, signal) =>
  new Promise((resolve, reject) => {
    if (signal?.aborted) return reject(abortError());
    const timer = setTimeout(resolve, ms);
    signal?.addEventListener('abort', () => {
      clearTimeout(timer);
      reject(abortError());
    }, { once: true });
  });

// fetch + JSON with a timeout, exponential-backoff retries (network errors, 5xx, 429)
// and clear error messages. A caller-supplied `signal` cancels everything immediately.
export async function fetchJSON(url, { retries = 2, retryDelay = 400, timeout = 8000, signal, ...init } = {}) {
  for (let attempt = 0; ; attempt += 1) {
    if (signal?.aborted) throw abortError();
    const controller = new AbortController();
    const relayAbort = () => controller.abort();
    signal?.addEventListener('abort', relayAbort, { once: true });
    const timer = setTimeout(() => controller.abort(), timeout);
    try {
      const response = await fetch(url, { ...init, signal: controller.signal });
      if (!response.ok) throw new HttpError(`Request failed (HTTP ${response.status})`, { status: response.status });
      return await response.json();
    } catch (err) {
      if (signal?.aborted) throw err; // the caller gave up - never retry
      const error =
        err instanceof HttpError ? err : new HttpError(err.name === 'AbortError' ? 'The request timed out' : 'Network error - check your connection');
      const retryable = error.status === 0 || error.status >= 500 || error.status === 429;
      if (!retryable || attempt >= retries) throw error;
      await sleep(retryDelay * 2 ** attempt, signal);
    } finally {
      clearTimeout(timer);
      signal?.removeEventListener('abort', relayAbort);
    }
  }
}
