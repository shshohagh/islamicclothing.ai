export class ApiError extends Error {
  public readonly status: number;
  public readonly code: string;
  public readonly isOffline: boolean;

  constructor(
    message: string,
    status = 500,
    code = 'API_ERROR',
    isOffline = false
  ) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.isOffline = isOffline;
  }
}

interface RequestOptions extends Omit<RequestInit, 'body'> {
  body?: unknown;
  timeoutMs?: number;
  requiresAuth?: boolean;
}

const TOKEN_STORAGE_KEY = 'ics_bearer_token';

class HttpClient {
  private readonly baseUrl: string;
  private bearerToken: string | null = null;

  constructor(baseUrl = '/api') {
    this.baseUrl = baseUrl.replace(/\/+$/, '');
    if (typeof window !== 'undefined') {
      this.bearerToken = window.localStorage.getItem(TOKEN_STORAGE_KEY);
    }
  }

  public setBearerToken(token: string): void {
    this.bearerToken = token;
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(TOKEN_STORAGE_KEY, token);
    }
  }

  public getBearerToken(): string | null {
    return this.bearerToken;
  }

  public isOnline(): boolean {
    if (typeof navigator === 'undefined') return true;
    return navigator.onLine;
  }

  public async request<T>(
    endpoint: string,
    options: RequestOptions = {}
  ): Promise<T> {
    if (!this.isOnline()) {
      throw new ApiError(
        'You appear to be offline. Please check your internet connection and try again.',
        0,
        'OFFLINE',
        true
      );
    }

    const {
      body,
      timeoutMs = 10000,
      headers = {},
      method = 'GET',
      ...rest
    } = options;

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);

    const normalizedHeaders: Record<string, string> = {
      Accept: 'application/json',
      ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
      ...(this.bearerToken
        ? { Authorization: `Bearer ${this.bearerToken}` }
        : {}),
      ...(headers as Record<string, string>),
    };

    const url = `${this.baseUrl}${endpoint.startsWith('/') ? endpoint : `/${endpoint}`}`;

    try {
      const response = await fetch(url, {
        method,
        headers: normalizedHeaders,
        body: body !== undefined ? JSON.stringify(body) : undefined,
        signal: controller.signal,
        ...rest,
      });

      const contentType = response.headers.get('content-type') || '';
      const payload = contentType.includes('application/json')
        ? await response.json()
        : null;

      if (!response.ok) {
        throw new ApiError(
          payload?.error || payload?.message || `Request failed (${response.status})`,
          response.status,
          payload?.code || 'HTTP_ERROR'
        );
      }

      return payload as T;
    } catch (error) {
      if (error instanceof ApiError) {
        throw error;
      }
      if (error instanceof DOMException && error.name === 'AbortError') {
        throw new ApiError(
          'Request timed out. Please try again.',
          408,
          'TIMEOUT'
        );
      }
      throw new ApiError(
        'Unable to reach the store server. Please verify your connection.',
        0,
        'NETWORK_ERROR',
        !this.isOnline()
      );
    } finally {
      clearTimeout(timer);
    }
  }

  public get<T>(endpoint: string, options?: RequestOptions): Promise<T> {
    return this.request<T>(endpoint, { ...options, method: 'GET' });
  }

  public post<T>(
    endpoint: string,
    body?: unknown,
    options?: RequestOptions
  ): Promise<T> {
    return this.request<T>(endpoint, { ...options, method: 'POST', body });
  }
}

export const httpClient = new HttpClient('/api');
