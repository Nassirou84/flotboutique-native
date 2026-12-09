import { create, type AxiosRequestConfig, type InternalAxiosRequestConfig } from 'axios';

import { signRequest } from '@/auth/device-key';
import { requestSessionRefresh } from '@/auth/session-refresh';
import { API_URL } from '@/config';

// The guest basket session still lives in a cookie, so requests must send/receive cookies (React
// Native's networking stack persists them natively). The refresh token does not: the backend's
// `/mobile/auth/*` routes return it in the response body and it is kept in the secure store.
const axiosInstance = create({ baseURL: API_URL, withCredentials: true, timeout: 20_000 });

const MOBILE_AUTH_PREFIX = '/mobile/auth';

// Those routes are public and the backend's JWT authenticator rejects an expired Bearer token before
// the controller runs, so the (possibly expired) access token must not be sent to them. `X-Client: mobile`
// makes the backend return the refresh token in the JSON body; without it, it only sets an HttpOnly cookie.
axiosInstance.interceptors.request.use((config) => {
  if (config.url?.startsWith(MOBILE_AUTH_PREFIX)) {
    config.headers.delete('Authorization');
    config.headers.set('X-Client', 'mobile');
  }
  return config;
});

/** Path of a URL, without scheme, host, query or fragment ("https://h/api/x?y=1" -> "/api/x"). */
function urlPath(url: string): string {
  const withoutOrigin = url.replace(/^[a-z][a-z0-9+.-]*:\/\/[^/?#]*/i, '');
  const path = withoutOrigin.split(/[?#]/)[0];
  return path.startsWith('/') ? path : `/${path}`;
}

// Device binding: the API binds access/refresh tokens to this device's key and refuses any request of a
// signed-in user that this device did not sign (see src/auth/device-key.ts). The body is serialized here,
// before signing, so the bytes sent are exactly the bytes signed.
axiosInstance.interceptors.request.use(async (config) => {
  const { data } = config;
  let body = '';
  if (data instanceof FormData) {
    // multipart: PHP never exposes the raw body, so uploads are signed over an empty body.
    body = '';
  } else if (data instanceof URLSearchParams) {
    body = data.toString();
    config.data = body;
    config.headers.set('Content-Type', 'application/x-www-form-urlencoded', false);
  } else if (typeof data === 'string') {
    body = data;
  } else if (data !== undefined && data !== null) {
    body = JSON.stringify(data);
    config.data = body;
    config.headers.set('Content-Type', 'application/json', false);
  }

  try {
    const headers = await signRequest(config.method ?? 'get', urlPath(axiosInstance.getUri(config)), body);
    if (headers) Object.entries(headers).forEach(([name, value]) => config.headers.set(name, value));
  } catch {
    // Unsigned: the API decides (with device binding enforced, it refuses a signed-in request).
  }
  return config;
});

// Reject with the server's response body (API Platform error / `{ message }`) so callers can read
// `error.detail`, `error.message` or `error.TFARequired` directly. `status` and `isNetworkError` are
// added on top (never present in a real API body) so React Query's retry logic can tell a validation
// error (4xx, don't retry) from a dropped connection or a 5xx/timeout (retry) without re-parsing axios.
axiosInstance.interceptors.response.use(
  (res) => res,
  async (error) => {
    const config = error.config as (InternalAxiosRequestConfig & { _retry?: boolean }) | undefined;

    // The access token expired before the proactive refresh (scheduled ~1min ahead of it, see
    // `src/auth/utils.ts`) got to run — the app was backgrounded or the device slept through it, most
    // likely. Refresh once and replay the request with the new token instead of failing it outright.
    if (error.response?.status === 401 && config && !config._retry && !config.url?.startsWith(MOBILE_AUTH_PREFIX)) {
      config._retry = true;
      const accessToken = await requestSessionRefresh();
      if (accessToken) {
        config.headers.set('Authorization', `Bearer ${accessToken}`);
        return axiosInstance(config);
      }
    }

    if (error.response) {
      const body = error.response.data;
      const payload = body && typeof body === 'object' ? { ...body } : { message: body ?? error.message };
      payload.status = error.response.status;
      return Promise.reject(payload);
    }
    // No response at all: offline, DNS failure, timeout, or the connection stalled mid-request.
    return Promise.reject({ message: error.message || 'Something went wrong', isNetworkError: true });
  },
);

export default axiosInstance;

export const fetcher = async (args: string | [string, AxiosRequestConfig]) => {
  const [url, config] = Array.isArray(args) ? args : [args];
  const res = await axiosInstance.get(url, { ...config });
  return res.data;
};

export const endpoints = {
  auth: {
    login: '/mobile/auth/login',
    register: '/mobile/auth/register',
    logout: '/mobile/auth/logout',
    googleLogin: '/mobile/auth/google',
    refreshToken: '/mobile/auth/refresh',
    confirm2FA: '/mobile/auth/2fa/verify',
    resend2FACode: '/mobile/auth/2fa/resend',
  },
};
