/**
 * Shared helpers for the mock service layer.
 *
 * BACKEND: delete mockDelay() calls (or set MOCK_LATENCY_MS to 0) when the
 * functions call real endpoints through apiFetch() from src/config/api.ts.
 */

/** Small artificial delay so loading skeletons are visible, like a real network. */
export const MOCK_LATENCY_MS = 140;

export function mockDelay(ms: number = MOCK_LATENCY_MS): Promise<void> {
  return new Promise((resolve) => {
    window.setTimeout(resolve, ms);
  });
}
