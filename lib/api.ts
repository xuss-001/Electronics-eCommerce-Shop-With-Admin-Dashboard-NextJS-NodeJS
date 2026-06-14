import config from './config';
import { getAuthToken, buildAuthHeader } from './auth-token';

export interface ApiRequestOptions extends RequestInit {
  authToken?: string | null;
}

function mergeHeaders(defaults: Record<string, string>, overrides?: HeadersInit): Record<string, string> {
  const result: Record<string, string> = { ...defaults };

  if (!overrides) return result;

  if (overrides instanceof Headers) {
    overrides.forEach((value, key) => {
      result[key] = value;
    });
  } else if (Array.isArray(overrides)) {
    overrides.forEach(([key, value]) => {
      result[key] = value;
    });
  } else {
    Object.assign(result, overrides);
  }

  return result;
}

function isFormData(body: BodyInit | null | undefined): body is FormData {
  if (typeof FormData === 'undefined') return false;
  return body instanceof FormData;
}

export const apiClient = {
  baseUrl: config.apiBaseUrl,

  async request(endpoint: string, options: ApiRequestOptions = {}) {
    const url = `${this.baseUrl}${endpoint}`;

    const { authToken: explicitToken, ...fetchOptions } = options;

    const token = explicitToken ?? getAuthToken();

    const authHeaders: Record<string, string> = {};
    if (token) {
      authHeaders['Authorization'] = `Bearer ${token}`;
    }

    const isUpload = isFormData(fetchOptions.body);

    const baseHeaders: Record<string, string> = {
      ...authHeaders,
    };
    if (!isUpload) {
      baseHeaders['Content-Type'] = 'application/json';
    }

    const mergedHeaders = mergeHeaders(baseHeaders, fetchOptions.headers);

    return fetch(url, {
      ...fetchOptions,
      headers: mergedHeaders,
    });
  },

  get: (endpoint: string, options?: ApiRequestOptions) =>
    apiClient.request(endpoint, { ...options, method: 'GET' }),

  post: (endpoint: string, data?: any, options?: ApiRequestOptions) => {
    const isUpload = isFormData(data);
    return apiClient.request(endpoint, {
      ...options,
      method: 'POST',
      body: isUpload ? data : data ? JSON.stringify(data) : undefined,
    });
  },

  put: (endpoint: string, data?: any, options?: ApiRequestOptions) => {
    const isUpload = isFormData(data);
    return apiClient.request(endpoint, {
      ...options,
      method: 'PUT',
      body: isUpload ? data : data ? JSON.stringify(data) : undefined,
    });
  },

  delete: (endpoint: string, options?: ApiRequestOptions) =>
    apiClient.request(endpoint, { ...options, method: 'DELETE' }),
};

export default apiClient;
