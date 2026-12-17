/**
 * Single entry point for the service layer.
 * Every function here returns mock data until the backend is connected.
 * See docs/BACKEND_INTEGRATION.md for the endpoint each function should call.
 */
export {
  getCatalog,
  getMovies,
  getShows,
  getMovieById,
  getEpisodes,
  getMediaDetails,
  getRecommendations,
  searchMovies,
  registerMediaItem,
} from "./movies";
export {
  getTracks,
  getAlbums,
  getArtists,
  getPlaylists,
  getTrackById,
  getAlbumById,
  getArtistById,
  getPlaylistById,
  getMusicHome,
  getMusicRecommendations,
  searchMusic,
} from "./music";
export type { MusicHomeData, MusicSearchResults } from "./music";
export { searchAll } from "./search";
export type { SearchAllResults } from "./search";
export { getStreamUrl } from "./streams";
export type { StreamKind } from "./streams";
export {
  getUserState,
  toggleLike,
  addToList,
  recordRecentlyPlayed,
  savePlaylists,
  readUserState,
} from "./user";
export type { UserState } from "./user";
