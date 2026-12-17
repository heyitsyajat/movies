/**
 * Movie and show data service.
 *
 * Every function returns mock data right now. Each one is marked with a
 * BACKEND comment that names the endpoint it should call later.
 */
import {
  loadLiveCatalog,
  searchLiveMoviesAndShows,
  type LiveCatalog,
  type MediaItem,
} from "../mocks/catalog";
import {
  getEpisodesMock,
  getMediaDetailsMock,
  type Episode,
  type MediaDetails,
} from "../mocks/extras";
import { mockDelay } from "./client";

let catalogPromise: Promise<LiveCatalog> | null = null;

/** Search results are not part of the home catalog, so keep them for detail pages. */
const extraItems = new Map<string, MediaItem>();

export function registerMediaItem(item: MediaItem): void {
  extraItems.set(item.id, item);
}

/**
 * Home catalog: hero slides, Top 10, rows, provider slices.
 * BACKEND: replace this mock with GET /api/home when the backend is ready.
 * Expected shape: LiveCatalog (see src/mocks/catalog.ts).
 */
export async function getCatalog(): Promise<LiveCatalog> {
  if (!catalogPromise) {
    catalogPromise = loadLiveCatalog();
  }
  const catalog = await catalogPromise;
  if (catalog.allItems.length === 0) {
    catalogPromise = null;
    throw new Error("The movie catalog is not available right now.");
  }
  return catalog;
}

/** BACKEND: replace this mock with GET /api/movies when the backend is ready. Expected shape: MediaItem[]. */
export async function getMovies(): Promise<MediaItem[]> {
  const catalog = await getCatalog();
  return catalog.allItems.filter((item) => item.kind === "movie");
}

/** BACKEND: replace this mock with GET /api/shows when the backend is ready. Expected shape: MediaItem[]. */
export async function getShows(): Promise<MediaItem[]> {
  const catalog = await getCatalog();
  return catalog.allItems.filter((item) => item.kind === "tv");
}

/** BACKEND: replace this mock with GET /api/movies/:id when the backend is ready. Expected shape: MediaItem | null. */
export async function getMovieById(id: string): Promise<MediaItem | null> {
  const cached = extraItems.get(id);
  if (cached) return cached;
  const catalog = await getCatalog();
  await mockDelay(30);
  return catalog.allItems.find((item) => item.id === id) ?? null;
}

/** BACKEND: replace this mock with GET /api/shows/:id/episodes when the backend is ready. Expected shape: Episode[]. */
export async function getEpisodes(showId: string): Promise<Episode[]> {
  const item = await getMovieById(showId);
  if (!item || item.kind !== "tv") return [];
  await mockDelay();
  return getEpisodesMock(item);
}

/** BACKEND: replace this mock with GET /api/media/:id when the backend is ready. Expected shape: MediaDetails. */
export async function getMediaDetails(id: string): Promise<MediaDetails> {
  const item = await getMovieById(id);
  if (!item) {
    throw new Error("Title not found.");
  }
  await mockDelay();
  return getMediaDetailsMock(item);
}

/**
 * BACKEND: replace this mock with GET /api/media/:id/recommendations when the backend is ready.
 * Expected shape: MediaItem[].
 */
export async function getRecommendations(id: string): Promise<MediaItem[]> {
  const catalog = await getCatalog();
  await mockDelay();
  const source = catalog.allItems.find((item) => item.id === id) ?? extraItems.get(id);
  if (!source) return catalog.top10.slice(0, 10);

  return catalog.allItems
    .filter((item) => item.id !== id)
    .map((item) => ({
      item,
      score:
        (item.kind === source.kind ? 2 : 0) +
        (item.genre === source.genre ? 3 : 0) +
        item.rating / 10,
    }))
    .sort((a, b) => b.score - a.score)
    .slice(0, 12)
    .map((entry) => entry.item);
}

/**
 * Media search (local catalog + the existing live search source).
 * BACKEND: replace this mock with GET /api/search?q=...&type=media when the backend is ready.
 * Expected shape: MediaItem[].
 */
export async function searchMovies(query: string): Promise<MediaItem[]> {
  const q = query.trim();
  if (!q) return [];
  const lower = q.toLowerCase();

  const [catalog, remote] = await Promise.all([
    getCatalog().catch(() => null),
    searchLiveMoviesAndShows(q),
  ]);

  remote.forEach(registerMediaItem);

  const local = (catalog?.allItems ?? []).filter(
    (item) =>
      item.title.toLowerCase().includes(lower) ||
      item.genre.toLowerCase().includes(lower) ||
      String(item.year).includes(lower)
  );

  const merged = new Map<string, MediaItem>();
  for (const item of [...local, ...remote]) {
    const key = item.title.toLowerCase();
    if (!merged.has(key)) merged.set(key, item);
  }
  return Array.from(merged.values()).slice(0, 14);
}
