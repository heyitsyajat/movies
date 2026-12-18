import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import type { Album, Artist, Playlist, Track } from "../mocks/music";
import { getAlbums, getArtists, getPlaylists, getTracks } from "../services/music";
import { getStreamUrl } from "../services/streams";
import {
  readUserState,
  recordRecentlyPlayed,
  savePlaylists,
  toggleLike,
} from "../services/user";
import { clamp } from "../lib/format";
import { useSettings } from "./SettingsContext";

export type RepeatMode = "off" | "all" | "one";

interface MusicContextValue {
  // Library data (loaded through the service layer)
  loading: boolean;
  error: string | null;
  reload: () => void;
  tracks: Track[];
  albums: Album[];
  artists: Artist[];
  playlists: Playlist[];

  // Player state
  queue: string[];
  queueIndex: number;
  currentTrackId: string | null;
  currentTrack: Track | null;
  isPlaying: boolean;
  streamError: boolean;
  currentTime: number;
  duration: number;
  volume: number;
  muted: boolean;
  shuffle: boolean;
  repeat: RepeatMode;

  // Player actions
  playQueue: (trackIds: string[], startIndex: number) => void;
  playShuffled: (trackIds: string[]) => void;
  togglePlay: () => void;
  next: () => void;
  previous: () => void;
  seek: (seconds: number) => void;
  seekBy: (delta: number) => void;
  setVolume: (value: number) => void;
  toggleMute: () => void;
  toggleShuffle: () => void;
  cycleRepeat: () => void;
  playNext: (trackId: string) => void;
  addToQueue: (trackId: string) => void;
  removeFromQueue: (index: number) => void;
  clearQueue: () => void;

  // Likes and history
  likedTrackIds: string[];
  isTrackLiked: (trackId: string) => boolean;
  toggleLikeTrack: (trackId: string) => void;
  recentTrackIds: string[];

  // Playlist edits (stored locally for now)
  addTrackToPlaylist: (playlistId: string, trackId: string) => void;
  removeTrackFromPlaylist: (playlistId: string, trackId: string) => void;
  syncFromStorage: () => void;
}

const MusicContext = createContext<MusicContextValue | null>(null);

export function useMusic(): MusicContextValue {
  const ctx = useContext(MusicContext);
  if (!ctx) {
    throw new Error("useMusic must be used inside <MusicProvider>.");
  }
  return ctx;
}

