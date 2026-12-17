import { useEffect, useState } from "react";

/**
 * Tiny hash-based router. No routing library is needed.
 * Hash routes also work on any static host without server rewrites.
 */
export interface AppRoute {
  /** Normalized path, for example "/music/album/alb-midnight-drive" */
  path: string;
  segments: string[];
  query: URLSearchParams;
  /** Raw query string without "?" */
  search: string;
}

export function parseHash(hash: string): AppRoute {
  const raw = hash.replace(/^#/, "") || "/";
  const [pathPart, queryPart = ""] = raw.split("?");
  const withSlash = pathPart.startsWith("/") ? pathPart : `/${pathPart}`;
  const path = withSlash.replace(/\/+$/, "") || "/";
  return {
    path,
    segments: path.split("/").filter(Boolean),
    query: new URLSearchParams(queryPart),
    search: queryPart,
  };
}

/** Navigate to a route, for example navigate("/music/library") or navigate("/title/abc"). */
export function navigate(to: string): void {
  const next = to.startsWith("#") ? to : `#${to.startsWith("/") ? to : `/${to}`}`;
  if (window.location.hash === next) {
    // Re-dispatch so listeners can react to a click on the current route.
    window.dispatchEvent(new HashChangeEvent("hashchange"));
    return;
  }
  window.location.hash = next;
}

export function useHashRoute(): AppRoute {
  const [route, setRoute] = useState<AppRoute>(() => parseHash(window.location.hash));

  useEffect(() => {
    const onChange = () => setRoute(parseHash(window.location.hash));
    window.addEventListener("hashchange", onChange);
    return () => window.removeEventListener("hashchange", onChange);
  }, []);

  return route;
}
