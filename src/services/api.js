import { API_BASE_URL, STORAGE_KEYS } from '../utils/constants';

export class ApiError extends Error {
  constructor(message, { status = 0, data = null, network = false } = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.data = data;
    this.network = network;
  }
}

export const tokenStore = {
  get: () => {
    try {
      return localStorage.getItem(STORAGE_KEYS.token);
    } catch {
      return null;
    }
  },
  set: (token) => localStorage.setItem(STORAGE_KEYS.token, token),
  clear: () => localStorage.removeItem(STORAGE_KEYS.token),
};

// AuthContext registers a handler so any 401 logs the user out centrally.
let unauthorizedHandler = null;
export const setUnauthorizedHandler = (fn) => {
  unauthorizedHandler = fn;
};

async function parseBody(res) {
  const text = await res.text();
  if (!text) return null;
  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
}

function messageFor(status, data) {
  if (data && typeof data === 'object') {
    if (typeof data.message === 'string' && data.message) return data.message;
    if (typeof data.error === 'string' && data.error) return data.error;
  }
  if (typeof data === 'string' && data.trim() && data.length < 200) return data;
  if (status === 400) return 'The request was invalid. Please check your details.';
  if (status === 401) return 'Your session has expired or your credentials are wrong.';
  if (status === 403) return 'You do not have permission to do that.';
  if (status === 404) return 'The requested resource was not found.';
  if (status >= 500) return 'The server ran into a problem. Please try again shortly.';
  return `Request failed (${status}).`;
}

/**
 * Single entry point for every backend call.
 * @param {string} path  e.g. '/api/auth/login'
 * @param {object} opts  { method, json, form, query, auth }
 *   json  -> sent as application/json
 *   form  -> object sent as application/x-www-form-urlencoded
 *   query -> object appended as query string
 *   auth  -> attach "Authorization: Bearer <token>" when a token exists (default true)
 */
export async function request(path, { method = 'GET', json, form, query, auth = true } = {}) {
  let url = `${API_BASE_URL}${path}`;
  if (query) {
    const qs = new URLSearchParams(query).toString();
    if (qs) url += `?${qs}`;
  }

  const headers = {};
  let body;
  if (json !== undefined) {
    headers['Content-Type'] = 'application/json';
    body = JSON.stringify(json);
  } else if (form) {
    headers['Content-Type'] = 'application/x-www-form-urlencoded';
    body = new URLSearchParams(form).toString();
  }

  const token = tokenStore.get();
  if (auth && token) headers.Authorization = `Bearer ${token}`;

  let res;
  try {
    res = await fetch(url, { method, headers, body });
  } catch {
    throw new ApiError('Cannot reach the server. Check that the backend is running and CORS allows this origin.', {
      network: true,
    });
  }

  const data = await parseBody(res);
  if (!res.ok) {
    if (res.status === 401 && auth && token && unauthorizedHandler) unauthorizedHandler();
    throw new ApiError(messageFor(res.status, data), { status: res.status, data });
  }
  return data;
}