export function MusicProvider({ children }: { children: ReactNode }) {
  const { settings, updateSetting } = useSettings();

  // Library data
  const [tracks, setTracks] = useState<Track[]>([]);
  const [albums, setAlbums] = useState<Album[]>([]);
  const [artists, setArtists] = useState<Artist[]>([]);
  const [playlists, setPlaylists] = useState<Playlist[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  // Player state
  const [queue, setQueue] = useState<string[]>([]);
  const [queueIndex, setQueueIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [streamUrl, setStreamUrl] = useState<string | null>(null);
  const [streamError, setStreamError] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolumeState] = useState(settings.musicVolume);
  const [muted, setMuted] = useState(settings.musicMuted);
  const [shuffle, setShuffle] = useState(settings.defaultShuffle);
  const [repeat, setRepeat] = useState<RepeatMode>(settings.defaultRepeat);

  // User state
  const [likedTrackIds, setLikedTrackIds] = useState<string[]>(() => readUserState().likedTrackIds);
  const [recentTrackIds, setRecentTrackIds] = useState<string[]>(() => readUserState().recentTrackIds);

  const audioRef = useRef<HTMLAudioElement>(null);
  const durationRef = useRef(0);
  durationRef.current = duration;

  const currentTrackId = queue.length > 0 ? queue[queueIndex] ?? null : null;
  const currentTrack = currentTrackId ? tracks.find((track) => track.id === currentTrackId) ?? null : null;

  // Load music catalogs through the service layer.
  useEffect(() => {
    let alive = true;
    setLoading(true);
    setError(null);
    Promise.all([getTracks(), getAlbums(), getArtists(), getPlaylists()])
      .then(([loadedTracks, loadedAlbums, loadedArtists, loadedPlaylists]) => {
        if (!alive) return;
        const saved = readUserState().playlists;
        setTracks(loadedTracks);
        setAlbums(loadedAlbums);
        setArtists(loadedArtists);
        setPlaylists(saved && saved.length > 0 ? saved : loadedPlaylists);
        setLoading(false);
      })
      .catch((err: unknown) => {
        if (!alive) return;
        setError(err instanceof Error ? err.message : "Could not load the music library.");
        setLoading(false);
      });
    return () => {
      alive = false;
    };
  }, [reloadKey]);

  const reload = useCallback(() => setReloadKey((value) => value + 1), []);

  // Resolve the stream URL for the current track (always through getStreamUrl).
  useEffect(() => {
    setStreamError(false);
    setStreamUrl(null);
    setCurrentTime(0);
    setDuration(currentTrack?.duration ?? 0);
    if (!currentTrackId) return;

    let alive = true;
    getStreamUrl("track", currentTrackId)
      .then((url) => {
        if (alive) setStreamUrl(url);
      })
      .catch(() => {
        if (alive) {
          setStreamError(true);
          setIsPlaying(false);
        }
      });
    return () => {
      alive = false;
    };
    // currentTrack changes with tracks loading, but only the id should re-trigger a stream load.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentTrackId]);

  // Keep the <audio> element in sync with play/pause, volume and mute state.
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || !streamUrl) return;
    audio.volume = muted ? 0 : volume;
    audio.muted = muted;
    if (isPlaying) {
      const promise = audio.play();
      if (promise) {
        promise.catch(() => {
          // Autoplay can be blocked by the browser. Source errors fire onError.
        });
      }
    } else {
      audio.pause();
    }
  }, [streamUrl, isPlaying, muted, volume]);

  // Record recently played tracks when playback starts.
  useEffect(() => {
    if (!currentTrackId || !isPlaying) return;
    setRecentTrackIds((prev) => [currentTrackId, ...prev.filter((id) => id !== currentTrackId)].slice(0, 12));
    recordRecentlyPlayed(currentTrackId).catch(() => {});
  }, [currentTrackId, isPlaying]);

  const playQueue = useCallback(
    (trackIds: string[], startIndex: number) => {
      if (trackIds.length === 0) return;
      const safeIndex = clamp(startIndex, 0, trackIds.length - 1);
      if (trackIds[safeIndex] === currentTrackId) {
        setIsPlaying((value) => !value);
        return;
      }
      setQueue([...trackIds]);
      setQueueIndex(safeIndex);
      setIsPlaying(true);
    },
    [currentTrackId]
  );

  const playShuffled = useCallback((trackIds: string[]) => {
    if (trackIds.length === 0) return;
    const start = Math.floor(Math.random() * trackIds.length);
    setShuffle(true);
    setQueue([...trackIds]);
    setQueueIndex(start);
    setIsPlaying(true);
  }, []);

  const togglePlay = useCallback(() => {
    if (!currentTrackId || streamError) return;
    const audio = audioRef.current;
    if (audio && !isPlaying && Number.isFinite(audio.duration) && audio.duration > 0) {
      if (audio.currentTime >= audio.duration - 0.05) {
        audio.currentTime = 0;
        setCurrentTime(0);
      }
    }
    setIsPlaying((value) => !value);
  }, [currentTrackId, streamError, isPlaying]);

  /** Move to the next track. fromEnded=true means the audio element reached the end. */
  const advance = useCallback(
    (fromEnded: boolean) => {
      if (queue.length === 0) return;
      const audio = audioRef.current;

      if (fromEnded && repeat === "one") {
        if (audio) {
          audio.currentTime = 0;
          audio.play().catch(() => {});
        }
        setCurrentTime(0);
        setIsPlaying(true);
        return;
      }

      if (shuffle && queue.length > 1) {
        let nextIndex = queueIndex;
        while (nextIndex === queueIndex) {
          nextIndex = Math.floor(Math.random() * queue.length);
        }
        setQueueIndex(nextIndex);
        setIsPlaying(true);
        return;
      }

      if (queueIndex < queue.length - 1) {
        setQueueIndex(queueIndex + 1);
        setIsPlaying(true);
        return;
      }

      if (repeat === "all") {
        setQueueIndex(0);
        setIsPlaying(true);
        return;
      }

      // End of queue: stop playback and rewind the current track.
      if (audio) audio.currentTime = 0;
      setCurrentTime(0);
      setIsPlaying(false);
    },
    [queue, queueIndex, shuffle, repeat]
  );

  const next = useCallback(() => advance(false), [advance]);

  const previous = useCallback(() => {
    const audio = audioRef.current;
    if (audio && audio.currentTime > 3) {
      audio.currentTime = 0;
      setCurrentTime(0);
      return;
    }
    if (queue.length === 0) return;

    if (shuffle && queue.length > 1) {
      let prevIndex = queueIndex;
      while (prevIndex === queueIndex) {
        prevIndex = Math.floor(Math.random() * queue.length);
      }
      setQueueIndex(prevIndex);
      setIsPlaying(true);
      return;
    }

    if (queueIndex > 0) {
      setQueueIndex(queueIndex - 1);
      setIsPlaying(true);
      return;
    }

    if (repeat === "all") {
      setQueueIndex(queue.length - 1);
      setIsPlaying(true);
    }
  }, [queue, queueIndex, shuffle, repeat]);

  const seek = useCallback((seconds: number) => {
    const audio = audioRef.current;
    const max = durationRef.current > 0 ? durationRef.current : Number.MAX_SAFE_INTEGER;
    const target = clamp(seconds, 0, max);
    if (audio) {
      try {
        audio.currentTime = target;
      } catch {
        // Seeking is not possible until metadata is loaded.
      }
    }
    setCurrentTime(target);
  }, []);

  const seekBy = useCallback((delta: number) => {
    const audio = audioRef.current;
    if (!audio) return;
    const knownDuration = Number.isFinite(audio.duration) && audio.duration > 0 ? audio.duration : durationRef.current;
    const max = knownDuration > 0 ? knownDuration : Number.MAX_SAFE_INTEGER;
    const target = clamp(audio.currentTime + delta, 0, max);
    try {
      audio.currentTime = target;
    } catch {
      // Ignore seek errors before metadata is loaded.
    }
    setCurrentTime(target);
  }, []);

  // Keep player volume/mute synced with Settings when updated from Settings page
  useEffect(() => {
    setVolumeState(settings.musicVolume);
  }, [settings.musicVolume]);

  useEffect(() => {
    setMuted(settings.musicMuted);
  }, [settings.musicMuted]);

  useEffect(() => {
    setShuffle(settings.defaultShuffle);
  }, [settings.defaultShuffle]);

  useEffect(() => {
    setRepeat(settings.defaultRepeat);
  }, [settings.defaultRepeat]);

  const setVolume = useCallback(
    (value: number) => {
      const nextVolume = clamp(value, 0, 1);
      setVolumeState(nextVolume);
      updateSetting("musicVolume", nextVolume);
      if (nextVolume > 0) {
        setMuted(false);
        updateSetting("musicMuted", false);
      }
    },
    [updateSetting]
  );

  const toggleMute = useCallback(() => {
    setMuted((value) => {
      const next = !value;
      updateSetting("musicMuted", next);
      return next;
    });
  }, [updateSetting]);

  const toggleShuffle = useCallback(() => setShuffle((value) => !value), []);
  const cycleRepeat = useCallback(() => {
    setRepeat((value) => (value === "off" ? "all" : value === "all" ? "one" : "off"));
  }, []);

  const playNext = useCallback(
    (trackId: string) => {
      if (queue.length === 0) {
        setQueue([trackId]);
        setQueueIndex(0);
        setIsPlaying(true);
        return;
      }
      const nextQueue = [...queue];
      nextQueue.splice(queueIndex + 1, 0, trackId);
      setQueue(nextQueue);
    },
    [queue, queueIndex]
  );

  const addToQueue = useCallback(
    (trackId: string) => {
      if (queue.length === 0) {
        setQueue([trackId]);
        setQueueIndex(0);
        return;
      }
      setQueue([...queue, trackId]);
    },
    [queue]
  );

  const removeFromQueue = useCallback(
    (index: number) => {
      if (index < 0 || index >= queue.length) return;
      const nextQueue = queue.filter((_, i) => i !== index);
      if (nextQueue.length === 0) {
        setQueue([]);
        setQueueIndex(0);
        setIsPlaying(false);
        setCurrentTime(0);
        return;
      }
      if (index < queueIndex) {
        setQueue(nextQueue);
        setQueueIndex(queueIndex - 1);
      } else if (index === queueIndex) {
        setQueue(nextQueue);
        setQueueIndex(Math.min(queueIndex, nextQueue.length - 1));
        setIsPlaying(true);
      } else {
        setQueue(nextQueue);
      }
    },
    [queue, queueIndex]
  );

  const clearQueue = useCallback(() => {
    const audio = audioRef.current;
    if (audio) audio.pause();
    setQueue([]);
    setQueueIndex(0);
    setIsPlaying(false);
    setCurrentTime(0);
  }, []);

  // Likes (localStorage for now, through the user service).
  const isTrackLiked = useCallback((trackId: string) => likedTrackIds.includes(trackId), [likedTrackIds]);

  const toggleLikeTrack = useCallback((trackId: string) => {
    setLikedTrackIds((prev) =>
      prev.includes(trackId) ? prev.filter((id) => id !== trackId) : [trackId, ...prev]
    );
    toggleLike("track", trackId).catch(() => {
      // Revert the optimistic update when the request fails.
      setLikedTrackIds((prev) =>
        prev.includes(trackId) ? prev.filter((id) => id !== trackId) : [trackId, ...prev]
      );
    });
  }, []);

  // Playlist edits.
  const persistPlaylists = useCallback((nextPlaylists: Playlist[]) => {
    setPlaylists(nextPlaylists);
    savePlaylists(nextPlaylists).catch(() => {});
  }, []);

  const addTrackToPlaylist = useCallback(
    (playlistId: string, trackId: string) => {
      const nextPlaylists = playlists.map((playlist) =>
        playlist.id === playlistId && !playlist.trackIds.includes(trackId)
          ? { ...playlist, trackIds: [...playlist.trackIds, trackId] }
          : playlist
      );
      persistPlaylists(nextPlaylists);
    },
    [playlists, persistPlaylists]
  );

  const removeTrackFromPlaylist = useCallback(
    (playlistId: string, trackId: string) => {
      const nextPlaylists = playlists.map((playlist) =>
        playlist.id === playlistId
          ? { ...playlist, trackIds: playlist.trackIds.filter((id) => id !== trackId) }
          : playlist
      );
      persistPlaylists(nextPlaylists);
    },
    [playlists, persistPlaylists]
  );

  const syncFromStorage = useCallback(() => {
    const userState = readUserState();
    setLikedTrackIds(userState.likedTrackIds);
    setRecentTrackIds(userState.recentTrackIds);
    if (userState.playlists && userState.playlists.length > 0) {
      setPlaylists(userState.playlists);
    } else {
      getPlaylists()
        .then((loaded) => setPlaylists(loaded))
        .catch(() => {});
    }
  }, []);

  // Keyboard shortcuts: Space, arrows, M, N, P. Ignored while typing or in dialogs.
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (!settings.keyboardShortcuts) return;
      if (!currentTrackId) return;
      if (window.location.hash.startsWith("#/watch")) return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;

      const target = e.target as HTMLElement | null;
      if (target) {
        const tag = target.tagName;
        if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || target.isContentEditable) return;
      }
      if (document.querySelector('[role="dialog"][aria-modal="true"]')) return;

      switch (e.key) {
        case " ":
          e.preventDefault();
          togglePlay();
          break;
        case "ArrowRight":
          e.preventDefault();
          seekBy(5);
          break;
        case "ArrowLeft":
          e.preventDefault();
          seekBy(-5);
          break;
        case "m":
        case "M":
          toggleMute();
          break;
        case "n":
        case "N":
          next();
          break;
        case "p":
        case "P":
          previous();
          break;
        default:
          break;
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [settings.keyboardShortcuts, currentTrackId, togglePlay, seekBy, toggleMute, next, previous]);

  const value: MusicContextValue = {
    loading,
    error,
    reload,
    tracks,
    albums,
    artists,
    playlists,
    queue,
    queueIndex,
    currentTrackId,
    currentTrack,
    isPlaying,
    streamError,
    currentTime,
    duration,
    volume,
    muted,
    shuffle,
    repeat,
    playQueue,
    playShuffled,
    togglePlay,
    next,
    previous,
    seek,
    seekBy,
    setVolume,
    toggleMute,
    toggleShuffle,
    cycleRepeat,
    playNext,
    addToQueue,
    removeFromQueue,
    clearQueue,
    likedTrackIds,
    isTrackLiked,
    toggleLikeTrack,
    recentTrackIds,
    addTrackToPlaylist,
    removeTrackFromPlaylist,
    syncFromStorage,
  };

  return (
    <MusicContext.Provider value={value}>
      <audio
        ref={audioRef}
        src={streamUrl ?? undefined}
        preload="metadata"
        onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
        onLoadedMetadata={(e) => {
          const realDuration = e.currentTarget.duration;
          if (Number.isFinite(realDuration) && realDuration > 0) {
            setDuration(realDuration);
          }
        }}
        onEnded={() => advance(true)}
        onError={() => {
          if (streamUrl) {
            setStreamError(true);
            setIsPlaying(false);
          }
        }}
      />
      {children}
    </MusicContext.Provider>
  );
}
