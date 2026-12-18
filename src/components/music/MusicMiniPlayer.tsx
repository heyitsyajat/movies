import {
  ChevronUp,
  Heart,
  Pause,
  Play,
  Repeat,
  Repeat1,
  Shuffle,
  SkipBack,
  SkipForward,
  Volume1,
  Volume2,
  VolumeX,
} from "lucide-react";
import { useMusic } from "../../context/MusicContext";
import { navigate } from "../../hooks/useHashRoute";
import { formatTime, initials } from "../../lib/format";
import { GradientArt } from "../GradientArt";
import { SeekBar } from "./SeekBar";

const ICON_BUTTON =
  "flex items-center justify-center rounded-full text-white/70 transition-colors hover:bg-white/10 hover:text-white cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white disabled:opacity-30 disabled:cursor-default";

/** Persistent player bar shown on every page while a track is loaded. */
export function MusicMiniPlayer() {
  const {
    currentTrack,
    isPlaying,
    streamError,
    currentTime,
    duration,
    volume,
    muted,
    shuffle,
    repeat,
    togglePlay,
    next,
    previous,
    seek,
    setVolume,
    toggleMute,
    toggleShuffle,
    cycleRepeat,
    isTrackLiked,
    toggleLikeTrack,
    artists,
  } = useMusic();

  if (!currentTrack) return null;

  const artist = artists.find((a) => a.id === currentTrack.artistId);
  const total = duration > 0 ? duration : currentTrack.duration;
  const liked = isTrackLiked(currentTrack.id);
  const RepeatIcon = repeat === "one" ? Repeat1 : Repeat;
  const VolumeIcon = muted || volume === 0 ? VolumeX : volume < 0.5 ? Volume1 : Volume2;
  const progressPercent = total > 0 ? Math.min(100, (currentTime / total) * 100) : 0;
  const openNowPlaying = () => navigate("/music/now-playing");
  const subtitle = streamError ? "Sample audio unavailable" : artist?.name ?? "Unknown artist";

  return (
    <div
      role="region"
      aria-label="Music player"
      className="animate-slide-up fixed bottom-[82px] left-2.5 right-2.5 z-50 overflow-hidden rounded-2xl border border-white/10 bg-[#0c0c10]/95 shadow-[0_16px_50px_rgba(0,0,0,0.6)] backdrop-blur-xl sm:bottom-[92px] sm:left-3 sm:right-3 lg:bottom-3 lg:left-1/2 lg:right-auto lg:w-[calc(100%-48px)] lg:max-w-[1560px] lg:-translate-x-1/2"
    >
      {/* Thin progress line on mobile */}
      <div className="absolute inset-x-0 top-0 h-0.5 bg-white/10 lg:hidden" aria-hidden="true">
        <div className="h-full bg-white transition-[width] duration-200" style={{ width: `${progressPercent}%` }} />
      </div>

      {/* Mobile layout */}
      <div className="flex items-center gap-2 px-3 py-2.5 lg:hidden">
        <button
          type="button"
          onClick={openNowPlaying}
          aria-label="Open Now Playing"
          className="flex min-w-0 flex-1 items-center gap-3 rounded-xl text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
        >
          <GradientArt
            from={currentTrack.tintFrom}
            to={currentTrack.tintTo}
            label={initials(currentTrack.title)}
            className="h-11 w-11 shrink-0 rounded-lg"
            labelClassName="text-[10px]"
          />
          <span className="min-w-0">
            <span className="block truncate text-sm font-medium text-white">{currentTrack.title}</span>
            <span className="block truncate text-xs text-white/60">{subtitle}</span>
          </span>
        </button>

        <button
          type="button"
          onClick={togglePlay}
          disabled={streamError}
          aria-label={isPlaying ? "Pause" : "Play"}
          className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-black transition-transform hover:scale-105 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white disabled:opacity-50"
        >
          {isPlaying ? <Pause className="h-4 w-4 fill-black" /> : <Play className="ml-0.5 h-4 w-4 fill-black" />}
        </button>
        <button type="button" onClick={next} aria-label="Next track" className={`${ICON_BUTTON} h-10 w-10`}>
          <SkipForward className="h-5 w-5 fill-current" />
        </button>
        <button type="button" onClick={openNowPlaying} aria-label="Expand to Now Playing" className={`${ICON_BUTTON} h-10 w-10`}>
          <ChevronUp className="h-5 w-5" />
        </button>
      </div>

      {/* Desktop layout */}
      <div className="hidden items-center gap-4 px-4 py-3 lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)_minmax(0,1fr)]">
        <div className="flex min-w-0 items-center gap-2">
          <button
            type="button"
            onClick={openNowPlaying}
            aria-label="Open Now Playing"
            className="flex min-w-0 items-center gap-3 rounded-xl text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            <GradientArt
              from={currentTrack.tintFrom}
              to={currentTrack.tintTo}
              label={initials(currentTrack.title)}
              className="h-12 w-12 shrink-0 rounded-lg"
              labelClassName="text-[10px]"
            />
            <span className="min-w-0">
              <span className="block truncate text-sm font-medium text-white">{currentTrack.title}</span>
              <span className="block truncate text-xs text-white/60">{subtitle}</span>
            </span>
          </button>
          <button
            type="button"
            onClick={() => toggleLikeTrack(currentTrack.id)}
            aria-label={liked ? "Unlike current track" : "Like current track"}
            aria-pressed={liked}
            className={`${ICON_BUTTON} h-9 w-9 shrink-0 ${liked ? "text-[#e8384f]" : ""}`}
          >
            <Heart className={`h-4 w-4 ${liked ? "fill-current" : ""}`} />
          </button>
        </div>

        <div className="flex min-w-0 flex-col items-center gap-1.5">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={toggleShuffle}
              aria-label={`Shuffle ${shuffle ? "on" : "off"}`}
              aria-pressed={shuffle}
              className={`${ICON_BUTTON} h-8 w-8 ${shuffle ? "text-[#8ed82c]" : ""}`}
            >
              <Shuffle className="h-4 w-4" />
            </button>
            <button type="button" onClick={previous} aria-label="Previous track" className={`${ICON_BUTTON} h-9 w-9`}>
              <SkipBack className="h-5 w-5 fill-current" />
            </button>
            <button
              type="button"
              onClick={togglePlay}
              disabled={streamError}
              aria-label={isPlaying ? "Pause" : "Play"}
              className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-black transition-transform hover:scale-105 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white disabled:opacity-50"
            >
              {isPlaying ? <Pause className="h-4 w-4 fill-black" /> : <Play className="ml-0.5 h-4 w-4 fill-black" />}
            </button>
            <button type="button" onClick={next} aria-label="Next track" className={`${ICON_BUTTON} h-9 w-9`}>
              <SkipForward className="h-5 w-5 fill-current" />
            </button>
            <button
              type="button"
              onClick={cycleRepeat}
              aria-label={`Repeat ${repeat === "off" ? "is off" : repeat === "all" ? "all" : "one"}`}
              aria-pressed={repeat !== "off"}
              className={`${ICON_BUTTON} h-8 w-8 ${repeat !== "off" ? "text-[#8ed82c]" : ""}`}
            >
              <RepeatIcon className="h-4 w-4" />
            </button>
          </div>

          <div className="flex w-full max-w-xl items-center gap-2">
            <span className="w-9 text-right text-[11px] tabular-nums text-white/60">{formatTime(currentTime)}</span>
            <SeekBar currentTime={currentTime} duration={total} onSeek={seek} label="Seek in current track" />
            <span className="w-9 text-[11px] tabular-nums text-white/60">{formatTime(total)}</span>
          </div>
        </div>

        <div className="flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={toggleMute}
            aria-label={muted ? "Unmute" : "Mute"}
            className={`${ICON_BUTTON} h-8 w-8`}
          >
            <VolumeIcon className="h-4 w-4" />
          </button>
          <input
            type="range"
            min={0}
            max={1}
            step={0.05}
            value={muted ? 0 : volume}
            onChange={(e) => setVolume(Number(e.target.value))}
            aria-label="Volume"
            className="range-slider w-24"
          />
          <button
            type="button"
            onClick={openNowPlaying}
            aria-label="Expand to Now Playing"
            className={`${ICON_BUTTON} ml-1 h-9 w-9`}
          >
            <ChevronUp className="h-5 w-5" />
          </button>
        </div>
      </div>
    </div>
  );
}
