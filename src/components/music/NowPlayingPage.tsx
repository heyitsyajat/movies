import {
  ArrowLeft,
  Heart,
  ListMusic,
  Music2,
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
  X,
} from "lucide-react";
import type { Track } from "../../mocks/music";
import { useMusic } from "../../context/MusicContext";
import { navigate } from "../../hooks/useHashRoute";
import { formatTime, initials } from "../../lib/format";
import { EmptyState } from "../AsyncStates";
import { GradientArt } from "../GradientArt";
import { SeekBar } from "./SeekBar";

const ICON_BUTTON =
  "flex items-center justify-center rounded-full text-white/75 transition-colors hover:bg-white/10 hover:text-white cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white disabled:opacity-30 disabled:cursor-default";

const LYRICS_PLACEHOLDER = [
  "(Placeholder lyrics)",
  "The room goes quiet, the city hums along,",
  "every street light keeps the beat of this song.",
  "We are only passing through the night,",
  "chasing something warm inside the light.",
  "",
  "Lyrics will load from the backend for the current track.",
];

export function NowPlayingPage() {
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
    albums,
    tracks,
    queue,
    queueIndex,
    playQueue,
    removeFromQueue,
  } = useMusic();

  if (!currentTrack) {
    return (
      <main className="relative z-10 mx-auto min-h-screen max-w-2xl px-6 pb-44 pt-32">
        <EmptyState
          icon={Music2}
          title="Nothing is playing"
          description="Pick a song from the Music home page and it will appear here."
        >
          <button
            type="button"
            onClick={() => navigate("/music")}
            className="mt-1 h-10 rounded-full bg-white px-5 text-sm font-semibold text-black transition-colors hover:bg-white/90 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            Browse music
          </button>
        </EmptyState>
      </main>
    );
  }

  const artist = artists.find((a) => a.id === currentTrack.artistId);
  const album = albums.find((a) => a.id === currentTrack.albumId);
  const total = duration > 0 ? duration : currentTrack.duration;
  const liked = isTrackLiked(currentTrack.id);
  const RepeatIcon = repeat === "one" ? Repeat1 : Repeat;
  const VolumeIcon = muted || volume === 0 ? VolumeX : volume < 0.5 ? Volume1 : Volume2;

  const trackById = new Map(tracks.map((track) => [track.id, track]));
  const currentEntry: { track: Track; index: number } = { track: currentTrack, index: queueIndex };
  const upNext = queue
    .map((id, index) => ({ track: trackById.get(id), index }))
    .filter((entry): entry is { track: Track; index: number } => Boolean(entry.track) && entry.index > queueIndex);
  const queuePreview = [currentEntry, ...upNext].slice(0, 7);

  return (
    <main className="relative isolate min-h-screen overflow-hidden px-4 pb-32 pt-24 sm:px-6 lg:px-12 lg:pb-24">
      {/* Blurred background from the current track art colors */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
        <div
          className="absolute inset-0"
          style={{ background: `linear-gradient(160deg, ${currentTrack.tintFrom} 0%, #050505 68%)` }}
        />
        <div
          className="absolute -top-32 left-1/4 h-[520px] w-[520px] rounded-full opacity-40 blur-3xl"
          style={{ background: currentTrack.tintFrom }}
        />
        <div
          className="absolute -bottom-24 right-0 h-[460px] w-[460px] rounded-full opacity-30 blur-3xl"
          style={{ background: currentTrack.tintTo }}
        />
        <div className="absolute inset-0 bg-[#050505]/50" />
      </div>

      <div className="mx-auto max-w-7xl animate-page-enter">
        <button
          type="button"
          onClick={() => navigate("/music")}
          className="inline-flex h-10 items-center gap-2 rounded-full bg-white/10 px-4 text-sm font-medium text-white transition-colors hover:bg-white/20 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Music</span>
        </button>

        <div className="mt-6 grid gap-8 lg:grid-cols-[minmax(0,1fr)_360px] lg:gap-10">
          {/* Left: big art + controls */}
          <section aria-label="Now playing" className="flex flex-col items-center lg:items-start">
            <div className="relative">
              <div
                className="absolute -inset-6 -z-10 rounded-[36px] opacity-60 blur-3xl"
                style={{ background: `linear-gradient(145deg, ${currentTrack.tintFrom}, ${currentTrack.tintTo})` }}
                aria-hidden="true"
              />
              <GradientArt
                from={currentTrack.tintFrom}
                to={currentTrack.tintTo}
                label={initials(currentTrack.title)}
                className="aspect-square w-64 rounded-2xl shadow-[0_30px_80px_rgba(0,0,0,0.65)] ring-1 ring-white/15 sm:w-80 lg:w-[360px]"
                labelClassName="text-6xl lg:text-7xl"
              />
            </div>

            <div className="mt-7 flex w-full max-w-xl items-start justify-between gap-4">
              <div className="min-w-0">
                <h1
                  className="truncate text-2xl font-extrabold tracking-tight text-white sm:text-3xl lg:text-4xl"
                  style={{ fontFamily: "var(--font-display)" }}
                >
                  {currentTrack.title}
                </h1>
                <div className="mt-1.5 flex flex-wrap items-center gap-x-2 text-sm text-white/70">
                  <button
                    type="button"
                    onClick={() => navigate(`/music/artist/${currentTrack.artistId}`)}
                    className="rounded font-semibold text-white transition-colors hover:underline cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                  >
                    {artist?.name ?? "Unknown artist"}
                  </button>
                  {album && (
                    <>
                      <span aria-hidden="true">•</span>
                      <button
                        type="button"
                        onClick={() => navigate(`/music/album/${album.id}`)}
                        className="rounded transition-colors hover:text-white hover:underline cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                      >
                        {album.title}
                      </button>
                    </>
                  )}
                </div>
                {streamError && (
                  <p className="mt-2 text-xs text-amber-300/90">Sample audio is unavailable right now.</p>
                )}
              </div>

              <button
                type="button"
                onClick={() => toggleLikeTrack(currentTrack.id)}
                aria-label={liked ? "Unlike this song" : "Like this song"}
                aria-pressed={liked}
                className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full border transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white ${
                  liked
                    ? "border-[#e8384f]/60 bg-[#e8384f]/15 text-[#e8384f]"
                    : "border-white/15 bg-white/10 text-white/75 hover:bg-white/20 hover:text-white"
                }`}
              >
                <Heart className={`h-5 w-5 ${liked ? "fill-current" : ""}`} />
              </button>
            </div>

            {/* Seek bar */}
            <div className="mt-5 w-full max-w-xl">
              <SeekBar currentTime={currentTime} duration={total} onSeek={seek} size="lg" label="Seek in current track" />
              <div className="mt-1 flex items-center justify-between text-xs tabular-nums text-white/60">
                <span>{formatTime(currentTime)}</span>
                <span>{formatTime(total)}</span>
              </div>
            </div>

            {/* Main transport controls */}
            <div className="mt-5 flex items-center justify-center gap-2 sm:gap-5 lg:justify-start">
              <button
                type="button"
                onClick={toggleShuffle}
                aria-label={`Shuffle ${shuffle ? "on" : "off"}`}
                aria-pressed={shuffle}
                className={`${ICON_BUTTON} h-10 w-10 ${shuffle ? "text-[#8ed82c]" : ""}`}
              >
                <Shuffle className="h-5 w-5" />
              </button>
              <button type="button" onClick={previous} aria-label="Previous track" className={`${ICON_BUTTON} h-11 w-11`}>
                <SkipBack className="h-6 w-6 fill-current" />
              </button>
              <button
                type="button"
                onClick={togglePlay}
                disabled={streamError}
                aria-label={isPlaying ? "Pause" : "Play"}
                className="flex h-16 w-16 items-center justify-center rounded-full bg-white text-black shadow-xl shadow-black/40 transition-transform hover:scale-105 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-black disabled:opacity-50"
              >
                {isPlaying ? <Pause className="h-6 w-6 fill-black" /> : <Play className="ml-1 h-6 w-6 fill-black" />}
              </button>
              <button type="button" onClick={next} aria-label="Next track" className={`${ICON_BUTTON} h-11 w-11`}>
                <SkipForward className="h-6 w-6 fill-current" />
              </button>
              <button
                type="button"
                onClick={cycleRepeat}
                aria-label={`Repeat ${repeat === "off" ? "is off" : repeat === "all" ? "all" : "one"}`}
                aria-pressed={repeat !== "off"}
                className={`${ICON_BUTTON} h-10 w-10 ${repeat !== "off" ? "text-[#8ed82c]" : ""}`}
              >
                <RepeatIcon className="h-5 w-5" />
              </button>
            </div>

            {/* Volume */}
            <div className="mt-5 flex w-full max-w-xs items-center gap-3">
              <button
                type="button"
                onClick={toggleMute}
                aria-label={muted ? "Unmute" : "Mute"}
                className={`${ICON_BUTTON} h-9 w-9 shrink-0`}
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
                className="range-slider w-full"
              />
            </div>
          </section>

          {/* Right: queue panel + lyrics panel */}
          <aside className="space-y-5">
            <section
              aria-label="Queue panel"
              className="rounded-3xl border border-white/10 bg-black/35 p-5 shadow-xl shadow-black/30 backdrop-blur-xl"
            >
              <div className="flex items-center justify-between gap-3">
                <h2 className="inline-flex items-center gap-2 text-base font-semibold text-white">
                  <ListMusic className="h-4 w-4 text-white/70" />
                  Queue
                </h2>
                <button
                  type="button"
                  onClick={() => navigate("/music/queue")}
                  className="rounded text-xs font-semibold text-white/60 transition-colors hover:text-white cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                >
                  Open queue
                </button>
              </div>

              <ul className="mt-4 space-y-1.5">
                {queuePreview.map((entry) => {
                  const isCurrent = entry.index === queueIndex;
                  return (
                    <li key={`${entry.track.id}-${entry.index}`} className="group/queue flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => playQueue(queue, entry.index)}
                        className={`flex min-w-0 flex-1 items-center gap-3 rounded-xl px-2 py-1.5 text-left transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white ${
                          isCurrent ? "bg-white/10" : "hover:bg-white/[0.06]"
                        }`}
                      >
                        <GradientArt
                          from={entry.track.tintFrom}
                          to={entry.track.tintTo}
                          label={initials(entry.track.title)}
                          className="h-9 w-9 shrink-0 rounded-md"
                          labelClassName="text-[8px]"
                        />
                        <span className="min-w-0">
                          <span
                            className={`block truncate text-sm font-medium ${
                              isCurrent ? "text-[#8ed82c]" : "text-white"
                            }`}
                          >
                            {entry.track.title}
                          </span>
                          <span className="block truncate text-xs text-white/55">
                            {isCurrent ? "Now playing" : artists.find((a) => a.id === entry.track.artistId)?.name ?? "Unknown artist"}
                          </span>
                        </span>
                      </button>
                      {!isCurrent && (
                        <button
                          type="button"
                          onClick={() => removeFromQueue(entry.index)}
                          aria-label={`Remove ${entry.track.title} from queue`}
                          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-white/50 transition-colors hover:bg-white/10 hover:text-white cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      )}
                    </li>
                  );
                })}
              </ul>
              {upNext.length === 0 && (
                <p className="mt-3 text-xs text-white/45">
                  Nothing queued after this song. Use the three-dot menu on any track to add more.
                </p>
              )}
            </section>

            <section
              aria-label="Lyrics panel"
              className="rounded-3xl border border-white/10 bg-black/35 p-5 shadow-xl shadow-black/30 backdrop-blur-xl"
            >
              <div className="flex items-center justify-between gap-3">
                <h2 className="text-base font-semibold text-white">Lyrics</h2>
                <span className="rounded-full border border-white/15 bg-white/[0.06] px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-white/55">
                  Placeholder
                </span>
              </div>
              <div className="mt-4 space-y-2 text-sm leading-relaxed text-white/65">
                {LYRICS_PLACEHOLDER.map((line, index) => (
                  <p key={index} className={index === 0 ? "text-xs uppercase tracking-wider text-white/40" : ""}>
                    {line || "\u00A0"}
                  </p>
                ))}
              </div>
            </section>
          </aside>
        </div>
      </div>
    </main>
  );
}
