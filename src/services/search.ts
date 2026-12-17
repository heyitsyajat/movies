/**
 * Combined search across movies, shows and music.
 */
import type { MediaItem } from "../mocks/catalog";
import { searchMovies } from "./movies";
import { searchMusic, type MusicSearchResults } from "./music";

export interface SearchAllResults extends MusicSearchResults {
  movies: MediaItem[];
  shows: MediaItem[];
}

/**
 * BACKEND: replace this mock with GET /api/search?q=... when the backend is ready.
 * Expected shape: SearchAllResults (see docs/BACKEND_INTEGRATION.md).
 */
export async function searchAll(query: string): Promise<SearchAllResults> {
  const q = query.trim();
  if (!q) {
    return { movies: [], shows: [], tracks: [], albums: [], artists: [], playlists: [] };
  }
  const [media, music] = await Promise.all([searchMovies(q), searchMusic(q)]);
  return {
    movies: media.filter((item) => item.kind === "movie"),
    shows: media.filter((item) => item.kind === "tv"),
    ...music,
  };
}
