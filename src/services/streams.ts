/**
 * Stream URL resolver. Every video and audio source in the app goes through
 * getStreamUrl() so a real streaming backend can be connected in one place.
 */
import { SAMPLE_AUDIO_URLS, MOCK_TRACKS } from "../mocks/music";
import { hashString } from "../lib/format";
import { getMovieById } from "./movies";

/** Sample MP4 files used until the video backend exists. */
export const SAMPLE_VIDEO_URLS = [
  "https://media.w3.org/2010/05/sintel/trailer.mp4",
  "https://media.w3.org/2010/05/bunny/trailer.mp4",
];

export type StreamKind = "movie" | "episode" | "track";

/**
 * Returns a playable URL for a movie, an episode or a music track.
 *
 * BACKEND: replace this mock with GET /api/stream-url?kind=...&id=... (or a signed
 * stream URL built from API_CONFIG.streamBaseUrl) when the backend is ready.
 * Expected shape: { url: string }.
 */
export async function getStreamUrl(kind: StreamKind, id: string): Promise<string> {
  if (kind === "track") {
    const index = MOCK_TRACKS.findIndex((track) => track.id === id);
    const safeIndex = index >= 0 ? index : hashString(id);
    return SAMPLE_AUDIO_URLS[safeIndex % SAMPLE_AUDIO_URLS.length];
  }

  if (kind === "episode") {
    return SAMPLE_VIDEO_URLS[hashString(id) % SAMPLE_VIDEO_URLS.length];
  }

  // Movie: use the title's own preview URL when it has one, otherwise a sample.
  try {
    const item = await getMovieById(id);
    if (item?.videoUrl) return item.videoUrl;
  } catch {
    // Fall through to the sample URL when the catalog is offline.
  }
  return SAMPLE_VIDEO_URLS[hashString(id) % SAMPLE_VIDEO_URLS.length];
}
