/**
 * User state: My List, Likes, Recently Played and playlist edits.
 *
 * Everything is stored in localStorage for now so it survives a page reload.
 * BACKEND: replace the localStorage calls with the authenticated user endpoints
 * listed in docs/BACKEND_INTEGRATION.md.
 */
import type { Playlist } from "../mocks/music";
import { mockDelay } from "./client";

export interface UserState {
  myListIds: string[];
  likedTrackIds: string[];
  likedMediaIds: string[];
  recentTrackIds: string[];
  /** Edited copies of the mock playlists, saved when a track is added or removed. */
  playlists?: Playlist[];
}

const STORAGE_KEY = "movies.userState.v1";

function emptyState(): UserState {
  return { myListIds: [], likedTrackIds: [], likedMediaIds: [], recentTrackIds: [] };
}

/** Synchronous read used to paint the first frame before any network call. */
export function readUserState(): UserState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return emptyState();
    const parsed = JSON.parse(raw) as Partial<UserState>;
    return {
      myListIds: Array.isArray(parsed.myListIds) ? parsed.myListIds : [],
      likedTrackIds: Array.isArray(parsed.likedTrackIds) ? parsed.likedTrackIds : [],
      likedMediaIds: Array.isArray(parsed.likedMediaIds) ? parsed.likedMediaIds : [],
      recentTrackIds: Array.isArray(parsed.recentTrackIds) ? parsed.recentTrackIds : [],
      playlists: Array.isArray(parsed.playlists) ? parsed.playlists : undefined,
    };
  } catch {
    return emptyState();
  }
}

function writeUserState(state: UserState): void {
  // BACKEND: replace localStorage with PATCH /api/me/library when the backend is ready.
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Storage can be full or blocked (private mode). The app still works in memory.
  }
}

export async function getUserState(): Promise<UserState> {
  // BACKEND: replace this mock with GET /api/me/library when the backend is ready.
  await mockDelay();
  return readUserState();
}

export async function toggleLike(kind: "track" | "media", id: string): Promise<boolean> {
  // BACKEND: replace this mock with POST /api/likes { kind, id } (and DELETE to unlike) when the backend is ready.
  await mockDelay(30);
  const state = readUserState();
  const key = kind === "track" ? "likedTrackIds" : "likedMediaIds";
  const exists = state[key].includes(id);
  state[key] = exists ? state[key].filter((x) => x !== id) : [id, ...state[key]];
  writeUserState(state);
  return !exists;
}

export async function addToList(mediaId: string, add = true): Promise<string[]> {
  // BACKEND: replace this mock with POST /api/my-list { mediaId } or DELETE /api/my-list/:mediaId when the backend is ready.
  await mockDelay(30);
  const state = readUserState();
  state.myListIds = add
    ? [mediaId, ...state.myListIds.filter((x) => x !== mediaId)]
    : state.myListIds.filter((x) => x !== mediaId);
  writeUserState(state);
  return state.myListIds;
}

export async function recordRecentlyPlayed(trackId: string): Promise<string[]> {
  // BACKEND: replace this mock with POST /api/me/recently-played { trackId } when the backend is ready.
  const state = readUserState();
  state.recentTrackIds = [trackId, ...state.recentTrackIds.filter((x) => x !== trackId)].slice(0, 12);
  writeUserState(state);
  return state.recentTrackIds;
}

export async function savePlaylists(playlists: Playlist[]): Promise<void> {
  // BACKEND: replace this mock with PUT /api/me/playlists when the backend is ready.
  const state = readUserState();
  state.playlists = playlists;
  writeUserState(state);
}

export function clearUserStateFields(
  fields: Array<"myListIds" | "likedTrackIds" | "likedMediaIds" | "recentTrackIds" | "playlists">
): UserState {
  const state = readUserState();
  for (const field of fields) {
    if (field === "playlists") {
      delete state.playlists;
    } else {
      state[field] = [];
    }
  }
  writeUserState(state);
  return state;
}

export function replaceUserState(raw: Partial<UserState>): UserState {
  const next: UserState = {
    myListIds: Array.isArray(raw.myListIds) ? raw.myListIds.filter((x): x is string => typeof x === "string") : [],
    likedTrackIds: Array.isArray(raw.likedTrackIds)
      ? raw.likedTrackIds.filter((x): x is string => typeof x === "string")
      : [],
    likedMediaIds: Array.isArray(raw.likedMediaIds)
      ? raw.likedMediaIds.filter((x): x is string => typeof x === "string")
      : [],
    recentTrackIds: Array.isArray(raw.recentTrackIds)
      ? raw.recentTrackIds.filter((x): x is string => typeof x === "string")
      : [],
    playlists: Array.isArray(raw.playlists) ? raw.playlists : undefined,
  };
  writeUserState(next);
  return next;
}

export function getUserStateStorageBytes(): number {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw ? new Blob([raw]).size : 0;
  } catch {
    return 0;
  }
}
