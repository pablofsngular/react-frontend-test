export const DEFAULT_API_BASE_URL = 'https://itx-frontend-test.onrender.com';
const DEFAULT_TIMEOUT_MS = 45_000;

export class ApiError extends Error {
  constructor(message, { status = 0, url = '', data = null, isTimeout = false } = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.url = url;
    this.data = data;
    this.isTimeout = isTimeout;
  }
}

function buildUrl(baseUrl, path) {
  const normalizedBase = String(baseUrl || DEFAULT_API_BASE_URL).replace(/\/+$/, '');
  const normalizedPath = String(path || '').startsWith('/') ? path : `/${path}`;
  return `${normalizedBase}${normalizedPath}`;
}

async function parseResponseBody(response) {
  const text = await response.text();
  if (!text) {
    return null;
  }

  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
}

export function createHttpClient({
  baseUrl = import.meta.env?.VITE_API_BASE_URL || DEFAULT_API_BASE_URL,
  fetchImpl = (...args) => globalThis.fetch(...args),
  timeoutMs = DEFAULT_TIMEOUT_MS,
} = {}) {
  async function request(path, { method = 'GET', body, headers = {}, signal } = {}) {
    const url = buildUrl(baseUrl, path);
    const controller = new AbortController();
    let timedOut = false;

    const onExternalAbort = () => controller.abort();
    if (signal) {
      if (signal.aborted) {
        controller.abort();
      } else {
        signal.addEventListener('abort', onExternalAbort, { once: true });
      }
    }

    const timeoutId = setTimeout(() => {
      timedOut = true;
      controller.abort();
    }, timeoutMs);

    try {
      const requestHeaders = {
        Accept: 'application/json',
        ...headers,
      };

      if (body !== undefined) {
        requestHeaders['Content-Type'] = 'application/json';
      }

      const response = await fetchImpl(url, {
        method,
        headers: requestHeaders,
        body: body !== undefined ? JSON.stringify(body) : undefined,
        signal: controller.signal,
      });

      const data = await parseResponseBody(response);

      if (!response.ok) {
        throw new ApiError(
          `Request failed with status ${response.status} (${method} ${path})`,
          {
            status: response.status,
            url,
            data,
          },
        );
      }

      return data;
    } catch (error) {
      if (error instanceof ApiError) {
        throw error;
      }

      if (timedOut) {
        throw new ApiError(
          'El servidor tardó demasiado en responder. Por favor, inténtalo de nuevo.',
          {
            status: 408,
            url,
            isTimeout: true,
          },
        );
      }

      throw error;
    } finally {
      clearTimeout(timeoutId);
      if (signal) {
        signal.removeEventListener('abort', onExternalAbort);
      }
    }
  }

  return {
    get(path, options) {
      return request(path, { ...options, method: 'GET' });
    },
    post(path, body, options) {
      return request(path, { ...options, method: 'POST', body });
    },
  };
}
