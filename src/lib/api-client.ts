// API Client - routes through Next.js server-side proxy to bypass browser CORS
// Browser fetch() -> localhost:3000/api/proxy/* -> (server-side) -> Backend LoadBalancer

const API_BASE_URL = '/api/proxy';

export async function apiRequest<T = any>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const token = typeof window !== 'undefined' ? localStorage.getItem('cognito_jwt_token') : null;

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string>),
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const url = `${API_BASE_URL}${endpoint.startsWith('/') ? endpoint : `/${endpoint}`}`;

  try {
    const res = await fetch(url, { ...options, headers });
    if (!res.ok) {
      console.warn(`[API Client] ${options.method || 'GET'} ${url} returned status ${res.status}`);
    }
    return await res.json();
  } catch (err) {
    console.error(`[API Client Error] ${options.method || 'GET'} ${url}:`, err);
    throw err;
  }
}
