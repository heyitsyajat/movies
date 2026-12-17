/**
 * Music data service. All data comes from src/mocks/music.ts for now.
 * Each function is marked with the backend endpoint it should call later.
 */
import {
  MOCK_ALBUMS,
  MOCK_ARTISTS,
  MOCK_MOODS,
  MOCK_PLAYLISTS,
  MOCK_TRACKS,
  type Album,
  type Artist,
  type MoodCategory,
  type Playlist,
  type Track,
} from "../mocks/music";
import { mockDelay } from "./client";

export interface MusicSearchResults {
  tracks: Track[];
  albums: Album[];
  artists: Artist[];
  playlists: Playlist[];
}

export interface MusicHomeData {
  featured: Playlist;
  featuredTracks: Track[];
  topPicks: Track[];
  newReleases: Album[];
  popularPlaylists: Playlist[];
  moods: MoodCategory[];
}

/** BACKEND: replace this mock with GET /api/music/tracks when the backend is ready. Expected shape: Track[]. */
export async function getTracks(): Promise<Track[]> {
  await mockDelay();
  return [...MOCK_TRACKS];
}

/** BACKEND: replace this mock with GET /api/music/albums when the backend is ready. Expected shape: Album[]. */
export async function getAlbums(): Promise<Album[]> {
  await mockDelay();
  return [...MOCK_ALBUMS];
}

/** BACKEND: replace this mock with GET /api/music/artists when the backend is ready. Expected shape: Artist[]. */
export async function getArtists(): Promise<Artist[]> {
  await mockDelay();
  return [...MOCK_ARTISTS];
}

/** BACKEND: replace this mock with GET /api/music/playlists when the backend is ready. Expected shape: Playlist[]. */
export async function getPlaylists(): Promise<Playlist[]> {
  await mockDelay();
  return [...MOCK_PLAYLISTS];
}

/** BACKEND: replace this mock with GET /api/music/tracks/:id when the backend is ready. Expected shape: Track | null. */
export async function getTrackById(id: string): Promise<Track | null> {
  await mockDelay(30);
  return MOCK_TRACKS.find((track) => track.id === id) ?? null;
}

/** BACKEND: replace this mock with GET /api/music/albums/:id when the backend is ready. Expected shape: Album | null. */
export async function getAlbumById(id: string): Promise<Album | null> {
  await mockDelay(30);
  return MOCK_ALBUMS.find((album) => album.id === id) ?? null;
}

/** BACKEND: replace this mock with GET /api/music/artists/:id when the backend is ready. Expected shape: Artist | null. */
export async function getArtistById(id: string): Promise<Artist | null> {
  await mockDelay(30);
  return MOCK_ARTISTS.find((artist) => artist.id === id) ?? null;
}

/** BACKEND: replace this mock with GET /api/music/playlists/:id when the backend is ready. Expected shape: Playlist | null. */
export async function getPlaylistById(id: string): Promise<Playlist | null> {
  await mockDelay(30);
  return MOCK_PLAYLISTS.find((playlist) => playlist.id === id) ?? null;
}

/**
 * BACKEND: replace this mock with GET /api/music/recommendations?seed=... when the backend is ready.
 * Expected shape: Track[].
 */
export async function getMusicRecommendations(seed = "top-picks"): Promise<Track[]> {
  await mockDelay();
  const offset = seed.length % MOCK_TRACKS.length;
  return MOCK_TRACKS.map((_, index) => MOCK_TRACKS[(index + offset) % MOCK_TRACKS.length]).slice(0, 8);
}

/**
 * Everything the Music home page needs in one call.
 * BACKEND: replace this mock with GET /api/music/home when the backend is ready.
 * Expected shape: MusicHomeData.
 */
export async function getMusicHome(): Promise<MusicHomeData> {
  await mockDelay();
  const featured = MOCK_PLAYLISTS[0];
  const tracksById = new Map(MOCK_TRACKS.map((track) => [track.id, track]));
  return {
    featured,
    featuredTracks: featured.trackIds.map((id) => tracksById.get(id)).filter((t): t is Track => Boolean(t)),
    topPicks: MOCK_TRACKS.filter((track) => track.mood === "Focus" || track.genre === "Indie Pop").slice(0, 6),
    newReleases: [...MOCK_ALBUMS].sort((a, b) => b.year - a.year),
    popularPlaylists: [...MOCK_PLAYLISTS],
    moods: [...MOCK_MOODS],
  };
}

/** Internal helper used by searchMusic(). */
export function searchMusicLocal(query: string): MusicSearchResults {
  const q = query.trim().toLowerCase();
  if (!q) return { tracks: [], albums: [], artists: [], playlists: [] };

  const artistById = new Map(MOCK_ARTISTS.map((artist) => [artist.id, artist]));
  const albumById = new Map(MOCK_ALBUMS.map((album) => [album.id, album]));

  // Tracks match by title, genre, mood or artist name.
  const tracks = MOCK_TRACKS.filter((track) => {
    const artistName = artistById.get(track.artistId)?.name ?? "";
    const albumTitle = albumById.get(track.albumId)?.title ?? "";
    return [track.title, track.genre, track.mood, artistName, albumTitle].some((field) =>
      field.toLowerCase().includes(q)
    );
  });

  // Albums, artists and playlists match by their own text or by containing a matching track.
  const matchedTrackIds = new Set(tracks.map((t) => t.id));
  const albums = MOCK_ALBUMS.filter(
    (album) =>
      album.title.toLowerCase().includes(q) ||
      album.genre.toLowerCase().includes(q) ||
      (artistById.get(album.artistId)?.name.toLowerCase().includes(q) ?? false) ||
      album.trackIds.some((id) => matchedTrackIds.has(id))
  );
  const artists = MOCK_ARTISTS.filter(
    (artist) =>
      artist.name.toLowerCase().includes(q) ||
      artist.genres.some((genre) => genre.toLowerCase().includes(q)) ||
      tracks.some((track) => track.artistId === artist.id)
  );
  const playlists = MOCK_PLAYLISTS.filter(
    (playlist) =>
      playlist.title.toLowerCase().includes(q) ||
      playlist.description.toLowerCase().includes(q) ||
      playlist.trackIds.some((id) => matchedTrackIds.has(id))
  );

  return { tracks, albums, artists, playlists };
}

/**
 * Music search, grouped by songs, albums, artists and playlists.
 * BACKEND: replace this mock with GET /api/music/search?q=... when the backend is ready.
 * Expected shape: MusicSearchResults.
 */
export async function searchMusic(query: string): Promise<MusicSearchResults> {
  await mockDelay(180);
  return searchMusicLocal(query);
}
