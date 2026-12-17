/**
 * Single place for backend connection settings.
 *
 * BACKEND: replace these placeholder values with real environment variables
 * (for example import.meta.env.VITE_API_BASE_URL) when the backend is ready.
 */
export const API_CONFIG = {
  /** Base URL for all REST calls, e.g. "https://api.example.com" */
  apiBaseUrl: "http://localhost:4000/api",
  /** Base URL used to build video and audio stream URLs */
  streamBaseUrl: "http://localhost:4000/stream",
  /**
   * Auth placeholder. There is no login yet.
   * BACKEND: replace with the token from your auth provider (see AUTH_HEADER).
   */
  authToken: null as string | null,
  /** Header name that will carry the auth token on every request */
  authHeader: "Authorization",
} as const;

/** Tiny fetch helper for the future backend. Not used by mock data yet. */
export async function apiFetch<T>(path: string, init?: RequestInit): Promise<T> {
  // BACKEND: every service function in src/services/ can call apiFetch instead of returning mocks.
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(init?.headers as Record<string, string> | undefined),
  };
  if (API_CONFIG.authToken) {
    headers[API_CONFIG.authHeader] = `Bearer ${API_CONFIG.authToken}`;
  }
  const res = await fetch(`${API_CONFIG.apiBaseUrl}${path}`, { ...init, headers });
  if (!res.ok) {
    throw new Error(`Request failed with status ${res.status}`);
  }
  return (await res.json()) as T;
}
