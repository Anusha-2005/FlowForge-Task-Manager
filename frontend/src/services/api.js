const API_BASE = '/api';

/**
 * Base fetch wrapper for FlowForge API.
 * Automatically injects JWT authorization token and handles JSON error parsing.
 */
export async function apiRequest(endpoint, options = {}) {
  const token = localStorage.getItem('token');
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
    ...(options.headers || {})
  };

  const res = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers
  });

  if (!res.ok) {
    if (res.status === 401 && !endpoint.startsWith('/auth/login') && !endpoint.startsWith('/auth/register')) {
      localStorage.removeItem('token');
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('flowforge:auth-expired'));
      }
    }
    const errorData = await res.json().catch(() => ({}));
    const message = errorData.error || errorData.message || `Request failed with status ${res.status}`;
    const error = new Error(message);
    error.status = res.status;
    error.data = errorData;
    throw error;
  }

  // Handle empty 204 responses
  if (res.status === 204) {
    return null;
  }

  return res.json();
}

