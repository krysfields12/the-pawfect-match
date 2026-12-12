import { auth } from '../firebase';

export const API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:8080';

// Adds the signed-in user's Firebase ID token. The server verifies it.
export async function authHeaders(user = auth.currentUser) {
  if (!user) throw new Error('Not signed in');
  const token = await user.getIdToken();
  return { Authorization: `Bearer ${token}` };
}

export async function apiFetch(path, { auth: withAuth = false, method = 'GET', body } = {}) {
  const headers = {};
  if (withAuth) Object.assign(headers, await authHeaders());
  if (body !== undefined) headers['Content-Type'] = 'application/json';

  const res = await fetch(`${API_BASE}${path}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  const data = await res.json().catch(() => null);
  if (!res.ok) {
    const error = new Error(data?.error || data?.message || `Request failed (${res.status})`);
    error.status = res.status;
    throw error;
  }
  return data;
}
