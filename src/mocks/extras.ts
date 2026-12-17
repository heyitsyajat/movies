/**
 * Mock detail-page extras (episodes, cast, ratings) for movies and shows.
 * Values are generated deterministically from the title id so every title
 * keeps the same details between page loads.
 *
 * BACKEND: replace with GET /api/media/:id and GET /api/shows/:id/episodes.
 */
import type { MediaItem } from "./catalog";
import { hashString } from "../lib/format";

export interface Episode {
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

export interface CastMember {
  name: string;
  role: string;
}

export interface MediaDetails {
  mediaId: string;
  matchScore: number;
  ageRating: string;
  quality: "HD" | "4K";
  runtimeMin?: number;
  seasons?: number;
  genres: string[];
  cast: CastMember[];
  director: string;
  writers: string[];
  /** Placeholder: no trailer stream is connected yet. */
  trailerAvailable: false;
}

const EPISODE_TITLES = [
  "The Beginning",
  "Crossroads",
  "Echoes",
  "The Turn",
  "Reckoning",
  "New Dawn",
  "Hidden Doors",
  "The Long Night",
  "Aftermath",
  "Open Water",
  "Homecoming",
  "Final Light",
];

const EPISODE_SYNOPSIS = [
  "A quiet morning turns strange when an old promise comes back.",
  "Two plans collide, and nobody walks away unchanged.",
  "A small clue in the wrong hands starts to pull the whole story apart.",
  "The group splits over a choice that cannot be undone.",
  "An unexpected guest brings news that changes the rules.",
  "Everything comes together under a sky that will not stay still.",
];

const CAST_NAMES = [
  "Maya Chen",
  "Daniel Okafor",
  "Sofia Marino",
  "Elias Ward",
  "Nora Haddad",
  "Theo Lindqvist",
  "Amara Bello",
  "Jonas Reyes",
  "Priya Nair",
  "Lucas Meyer",
  "Elena Petrova",
  "Sam Whitfield",
];

const CHARACTER_NAMES = [
  "Alex",
  "Rowan",
  "Casey",
  "Morgan",
  "Jamie",
  "Riley",
  "Quinn",
  "Avery",
  "Devon",
  "Harper",
];

const DIRECTORS = [
  "Ines Calloway",
  "Marcus Feld",
  "Yuki Tanabe",
  "Rosa Delgado",
  "Owen Blackwood",
  "Leila Farouk",
];

const GENRE_EXTRAS: Record<string, string[]> = {
  movie: ["Drama", "Adventure", "Mystery"],
  tv: ["Drama", "Thriller", "Character Study"],
};

export function getSeasonCount(item: MediaItem): number {
  return 2 + (hashString(item.id) % 2);
}

export function getEpisodesMock(item: MediaItem): Episode[] {
  if (item.kind !== "tv") return [];
  const h = hashString(item.id);
  const seasons = getSeasonCount(item);
  const episodes: Episode[] = [];
  for (let season = 1; season <= seasons; season++) {
    const count = 6;
    for (let ep = 1; ep <= count; ep++) {
      const titleIndex = (h + season * 5 + ep * 3) % EPISODE_TITLES.length;
      episodes.push({
        id: `${item.id}-s${season}e${ep}`,
        showId: item.id,
        season,
        episode: ep,
        title: EPISODE_TITLES[titleIndex],
        synopsis: EPISODE_SYNOPSIS[(h + season + ep) % EPISODE_SYNOPSIS.length],
        durationMin: 38 + ((h + season * 7 + ep * 11) % 21),
        tintFrom: item.tintFrom,
        tintTo: item.tintTo,
      });
    }
  }
  return episodes;
}

export function getMediaDetailsMock(item: MediaItem): MediaDetails {
  const h = hashString(item.id);
  const genres = Array.from(new Set([item.genre, ...GENRE_EXTRAS[item.kind]])).slice(0, 3);
  const ageRatings = item.kind === "tv" ? ["TV-14", "TV-MA", "TV-PG"] : ["PG-13", "R", "PG"];
  const cast: CastMember[] = Array.from({ length: 6 }, (_, i) => ({
    name: CAST_NAMES[(h + i * 5) % CAST_NAMES.length],
    role: CHARACTER_NAMES[(h + i * 3) % CHARACTER_NAMES.length],
  }));

  return {
    mediaId: item.id,
    matchScore: 84 + (h % 16),
    ageRating: ageRatings[h % ageRatings.length],
    quality: h % 3 === 0 ? "4K" : "HD",
    runtimeMin: item.kind === "movie" ? 94 + (h % 55) : undefined,
    seasons: item.kind === "tv" ? getSeasonCount(item) : undefined,
    genres,
    cast,
    director: DIRECTORS[h % DIRECTORS.length],
    writers: [CAST_NAMES[(h + 2) % CAST_NAMES.length], CAST_NAMES[(h + 7) % CAST_NAMES.length]],
    trailerAvailable: false,
  };
}
