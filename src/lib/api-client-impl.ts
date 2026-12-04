export type BrixApiClientOptions = {
  baseUrl?: string;
  fetchImpl?: typeof fetch;
  getAuthToken?: () => string | null | Promise<string | null>;
  defaultHeaders?: HeadersInit;
  onUnauthorized?: () => void;
};

export type BrixApiRequestOptions = Omit<RequestInit, "body" | "headers"> & {
  headers?: HeadersInit;
  body?: unknown;
  query?: Record<string, string | number | boolean | null | undefined>;
  signal?: AbortSignal;
};

export class BrixApiError extends Error {
  readonly status: number;
  readonly statusText: string;
  readonly url: string;
  readonly method: string;
  readonly code?: string;
  readonly details?: unknown;
  readonly responseBody?: unknown;

  constructor(params: {
    message: string;
    status: number;
    statusText: string;
    url: string;
    method: string;
    code?: string;
    details?: unknown;
    responseBody?: unknown;
  }) {
    super(params.message);
    this.name = "BrixApiError";
    this.status = params.status;
    this.statusText = params.statusText;
    this.url = params.url;
    this.method = params.method;
    this.code = params.code;
    this.details = params.details;
    this.responseBody = params.responseBody;
  }
}

type BrixApiClient = {
  request<T = unknown>(path: string, options?: BrixApiRequestOptions): Promise<T>;
  get<T = unknown>(path: string, options?: Omit<BrixApiRequestOptions, "body" | "method">): Promise<T>;
  post<T = unknown>(path: string, body?: unknown, options?: Omit<BrixApiRequestOptions, "body" | "method">): Promise<T>;
  put<T = unknown>(path: string, body?: unknown, options?: Omit<BrixApiRequestOptions, "body" | "method">): Promise<T>;
  patch<T = unknown>(path: string, body?: unknown, options?: Omit<BrixApiRequestOptions, "body" | "method">): Promise<T>;
  delete<T = unknown>(path: string, options?: Omit<BrixApiRequestOptions, "body" | "method">): Promise<T>;
};

const isAbsoluteUrl = (value: string) => /^https?:\/\//i.test(value);

const joinUrl = (baseUrl: string, path: string) => {
  if (isAbsoluteUrl(path)) return path;
  const normalizedBase = baseUrl.replace(/\/+$/, "");
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  return `${normalizedBase}${normalizedPath}`;
};

const buildQueryString = (query?: BrixApiRequestOptions["query"]) => {
  if (!query) return "";
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(query)) {
    if (value === undefined || value === null) continue;
    params.set(key, String(value));
  }
  const qs = params.toString();
  return qs ? `?${qs}` : "";
};

const isJsonLike = (value: unknown) => {
  if (value === null) return true;
  if (typeof value !== "object") return false;
  if (value instanceof FormData) return false;
  if (value instanceof Blob) return false;
  if (value instanceof ArrayBuffer) return false;
  if (ArrayBuffer.isView(value)) return false;
  if (value instanceof URLSearchParams) return false;
  return true;
};

const safeParseJson = async (response: Response) => {
  const text = await response.text();
  if (!text) return null;
  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
};

const getErrorMessage = (status: number, statusText: string, body: unknown) => {
  if (body && typeof body === "object") {
    const maybeMessage = (body as { message?: unknown; error?: unknown; detail?: unknown }).message;
    if (typeof maybeMessage === "string" && maybeMessage.trim()) return maybeMessage;
    const maybeError = (body as { error?: unknown }).error;
    if (typeof maybeError === "string" && maybeError.trim()) return maybeError;
    const maybeDetail = (body as { detail?: unknown }).detail;
    if (typeof maybeDetail === "string" && maybeDetail.trim()) return maybeDetail;
  }
  return `Request failed with status ${status}${statusText ? ` ${statusText}` : ""}`;
};

export const createBrixApiClient = (options: BrixApiClientOptions = {}): BrixApiClient => {
  const baseUrl = options.baseUrl ?? (typeof process !== "undefined" ? process.env.NEXT_PUBLIC_API_BASE_URL ?? "" : "");
  const fetchImpl = options.fetchImpl ?? fetch;

  const request = async <T = unknown>(path: string, requestOptions: BrixApiRequestOptions = {}): Promise<T> => {
    const method = (requestOptions.method ?? "GET").toUpperCase();
    const url = `${joinUrl(baseUrl, path)}${buildQueryString(requestOptions.query)}`;

    const headers = new Headers(options.defaultHeaders ?? {});
    const requestHeaders = new Headers(requestOptions.headers ?? {});
    requestHeaders.forEach((value, key) => headers.set(key, value));

    const token = options.getAuthToken ? await options.getAuthToken() : null;
    if (token && !headers.has("Authorization")) {
      headers.set("Authorization", `Bearer ${token}`);
    }

    let body: BodyInit | undefined;
    const rawBody = requestOptions.body;

    if (rawBody !== undefined) {
      if (
        typeof rawBody === "string" ||
        rawBody instanceof FormData ||
        rawBody instanceof Blob ||
        rawBody instanceof ArrayBuffer ||
        ArrayBuffer.isView(rawBody) ||
        rawBody instanceof URLSearchParams
      ) {
        body = rawBody as BodyInit;
      } else if (isJsonLike(rawBody)) {
        if (!headers.has("Content-Type")) headers.set("Content-Type", "application/json");
        body = JSON.stringify(rawBody);
      } else {
        body = String(rawBody);
      }
    }

    const response = await fetchImpl(url, {
      ...requestOptions,
      method,
      headers,
      body,
    });

    if (response.status === 401 && options.onUnauthorized) {
      options.onUnauthorized();
    }

    const contentType = response.headers.get("content-type") ?? "";
    const responseBody =
      response.status === 204
        ? null
        : contentType.includes("application/json")
          ? await safeParseJson(response)
          : await response.text();

    if (!response.ok) {
      const message = getErrorMessage(response.status, response.statusText, responseBody);
      const code =
        responseBody && typeof responseBody === "object" && typeof (responseBody as { code?: unknown }).code === "string"
          ? (responseBody as { code: string }).code
          : undefined;

      throw new BrixApiError({
        message,
        status: response.status,
        statusText: response.statusText,
        url,
        method,
        code,
        details: responseBody,
        responseBody,
      });
    }

    return responseBody as T;
  };

  const get = <T = unknown>(path: string, requestOptions: Omit<BrixApiRequestOptions, "body" | "method"> = {}) =>
    request<T>(path, { ...requestOptions, method: "GET" });

  const post = <T = unknown>(
    path: string,
    body?: unknown,
    requestOptions: Omit<BrixApiRequestOptions, "body" | "method"> = {},
  ) => request<T>(path, { ...requestOptions, method: "POST", body });

  const put = <T = unknown>(
    path: string,
    body?: unknown,
    requestOptions: Omit<BrixApiRequestOptions, "body" | "method"> = {},
  ) => request<T>(path, { ...requestOptions, method: "PUT", body });

  const patch = <T = unknown>(
    path: string,
    body?: unknown,
    requestOptions: Omit<BrixApiRequestOptions, "body" | "method"> = {},
  ) => request<T>(path, { ...requestOptions, method: "PATCH", body });

  const del = <T = unknown>(path: string, requestOptions: Omit<BrixApiRequestOptions, "body" | "method"> = {}) =>
    request<T>(path, { ...requestOptions, method: "DELETE" });

  return { request, get, post, put, patch, delete: del };
};