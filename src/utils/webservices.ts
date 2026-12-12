interface RequestOptions {
  headers?: Record<string, string>;
  timeout?: number;
}

interface GetDataParams {
  endpoint: string;
  params?: Record<string, any>;
  options?: RequestOptions;
}

interface SetDataParams {
  endpoint: string;
  data?: any;
  method?: 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  options?: RequestOptions;
}

class WebServices {
  private baseURL: string;
  private defaultHeaders: Record<string, string>;
  private defaultTimeout: number;

  private unauthorizedHandler: (() => void) | null = null;
  private slowRequestHandler: (() => void) | null = null;
  private requestResumedHandler: (() => void) | null = null;
  private readonly SLOW_REQUEST_THRESHOLD_MS = 4000;

  constructor(baseURL: string = '', defaultHeaders: Record<string, string> = {}) {
    this.baseURL = baseURL;
    this.defaultHeaders = {
      'Content-Type': 'application/json',
      ...defaultHeaders,
    };
    this.defaultTimeout = 10000;
  }

  setUnauthorizedHandler(handler: () => void): void {
    this.unauthorizedHandler = handler;
  }

  setSlowRequestHandler(handler: () => void): void {
    this.slowRequestHandler = handler;
  }

  setRequestResumedHandler(handler: () => void): void {
    this.requestResumedHandler = handler;
  }

  private buildURL(endpoint: string): string {
    return `${this.baseURL}${endpoint}`;
  }

  private async handleResponse<T>(response: Response): Promise<T> {
    if (response.status === 401 && this.defaultHeaders['Authorization'] && this.unauthorizedHandler) {
      this.unauthorizedHandler();
    }
    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`HTTP ${response.status}: ${errorText}`);
    }

    const contentType = response.headers.get('content-type');
    if (contentType && contentType.includes('application/json')) {
      return response.json();
    }
    
    return response.text() as T;
  }

  async GetData<T = any>({ endpoint, params, options = {} }: GetDataParams): Promise<T> {
    const query = params && Object.keys(params).length
      ? '?' + new URLSearchParams(
          Object.fromEntries(Object.entries(params).filter(([, v]) => v != null).map(([k, v]) => [k, String(v)]))
        ).toString()
      : ''
    const url = this.buildURL(endpoint + query);
    const headers = { ...this.defaultHeaders, ...options.headers };
    const timeout = options.timeout || this.defaultTimeout;

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), timeout);
    const slowTimer = this.slowRequestHandler
      ? setTimeout(() => this.slowRequestHandler!(), this.SLOW_REQUEST_THRESHOLD_MS)
      : null;

    try {
      const response = await fetch(url, {
        method: 'GET',
        headers,
        signal: controller.signal,
      });

      clearTimeout(timeoutId);
      if (slowTimer) clearTimeout(slowTimer);
      this.requestResumedHandler?.();
      return this.handleResponse<T>(response);
    } catch (error) {
      clearTimeout(timeoutId);
      if (slowTimer) clearTimeout(slowTimer);
      this.requestResumedHandler?.();
      if (error instanceof Error && error.name === 'AbortError') {
        throw new Error('Request timeout');
      }
      throw error;
    }
  }

  async SetData<T = any>({ 
    endpoint, 
    data, 
    method = 'POST', 
    options = {} 
  }: SetDataParams): Promise<T> {
    const url = this.buildURL(endpoint);
    const headers = { ...this.defaultHeaders, ...options.headers };
    const timeout = options.timeout || this.defaultTimeout;

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), timeout);
    const slowTimer = this.slowRequestHandler
      ? setTimeout(() => this.slowRequestHandler!(), this.SLOW_REQUEST_THRESHOLD_MS)
      : null;

    try {
      const isFormData = data instanceof FormData;
      if (isFormData) {
        delete headers['Content-Type'];
      }

      const response = await fetch(url, {
        method,
        headers,
        body: data instanceof FormData ? data : data ? JSON.stringify(data) : undefined,
        signal: controller.signal,
      });

      clearTimeout(timeoutId);
      if (slowTimer) clearTimeout(slowTimer);
      this.requestResumedHandler?.();
      return this.handleResponse<T>(response);
    } catch (error) {
      clearTimeout(timeoutId);
      if (slowTimer) clearTimeout(slowTimer);
      this.requestResumedHandler?.();
      if (error instanceof Error && error.name === 'AbortError') {
        throw new Error('Request timeout');
      }
      throw error;
    }
  }

  setBaseURL(baseURL: string): void {
    this.baseURL = baseURL;
  }

  setDefaultHeaders(headers: Record<string, string>): void {
    this.defaultHeaders = { ...this.defaultHeaders, ...headers };
  }

  setAuthToken(token: string): void {
    this.setDefaultHeaders({ Authorization: `Bearer ${token}` });
  }

  clearAuthToken(): void {
    delete this.defaultHeaders['Authorization'];
  }
}

const webServices = new WebServices(import.meta.env.VITE_API_URL ?? 'http://localhost:3001');

export default webServices;
export { WebServices };
export type { GetDataParams, SetDataParams, RequestOptions };