# Backend Integration Guide

The app is frontend only. All data, streams and user state come from mock
functions in `src/services/`. Every function has a comment that starts with
`// BACKEND:` and names the endpoint to call later.

## 1. Configuration

File: `src/config/api.ts`

| Setting | Default | Purpose |
| --- | --- | --- |
| `apiBaseUrl` | `http://localhost:4000/api` | Base URL for JSON API calls |
| `streamBaseUrl` | `http://localhost:4000/stream` | Base URL for audio and video streams |
| `authToken` | `null` | Placeholder for the auth token |
| `authHeader` | `Authorization` | Header name used for the token |

`apiFetch(path, init)` adds the API base URL and the auth header.

## 2. Service functions

### Movies and shows (`src/services/movies.ts`, `src/services/search.ts`)

| Function | Endpoint | Response shape |
| --- | --- | --- |
| `getCatalog()` | `GET /api/home` | `LiveCatalog` (see `src/mocks/catalog.ts`) |
| `getMovies()` | `GET /api/movies` | `MediaItem[]` |
| `getShows()` | `GET /api/shows` | `MediaItem[]` |
| `getMovieById(id)` | `GET /api/movies/:id` | `MediaItem \| null` |
| `getEpisodes(showId)` | `GET /api/shows/:id/episodes` | `Episode[]` |
| `getMediaDetails(id)` | `GET /api/media/:id` | `MediaDetails` |
| `getRecommendations(id)` | `GET /api/media/:id/recommendations` | `MediaItem[]` |
| `searchMovies(query)` | `GET /api/search?q=...&type=media` | `MediaItem[]` |
| `searchAll(query)` | `GET /api/search?q=...` | `SearchAllResults` |

Main shapes:

```ts
interface MediaItem {
  id: string;
  title: string;
  year: number;
  rating: number;
  kind: "movie" | "tv";
  genre: string;
  synopsis: string;
  posterUrl: string;
  backdropUrl?: string;
  videoUrl: string;
  videoLabel: string;
  externalUrl?: string;
  network?: string;
  tintFrom: string;
  tintTo: string;
}

interface Episode {
  id: string;
  showId: string;
  season: number;
  episode: number;
  title: string;
  synopsis: string;
  durationMin: number;
  tintFrom: string;
  tintTo: string;
}

interface MediaDetails {
  mediaId: string;
  matchScore: number;
  ageRating: string;
  quality: "HD" | "4K";
  runtimeMin?: number;
  seasons?: number;
  genres: string[];
  cast: { name: string; role: string }[];
  director: string;
  writers: string[];
  trailerAvailable: false;
}

interface SearchAllResults {
  movies: MediaItem[];
  shows: MediaItem[];
  tracks: Track[];
  albums: Album[];
  artists: Artist[];
  playlists: Playlist[];
}
```

### Music (`src/services/music.ts`)

| Function | Endpoint | Response shape |
| --- | --- | --- |
| `getTracks()` | `GET /api/music/tracks` | `Track[]` |
| `getAlbums()` | `GET /api/music/albums` | `Album[]` |
| `getArtists()` | `GET /api/music/artists` | `Artist[]` |
| `getPlaylists()` | `GET /api/music/playlists` | `Playlist[]` |
| `getTrackById(id)` | `GET /api/music/tracks/:id` | `Track \| null` |
| `getAlbumById(id)` | `GET /api/music/albums/:id` | `Album \| null` |
| `getArtistById(id)` | `GET /api/music/artists/:id` | `Artist \| null` |
| `getPlaylistById(id)` | `GET /api/music/playlists/:id` | `Playlist \| null` |
| `getMusicRecommendations(seed)` | `GET /api/music/recommendations?seed=...` | `Track[]` |
| `getMusicHome()` | `GET /api/music/home` | `MusicHomeData` |
| `searchMusic(query)` | `GET /api/music/search?q=...` | `MusicSearchResults` |

Main shapes (also in `src/mocks/music.ts`):

```ts
interface Artist {
  id: string;
  name: string;
  bio: string;
  genres: string[];
  monthlyListeners: number;
  tintFrom: string;
  tintTo: string;
}

interface Album {
  id: string;
  title: string;
  artistId: string;
  year: number;
  genre: string;
  description: string;
  tintFrom: string;
  tintTo: string;
  trackIds: string[];
}

interface Track {
  id: string;
  title: string;
  artistId: string;
  albumId: string;
  duration: number; // seconds
  genre: string;
  mood: string;
  tintFrom: string;
  tintTo: string;
}

interface Playlist {
  id: string;
  title: string;
  description: string;
  curator: string;
  tintFrom: string;
  tintTo: string;
  trackIds: string[];
}

interface MusicSearchResults {
  tracks: Track[];
  albums: Album[];
  artists: Artist[];
  playlists: Playlist[];
}

interface MusicHomeData {
  featured: Playlist;
  featuredTracks: Track[];
  topPicks: Track[];
  newReleases: Album[];
  popularPlaylists: Playlist[];
  moods: { id: string; label: string; query: string; tintFrom: string; tintTo: string }[];
}
```

### Streams (`src/services/streams.ts`)

| Function | Endpoint | Response shape |
| --- | --- | --- |
| `getStreamUrl(kind, id)` | `GET /api/stream-url?kind=movie\|episode\|track&id=...` | `{ url: string }` |

Every video and audio source in the app is resolved through `getStreamUrl()`.
Right now it returns sample MP3 and MP4 URLs.

### User state (`src/services/user.ts`)

User state is saved in `localStorage` under the key `movies.userState.v1`.
It stores `myListIds`, `likedTrackIds`, `likedMediaIds`, `recentTrackIds`
and edited `playlists`.

| Function | Endpoint | Body / response |
| --- | --- | --- |
| `getUserState()` | `GET /api/me/library` | `UserState` |
| `toggleLike(kind, id)` | `POST /api/likes`, `DELETE /api/likes/:id` | `{ kind, id }` -> `boolean` |
| `addToList(mediaId, add)` | `POST /api/my-list`, `DELETE /api/my-list/:mediaId` | `{ mediaId }` -> `string[]` |
| `recordRecentlyPlayed(trackId)` | `POST /api/me/recently-played` | `{ trackId }` -> `string[]` |
| `savePlaylists(playlists)` | `PUT /api/me/playlists` | `Playlist[]` -> `void` |

## 3. Mock data files

| File | Content |
| --- | --- |
| `src/mocks/catalog.ts` | Movie and show catalog loaded from Apple RSS feeds (temporary mock source) |
| `src/mocks/extras.ts` | Deterministic episodes, cast, ratings and runtime |
| `src/mocks/music.ts` | 3 artists, 4 albums, 14 tracks, 3 playlists, 8 mood chips, sample audio URLs |

## 4. Loading, error and empty states

- `src/hooks/useAsync.ts` gives `data`, `loading`, `error` and `retry`.
- Each page shows a skeleton while loading, `ErrorState` with a retry button
  on failure, and `EmptyState` when a list is empty.
- Missing images fall back to gradient artwork in `PosterCard` and `TitleDetail`.

## 5. Places that are UI only for now

- Audio track and subtitle menu in the movie player.
- Trailer button on the detail page (shows a placeholder dialog).
- Lyrics panel on the Now Playing page.
- Downloaded tab in the Music Library.
- The Movies Chat popover.
