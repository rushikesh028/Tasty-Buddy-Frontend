import { request } from './api';

// Contract observed in the original index.html:
//   POST /api/auth/login  { email, password }  ->  { token }
export function login({ email, password }) {
  return request('/api/auth/login', { method: 'POST', json: { email, password }, auth: false });
}

// ASSUMPTION: the register DTO was not available. The fields below are the
// conventional ones; adjust here if your RegisterRequest uses different names.
export function register({ name, email, password, phone }) {
  const payload = { name, email, password };
  if (phone) payload.phone = phone;
  return request('/api/auth/register', { method: 'POST', json: payload, auth: false });
}
