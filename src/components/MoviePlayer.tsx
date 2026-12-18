import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type MouseEvent as ReactMouseEvent,
  type TouchEvent as ReactTouchEvent,
} from "react";
import {
  ArrowLeft,
  Check,
  Gauge,
  Languages,
  ListMusic,
  Loader2,
  Maximize,
  Minimize,
  Pause,
  PictureInPicture2,
  Play,
  RotateCcw,
  RotateCw,
  SkipBack,
  SkipForward,
  Volume1,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import { useAsync } from "../hooks/useAsync";
import { getEpisodes, getMovieById } from "../services/movies";
import { getStreamUrl, SAMPLE_VIDEO_URLS } from "../services/streams";
import { clamp, formatTime, hashString } from "../lib/format";
import { useSettings } from "../context/SettingsContext";
import { SectionToggle } from "./SectionToggle";
import { ErrorState } from "./AsyncStates";

const SPEEDS = [0.5, 0.75, 1, 1.25, 1.5, 2];
const SUBTITLE_OPTIONS = ["Off", "English"];

const CONTROL_BUTTON =
  "flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-full text-white/85 transition-colors hover:bg-white/15 hover:text-white cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white disabled:cursor-default disabled:opacity-30";

const BOTTOM_ICON_BUTTON =
  "flex h-9 w-9 items-center justify-center rounded-full text-white/80 transition-colors hover:bg-white/15 hover:text-white cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white disabled:cursor-default disabled:opacity-30";

type OpenMenu = "audio" | "episodes" | "speed" | null;

interface MoviePlayerProps {
  id: string;
  epParam: string | null;
  onExit: (id: string) => void;
}

/**
 * Full-window Netflix-style video player for movies and show episodes.
 * Uses the native HTML5 <video> element. The source comes from getStreamUrl().
 */
export function MoviePlayer({ id, epParam, onExit }: MoviePlayerProps) {
  const { settings } = useSettings();
  const containerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const barRef = useRef<HTMLDivElement>(null);

  const { data, loading, error, retry } = useAsync(async () => {
    const item = await getMovieById(id);
    if (!item) return null;
    const episodes = item.kind === "tv" ? await getEpisodes(id) : [];
    return { item, episodes };
  }, [id]);

  const item = data?.item ?? null;
  const episodes = data?.episodes ?? [];
  const isShow = Boolean(item && item.kind === "tv" && episodes.length > 0);

  // Episode selection
  const [epIndex, setEpIndex] = useState(0);
  useEffect(() => {
    if (!data || data.episodes.length === 0) return;
    const found = epParam ? data.episodes.findIndex((episode) => episode.id === epParam) : -1;
    setEpIndex(found >= 0 ? found : 0);
  }, [data, epParam]);

  const safeEpIndex = episodes.length > 0 ? clamp(epIndex, 0, episodes.length - 1) : 0;
  const currentEpisode = isShow ? episodes[safeEpIndex] ?? null : null;
  const nextEpisode = isShow && safeEpIndex < episodes.length - 1 ? episodes[safeEpIndex + 1] : null;
  const currentEpisodeId = currentEpisode?.id ?? null;

  // Stream source (always through getStreamUrl)
  const [stream, setStream] = useState<{ loading: boolean; url: string | null; error: boolean }>({
    loading: true,
    url: null,
    error: false,
  });
  const [fallbackUrl, setFallbackUrl] = useState<string | null>(null);

  useEffect(() => {
    if (!item) return;
    let alive = true;
    setFallbackUrl(null);
    setStream({ loading: true, url: null, error: false });
    const request = currentEpisodeId
      ? getStreamUrl("episode", currentEpisodeId)
      : getStreamUrl("movie", item.id);
    request
      .then((url) => {
        if (alive) setStream({ loading: false, url, error: false });
      })
      .catch(() => {
        if (alive) setStream({ loading: false, url: null, error: true });
      });
    return () => {
      alive = false;
    };
  }, [item, currentEpisodeId]);

  const videoSrc = fallbackUrl ?? stream.url;

  // Playback state (initialized from persisted settings)
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(() => settings.defaultVideoVolume);
  const [muted, setMuted] = useState(() => settings.startVideoMuted);
  const [playbackRate, setPlaybackRate] = useState(() => settings.defaultPlaybackSpeed);
  const [videoError, setVideoError] = useState(false);

  // UI state
  const [controlsVisible, setControlsVisible] = useState(true);
  const [openMenu, setOpenMenu] = useState<OpenMenu>(null);
  const [hoverBar, setHoverBar] = useState<{ percent: number; time: number } | null>(null);
  const [selectedSubtitle, setSelectedSubtitle] = useState<string>(() => settings.defaultSubtitles);
  const [nextDismissed, setNextDismissed] = useState(false);
  const [skipFlash, setSkipFlash] = useState<"back" | "forward" | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const isPlayingRef = useRef(false);
  isPlayingRef.current = isPlaying;
  const controlsVisibleRef = useRef(true);
  controlsVisibleRef.current = controlsVisible;
  const menuOpenRef = useRef(false);
  menuOpenRef.current = openMenu !== null;
  const hideTimer = useRef<number | null>(null);
  const singleTapTimer = useRef<number | null>(null);
  const lastTapRef = useRef<{ time: number; side: "left" | "right" } | null>(null);
  const flashTimer = useRef<number | null>(null);

  const remaining = duration > 0 ? Math.max(0, duration - currentTime) : Infinity;
  const showNextCard =
    settings.autoplayNextEpisode &&
    Boolean(nextEpisode) &&
    !nextDismissed &&
    duration > 0 &&
    currentTime > 0 &&
    remaining <= 10;
  const countdown = Number.isFinite(remaining) ? Math.ceil(remaining) : 0;

  const bumpActivity = useCallback(() => {
    setControlsVisible(true);
    if (hideTimer.current) window.clearTimeout(hideTimer.current);
    hideTimer.current = window.setTimeout(() => {
      if (isPlayingRef.current && !menuOpenRef.current) {
        setControlsVisible(false);
      }
    }, 3200);
  }, []);

  // True fullscreen attempt when the player opens.
  useEffect(() => {
    const el = containerRef.current;
    if (el?.requestFullscreen && !document.fullscreenElement) {
      el.requestFullscreen().catch(() => {
        // Browsers may decline without a direct user gesture. The player still fills the window.
      });
    }
  }, []);

  useEffect(() => {
    const onChange = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener("fullscreenchange", onChange);
    return () => document.removeEventListener("fullscreenchange", onChange);
  }, []);

  // Auto-hide controls after a few seconds of no mouse or keyboard activity while playing.
  useEffect(() => {
    if (!isPlaying || openMenu !== null || showNextCard) {
      setControlsVisible(true);
      if (hideTimer.current) window.clearTimeout(hideTimer.current);
      return;
    }
    bumpActivity();
  }, [isPlaying, openMenu, showNextCard, bumpActivity]);

  useEffect(() => {
    const onActivity = () => bumpActivity();
    window.addEventListener("mousemove", onActivity);
    window.addEventListener("mousedown", onActivity);
    window.addEventListener("touchstart", onActivity, { passive: true });
    window.addEventListener("keydown", onActivity);
    return () => {
      window.removeEventListener("mousemove", onActivity);
      window.removeEventListener("mousedown", onActivity);
      window.removeEventListener("touchstart", onActivity);
      window.removeEventListener("keydown", onActivity);
    };
  }, [bumpActivity]);

  useEffect(
    () => () => {
      if (hideTimer.current) window.clearTimeout(hideTimer.current);
      if (singleTapTimer.current) window.clearTimeout(singleTapTimer.current);
      if (flashTimer.current) window.clearTimeout(flashTimer.current);
    },
    []
  );

  // Load and optionally autoplay when the source changes.
  useEffect(() => {
    const video = videoRef.current;
    if (!video || !videoSrc) return;
    setVideoError(false);
    setNextDismissed(false);
    setCurrentTime(0);
    setDuration(0);
    video.load();
    if (settings.autoplayVideo) {
      const promise = video.play();
      if (promise) {
        promise.catch(() => {
          // Autoplay can be blocked. The play button and keyboard still work.
        });
      }
    }
  }, [videoSrc, settings.autoplayVideo]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    video.volume = volume;
    video.muted = muted;
    video.playbackRate = playbackRate;
  }, [volume, muted, playbackRate, videoSrc]);

  const togglePlay = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) {
      if (video.ended || (Number.isFinite(video.duration) && video.duration > 0 && video.currentTime >= video.duration - 0.05)) {
        video.currentTime = 0;
      }
      const promise = video.play();
      if (promise) promise.catch(() => {});
    } else {
      video.pause();
    }
    bumpActivity();
  }, [bumpActivity]);

  const skipBy = useCallback(
    (delta: number) => {
      const video = videoRef.current;
      if (!video) return;
      const max = Number.isFinite(video.duration) && video.duration > 0 ? video.duration : Number.MAX_SAFE_INTEGER;
      const target = clamp((video.currentTime || 0) + delta, 0, max);
      try {
        video.currentTime = target;
      } catch {
        // Ignore seek errors before metadata loads.
      }
      setCurrentTime(target);
      bumpActivity();
    },
    [bumpActivity]
  );

  const changeVolume = useCallback(
    (delta: number) => {
      setVolume((value) => clamp(value + delta, 0, 1));
      setMuted(false);
      bumpActivity();
    },
    [bumpActivity]
  );

  const toggleFullscreen = useCallback(() => {
    const el = containerRef.current;
    if (!el) return;
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
    } else if (el.requestFullscreen) {
      el.requestFullscreen().catch(() => {});
    }
    bumpActivity();
  }, [bumpActivity]);

  const togglePiP = useCallback(async () => {
    const video = videoRef.current;
    if (!video) return;
    try {
      if (document.pictureInPictureElement) {
        await document.exitPictureInPicture();
      } else if (document.pictureInPictureEnabled) {
        await video.requestPictureInPicture();
      }
    } catch {
      // Picture-in-picture is not available in this browser or for this source.
    }
  }, []);

  const exitPlayer = useCallback(() => {
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
    }
    onExit(id);
  }, [id, onExit]);

  const goToEpisode = useCallback(
    (nextIndex: number) => {
      if (!data || nextIndex < 0 || nextIndex >= data.episodes.length) return;
      const episode = data.episodes[nextIndex];
      setEpIndex(nextIndex);
      setOpenMenu(null);
      setNextDismissed(false);
      setCurrentTime(0);
      setDuration(0);
      window.history.replaceState(null, "", `#/watch/${id}?ep=${encodeURIComponent(episode.id)}`);
    },
    [data, id]
  );

  // Keyboard shortcuts for the player.
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable)
      ) {
        if (e.key === "Escape") exitPlayer();
        return;
      }

      switch (e.key) {
        case " ":
        case "k":
        case "K":
          e.preventDefault();
          togglePlay();
          break;
        case "j":
        case "J":
          skipBy(-10);
          break;
        case "l":
        case "L":
          skipBy(10);
          break;
        case "ArrowLeft":
          e.preventDefault();
          skipBy(-5);
          break;
        case "ArrowRight":
          e.preventDefault();
          skipBy(5);
          break;
        case "ArrowUp":
          e.preventDefault();
          changeVolume(0.05);
          break;
        case "ArrowDown":
          e.preventDefault();
          changeVolume(-0.05);
          break;
        case "f":
        case "F":
          toggleFullscreen();
          break;
        case "m":
        case "M":
          setMuted((value) => !value);
          break;
        case "Escape":
          if (menuOpenRef.current) {
            setOpenMenu(null);
            return;
          }
          exitPlayer();
          break;
        default:
          break;
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [togglePlay, skipBy, changeVolume, toggleFullscreen, exitPlayer]);

  // Auto-advance when the next-episode countdown reaches zero.
  useEffect(() => {
    if (!showNextCard || !nextEpisode) return;
    if (remaining <= 0.05) {
      goToEpisode(safeEpIndex + 1);
    }
  }, [showNextCard, nextEpisode, remaining, safeEpIndex, goToEpisode]);

  const handleEnded = () => {
    setIsPlaying(false);
    setControlsVisible(true);
    if (settings.autoplayNextEpisode && isShow && safeEpIndex < episodes.length - 1) {
      goToEpisode(safeEpIndex + 1);
    }
  };

  // Mobile gestures: single tap toggles controls, double tap on a side skips 10 seconds.
  const handleTouchEnd = (e: ReactTouchEvent<HTMLDivElement>) => {
    const target = e.target as HTMLElement;
    if (target.closest("[data-player-controls]")) return;
    const touch = e.changedTouches[0];
    const rect = containerRef.current?.getBoundingClientRect();
    if (!touch || !rect) return;
    const side: "left" | "right" = touch.clientX - rect.left < rect.width / 2 ? "left" : "right";
    const now = Date.now();
    const last = lastTapRef.current;

    if (last && last.side === side && now - last.time < 320) {
      if (singleTapTimer.current) {
        window.clearTimeout(singleTapTimer.current);
        singleTapTimer.current = null;
      }
      lastTapRef.current = null;
      skipBy(side === "left" ? -10 : 10);
      setSkipFlash(side === "left" ? "back" : "forward");
      if (flashTimer.current) window.clearTimeout(flashTimer.current);
      flashTimer.current = window.setTimeout(() => setSkipFlash(null), 600);
      return;
    }

    lastTapRef.current = { time: now, side };
    if (singleTapTimer.current) window.clearTimeout(singleTapTimer.current);
    singleTapTimer.current = window.setTimeout(() => {
      singleTapTimer.current = null;
      if (controlsVisibleRef.current) {
        if (isPlayingRef.current) {
          if (hideTimer.current) window.clearTimeout(hideTimer.current);
          setControlsVisible(false);
        }
      } else {
        bumpActivity();
      }
    }, 300);
  };

  // Progress bar interactions with hover time preview.
  const handleBarMove = (e: ReactMouseEvent<HTMLDivElement>) => {
    const rect = barRef.current?.getBoundingClientRect();
    if (!rect || rect.width <= 0 || duration <= 0) return;
    const ratio = clamp((e.clientX - rect.left) / rect.width, 0, 1);
    setHoverBar({ percent: ratio * 100, time: ratio * duration });
  };

  const handleBarClick = (e: ReactMouseEvent<HTMLDivElement>) => {
    const rect = barRef.current?.getBoundingClientRect();
    const video = videoRef.current;
    if (!rect || !video || duration <= 0) return;
    const ratio = clamp((e.clientX - rect.left) / rect.width, 0, 1);
    const target = ratio * duration;
    try {
      video.currentTime = target;
    } catch {
      // Ignore seek errors before metadata loads.
    }
    setCurrentTime(target);
    bumpActivity();
  };

  // ----- Early states (still show the section toggle and a Back button) -----
  if (loading || error || !item) {
    return (
      <div
        ref={containerRef}
        className="fixed inset-0 z-[100] flex items-center justify-center bg-black px-6 text-white"
      >
        <div data-player-controls className="absolute left-4 top-4 z-10">
          <button
            type="button"
            onClick={exitPlayer}
            aria-label="Back"
            className="flex h-10 w-10 items-center justify-center rounded-full bg-black/60 text-white ring-1 ring-white/15 transition-colors hover:bg-black/85 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
        </div>
        <div data-player-controls className="absolute right-4 top-4 z-10">
          <SectionToggle section="movies" size="sm" />
        </div>

        {loading ? (
          <div className="flex flex-col items-center gap-3 text-center" role="status">
            <Loader2 className="h-8 w-8 animate-spin text-white/80" />
            <p className="text-sm text-white/70">Loading player…</p>
          </div>
        ) : error ? (
          <div className="w-full max-w-md">
            <ErrorState message={error} onRetry={retry} />
          </div>
        ) : (
          <div className="max-w-md text-center">
            <p className="text-xl font-bold">Title not found</p>
            <p className="mt-1 text-sm text-white/55">This movie or show is not in the catalog.</p>
            <button
              type="button"
              onClick={exitPlayer}
              className="mt-5 h-10 rounded-full bg-white px-5 text-sm font-semibold text-black transition-colors hover:bg-white/90 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              Go back
            </button>
          </div>
        )}
      </div>
    );
  }

  const title = currentEpisode
    ? `S${currentEpisode.season}:E${currentEpisode.episode} · ${currentEpisode.title}`
    : item.title;
  const subtitle = currentEpisode ? item.title : item.genre;
  const percent = duration > 0 ? clamp((currentTime / duration) * 100, 0, 100) : 0;
  const VolumeIcon = muted || volume === 0 ? VolumeX : volume < 0.5 ? Volume1 : Volume2;
  const remainingLabel = `-${formatTime(duration > 0 ? Math.max(0, duration - currentTime) : 0)}`;

  return (
    <div
      ref={containerRef}
      className="fixed inset-0 z-[100] select-none overflow-hidden bg-black text-white"
      style={{ cursor: controlsVisible ? "default" : "none" }}
      onTouchEnd={handleTouchEnd}
    >
      {/* Video element */}
      {videoSrc ? (
        <video
          ref={videoRef}
          key={`${videoSrc}-${safeEpIndex}`}
          src={videoSrc}
          playsInline
          preload="auto"
          className="absolute inset-0 h-full w-full bg-black object-contain"
          onClick={togglePlay}
          onLoadedMetadata={(e) => {
            const realDuration = e.currentTarget.duration;
            setDuration(Number.isFinite(realDuration) && realDuration > 0 ? realDuration : 0);
            e.currentTarget.volume = volume;
            e.currentTarget.muted = muted;
            e.currentTarget.playbackRate = playbackRate;
          }}
          onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
          onPlay={() => {
            setIsPlaying(true);
          }}
          onPause={() => setIsPlaying(false)}
          onEnded={handleEnded}
          onError={() => {
            if (!fallbackUrl) {
              const seed = hashString(`${id}-${currentEpisodeId ?? "movie"}`);
              setFallbackUrl(SAMPLE_VIDEO_URLS[seed % SAMPLE_VIDEO_URLS.length]);
            } else {
              setVideoError(true);
            }
          }}
        />
      ) : null}

      {/* Loading / error overlays */}
      {stream.loading && !videoError && (
        <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center" role="status">
          <Loader2 className="h-10 w-10 animate-spin text-white/80" />
        </div>
      )}

      {videoError && (
        <div className="absolute inset-0 z-20 flex items-center justify-center bg-black/80 px-6">
          <div className="max-w-md text-center">
            <p className="text-lg font-bold">This video could not be loaded</p>
            <p className="mt-1 text-sm text-white/60">
              The sample video source is not available right now. Try again, or go back to the details page.
            </p>
            <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => {
                  setVideoError(false);
                  setFallbackUrl(null);
                  setStream((prev) => ({ ...prev }));
                  const request = currentEpisodeId
                    ? getStreamUrl("episode", currentEpisodeId)
                    : getStreamUrl("movie", item.id);
                  request
                    .then((url) => setStream({ loading: false, url, error: false }))
                    .catch(() => setStream({ loading: false, url: null, error: true }));
                }}
                className="h-10 rounded-full bg-white px-5 text-sm font-semibold text-black cursor-pointer"
              >
                Try again
              </button>
              <button
                type="button"
                onClick={exitPlayer}
                className="h-10 rounded-full bg-white/15 px-5 text-sm font-semibold text-white cursor-pointer"
              >
                Back to details
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Top gradient bar: back arrow, title, section toggle */}
      <div
        data-player-controls
        className={`absolute inset-x-0 top-0 z-30 flex items-start justify-between gap-4 bg-gradient-to-b from-black/90 via-black/45 to-transparent px-4 pb-16 pt-4 transition-opacity duration-300 lg:px-8 lg:pt-6 ${
          controlsVisible ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
      >
        <div className="flex min-w-0 items-center gap-3">
          <button
            type="button"
            onClick={exitPlayer}
            aria-label="Back to details"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-white transition-colors hover:bg-white/15 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            <ArrowLeft className="h-6 w-6" />
          </button>
          <div className="min-w-0">
            <p className="truncate text-base font-bold text-white lg:text-xl">{title}</p>
            <p className="truncate text-xs text-white/65 lg:text-sm">{subtitle}</p>
          </div>
        </div>
        <div className="shrink-0">
          <SectionToggle section="movies" size="sm" />
        </div>
      </div>

      {/* Skip feedback for mobile double tap */}
      {skipFlash && (
        <div
          className={`animate-skip-flash pointer-events-none absolute top-1/2 z-30 flex -translate-y-1/2 flex-col items-center gap-1 rounded-2xl bg-black/60 px-5 py-4 text-white backdrop-blur-sm ${
            skipFlash === "back" ? "left-6 lg:left-16" : "right-6 lg:right-16"
          }`}
          aria-hidden="true"
        >
          {skipFlash === "back" ? <RotateCcw className="h-7 w-7" /> : <RotateCw className="h-7 w-7" />}
          <span className="text-xs font-semibold">10 seconds</span>
        </div>
      )}

      {/* Next episode card */}
      {showNextCard && nextEpisode && (
        <div
          data-player-controls
          className="animate-slide-up absolute bottom-32 right-4 z-30 w-[280px] max-w-[calc(100vw-32px)] rounded-2xl border border-white/15 bg-[#0c0c10]/95 p-4 shadow-2xl backdrop-blur-xl lg:bottom-36 lg:right-8"
          role="region"
          aria-label="Next episode"
        >
          <div className="flex items-start justify-between gap-2">
            <p className="text-xs font-semibold uppercase tracking-wider text-white/60">
              Next Episode • in {Math.max(countdown, 0)}s
            </p>
            <button
              type="button"
              onClick={() => setNextDismissed(true)}
              aria-label="Dismiss next episode"
              className="-mr-1 -mt-1 flex h-7 w-7 items-center justify-center rounded-full text-white/60 transition-colors hover:bg-white/10 hover:text-white cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <button
            type="button"
            onClick={() => goToEpisode(safeEpIndex + 1)}
            className="mt-2 flex w-full items-center gap-3 rounded-xl text-left transition-colors hover:bg-white/[0.06] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            <div
              className="relative flex h-14 w-24 shrink-0 items-center justify-center overflow-hidden rounded-lg ring-1 ring-white/15"
              style={{ background: `linear-gradient(145deg, ${nextEpisode.tintFrom}, ${nextEpisode.tintTo})` }}
            >
              <Play className="h-5 w-5 fill-white text-white drop-shadow" />
            </div>
            <span className="min-w-0">
              <span className="block truncate text-sm font-semibold text-white">
                S{nextEpisode.season}:E{nextEpisode.episode} {nextEpisode.title}
              </span>
              <span className="mt-0.5 block text-xs text-white/55">{nextEpisode.durationMin} min</span>
            </span>
          </button>
        </div>
      )}

      {/* Bottom control bar */}
      <div
        data-player-controls
        className={`absolute inset-x-0 bottom-0 z-30 bg-gradient-to-t from-black via-black/75 to-transparent px-4 pb-3 pt-20 transition-opacity duration-300 lg:px-8 lg:pb-5 ${
          controlsVisible ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
      >
        <div className="relative">
          {/* Menu panels pop up above the control bar */}
          {openMenu && (
            <div className="menu-panel animate-slide-up absolute bottom-full right-0 z-40 mb-2 w-72 max-w-[calc(100vw-32px)] rounded-2xl p-2 text-white">
              {openMenu === "audio" && (
                <div>
                  <p className="px-2 pb-1 text-[11px] font-semibold uppercase tracking-wider text-white/45">
                    Audio
                  </p>
                  <div className="menu-item flex items-center justify-between rounded-xl px-3 py-2 text-white">
                    <span>English</span>
                    <Check className="h-4 w-4" />
                  </div>
                  <div className="my-1.5 border-t border-white/10" />
                  <p className="px-2 pb-1 text-[11px] font-semibold uppercase tracking-wider text-white/45">
                    Subtitles
                  </p>
                  {SUBTITLE_OPTIONS.map((option) => (
                    <button
                      key={option}
                      type="button"
                      onClick={() => setSelectedSubtitle(option)}
                      className="menu-item flex w-full items-center justify-between rounded-xl px-3 py-2 text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                    >
                      <span>{option}</span>
                      {selectedSubtitle === option && <Check className="h-4 w-4" />}
                    </button>
                  ))}
                  <p className="px-3 pt-2 text-[11px] leading-relaxed text-white/40">
                    Audio tracks and subtitles are UI only for now.
                  </p>
                </div>
              )}

              {openMenu === "speed" && (
                <div>
                  <p className="px-2 pb-1 text-[11px] font-semibold uppercase tracking-wider text-white/45">
                    Playback speed
                  </p>
                  {SPEEDS.map((speed) => (
                    <button
                      key={speed}
                      type="button"
                      onClick={() => {
                        setPlaybackRate(speed);
                        setOpenMenu(null);
                      }}
                      className="menu-item flex w-full items-center justify-between rounded-xl px-3 py-2 text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                    >
                      <span>{speed === 1 ? "Normal (1x)" : `${speed}x`}</span>
                      {playbackRate === speed && <Check className="h-4 w-4" />}
                    </button>
                  ))}
                </div>
              )}

              {openMenu === "episodes" && (
                <div>
                  <p className="px-2 pb-1 text-[11px] font-semibold uppercase tracking-wider text-white/45">
                    Episodes
                  </p>
                  <div className="scrollbar-hide max-h-72 overflow-y-auto">
                    {episodes.map((episode, index) => {
                      const active = index === safeEpIndex;
                      return (
                        <button
                          key={episode.id}
                          type="button"
                          onClick={() => goToEpisode(index)}
                          className={`menu-item flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white ${
                            active ? "text-white" : ""
                          }`}
                        >
                          <span
                            className="flex h-9 w-14 shrink-0 items-center justify-center rounded-md text-[10px] font-bold text-white/80 ring-1 ring-white/10"
                            style={{ background: `linear-gradient(145deg, ${episode.tintFrom}, ${episode.tintTo})` }}
                          >
                            S{episode.season}:E{episode.episode}
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="block truncate text-sm font-medium">{episode.title}</span>
                            <span className="block text-[11px] text-white/50">{episode.durationMin} min</span>
                          </span>
                          {active && <Check className="h-4 w-4 shrink-0 text-[#8ed82c]" />}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Progress bar with hover preview tooltip */}
          <div className="group/seek relative pb-3 pt-2">
            {hoverBar && (
              <div
                className="pointer-events-none absolute -top-5 z-10 -translate-x-1/2 rounded-md bg-black/90 px-2 py-1 text-xs font-medium tabular-nums text-white shadow-lg ring-1 ring-white/15"
                style={{ left: `${hoverBar.percent}%` }}
              >
                {formatTime(hoverBar.time)}
              </div>
            )}
            <div
              ref={barRef}
              role="slider"
              tabIndex={0}
              aria-label="Seek"
              aria-valuemin={0}
              aria-valuemax={Math.round(duration)}
              aria-valuenow={Math.round(currentTime)}
              aria-valuetext={`${formatTime(currentTime)} of ${formatTime(duration)}`}
              onMouseMove={handleBarMove}
              onMouseLeave={() => setHoverBar(null)}
              onClick={handleBarClick}
              onKeyDown={(e) => {
                if (e.key === "ArrowLeft") {
                  e.preventDefault();
                  skipBy(-5);
                } else if (e.key === "ArrowRight") {
                  e.preventDefault();
                  skipBy(5);
                }
              }}
              className="relative flex h-5 cursor-pointer items-center focus-visible:outline-none"
            >
              <div className="relative h-1 w-full overflow-hidden rounded-full bg-white/25 transition-all group-hover/seek:h-1.5">
                <div className="absolute inset-y-0 left-0 rounded-full bg-white" style={{ width: `${percent}%` }} />
              </div>
              <span
                className="pointer-events-none absolute top-1/2 h-3.5 w-3.5 -translate-y-1/2 rounded-full bg-white opacity-0 shadow transition-opacity group-hover/seek:opacity-100 group-focus-visible/seek:opacity-100"
                style={{ left: `calc(${percent}% - 7px)` }}
                aria-hidden="true"
              />
            </div>
          </div>

          {/* Controls row */}
          <div className="flex flex-wrap items-center gap-x-1 gap-y-2 lg:gap-x-2">
            <button type="button" onClick={togglePlay} aria-label={isPlaying ? "Pause" : "Play"} className={CONTROL_BUTTON}>
              {isPlaying ? <Pause className="h-6 w-6 fill-current" /> : <Play className="ml-0.5 h-6 w-6 fill-current" />}
            </button>
            <button type="button" onClick={() => skipBy(-10)} aria-label="Skip back 10 seconds" className={`${CONTROL_BUTTON} relative`}>
              <RotateCcw className="h-5 w-5" />
              <span className="pointer-events-none absolute text-[8px] font-bold">10</span>
            </button>
            <button type="button" onClick={() => skipBy(10)} aria-label="Skip forward 10 seconds" className={`${CONTROL_BUTTON} relative`}>
              <RotateCw className="h-5 w-5" />
              <span className="pointer-events-none absolute text-[8px] font-bold">10</span>
            </button>

            {isShow && (
              <>
                <button
                  type="button"
                  onClick={() => goToEpisode(safeEpIndex - 1)}
                  disabled={safeEpIndex <= 0}
                  aria-label="Previous episode"
                  className={CONTROL_BUTTON}
                >
                  <SkipBack className="h-5 w-5 fill-current" />
                </button>
                <button
                  type="button"
                  onClick={() => goToEpisode(safeEpIndex + 1)}
                  disabled={safeEpIndex >= episodes.length - 1}
                  aria-label="Next episode"
                  className={CONTROL_BUTTON}
                >
                  <SkipForward className="h-5 w-5 fill-current" />
                </button>
              </>
            )}

            <button
              type="button"
              onClick={() => setMuted((value) => !value)}
              aria-label={muted ? "Unmute" : "Mute"}
              className={`${BOTTOM_ICON_BUTTON} sm:hidden`}
            >
              <VolumeIcon className="h-5 w-5" />
            </button>

            <div className="hidden items-center gap-1 sm:flex">
              <button
                type="button"
                onClick={() => setMuted((value) => !value)}
                aria-label={muted ? "Unmute" : "Mute"}
                className={BOTTOM_ICON_BUTTON}
              >
                <VolumeIcon className="h-5 w-5" />
              </button>
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={muted ? 0 : volume}
                onChange={(e) => {
                  setVolume(Number(e.target.value));
                  setMuted(false);
                }}
                aria-label="Volume"
                className="range-slider w-16 lg:w-24"
              />
            </div>

            <div className="ml-auto flex items-center gap-2 text-xs tabular-nums text-white/80 lg:text-sm">
              <span>{formatTime(currentTime)}</span>
              <span className="text-white/50" aria-hidden="true">/</span>
              <span aria-label="Remaining time">{remainingLabel}</span>
            </div>

            <div className="flex items-center gap-0.5 lg:ml-2 lg:gap-1">
              <button
                type="button"
                onClick={() => setOpenMenu((value) => (value === "audio" ? null : "audio"))}
                aria-label="Audio and subtitles"
                aria-haspopup="menu"
                aria-expanded={openMenu === "audio"}
                className={BOTTOM_ICON_BUTTON}
              >
                <Languages className="h-5 w-5" />
              </button>
              {isShow && (
                <button
                  type="button"
                  onClick={() => setOpenMenu((value) => (value === "episodes" ? null : "episodes"))}
                  aria-label="Episodes"
                  aria-haspopup="menu"
                  aria-expanded={openMenu === "episodes"}
                  className={BOTTOM_ICON_BUTTON}
                >
                  <ListMusic className="h-5 w-5" />
                </button>
              )}
              <button
                type="button"
                onClick={() => setOpenMenu((value) => (value === "speed" ? null : "speed"))}
                aria-label={`Playback speed: ${playbackRate}x`}
                aria-haspopup="menu"
                aria-expanded={openMenu === "speed"}
                className={BOTTOM_ICON_BUTTON}
              >
                <Gauge className="h-5 w-5" />
              </button>
              <button
                type="button"
                onClick={togglePiP}
                aria-label="Picture in picture"
                className={`${BOTTOM_ICON_BUTTON} hidden sm:flex`}
              >
                <PictureInPicture2 className="h-5 w-5" />
              </button>
              <button
                type="button"
                onClick={toggleFullscreen}
                aria-label={isFullscreen ? "Exit full screen" : "Enter full screen"}
                className={BOTTOM_ICON_BUTTON}
              >
                {isFullscreen ? <Minimize className="h-5 w-5" /> : <Maximize className="h-5 w-5" />}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
