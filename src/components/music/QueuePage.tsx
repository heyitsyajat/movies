import { ListMusic, Trash2 } from "lucide-react";
import type { Track } from "../../mocks/music";
import { useMusic } from "../../context/MusicContext";
import { navigate } from "../../hooks/useHashRoute";
import { formatTime, initials } from "../../lib/format";
import { ErrorState, EmptyState } from "../AsyncStates";
import { GradientArt } from "../GradientArt";
import { MusicDetailSkeleton } from "./MusicPageParts";
import { TrackRow } from "./TrackRow";

export function QueuePage() {
  const {
    loading,
    error,
    reload,
    tracks,
    artists,
    queue,
    queueIndex,
    clearQueue,
    removeFromQueue,
    playQueue,
  } = useMusic();

  if (loading) return <MusicDetailSkeleton />;
  if (error) {
    return (
      <main className="relative z-10 mx-auto min-h-screen max-w-3xl px-6 pb-44 pt-32">
        <ErrorState message={error} onRetry={reload} />
      </main>
    );
  }

  const trackById = new Map(tracks.map((track) => [track.id, track]));
  const artistName = (artistId: string) => artists.find((a) => a.id === artistId)?.name ?? "Unknown artist";

  const entries = queue
    .map((id, index) => ({ track: trackById.get(id), index }))
    .filter((entry): entry is { track: Track; index: number } => Boolean(entry.track));
  const currentEntry = entries.find((entry) => entry.index === queueIndex) ?? null;
  const upNext = entries.filter((entry) => entry.index > queueIndex);

  return (
    <main className="relative z-10 mx-auto min-h-screen max-w-[1200px] animate-page-enter px-4 pb-44 pt-24 sm:px-6 sm:pt-28 lg:px-16">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white lg:text-4xl" style={{ fontFamily: "var(--font-display)" }}>
            Queue
          </h1>
          <p className="mt-1 text-sm text-white/55">
            {entries.length === 0
              ? "Nothing in the queue."
              : `${upNext.length} ${upNext.length === 1 ? "track" : "tracks"} up next`}
          </p>
        </div>
        {entries.length > 0 && (
          <button
            type="button"
            onClick={clearQueue}
            className="inline-flex h-10 items-center gap-2 rounded-full bg-white/10 px-4 text-sm font-medium text-white transition-colors hover:bg-white/20 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            <Trash2 className="h-4 w-4" />
            Clear queue
          </button>
        )}
      </div>

      {entries.length === 0 ? (
        <EmptyState
          icon={ListMusic}
          title="Your queue is empty"
          description="Play a song or use the three-dot menu on any track to add it to the queue."
          className="mt-8"
        >
          <button
            type="button"
            onClick={() => navigate("/music")}
            className="mt-1 h-10 rounded-full bg-white px-5 text-sm font-semibold text-black transition-colors hover:bg-white/90 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            Browse music
          </button>
        </EmptyState>
      ) : (
        <div className="mt-8 space-y-10">
          {currentEntry && (
            <section aria-label="Now playing">
              <h2 className="mb-4 text-xl font-semibold text-white/90">Now Playing</h2>
              <div className="flex flex-col gap-5 rounded-3xl border border-white/10 bg-white/[0.04] p-5 sm:flex-row sm:items-center">
                <GradientArt
                  from={currentEntry.track.tintFrom}
                  to={currentEntry.track.tintTo}
                  label={initials(currentEntry.track.title)}
                  className="h-28 w-28 shrink-0 rounded-xl shadow-xl shadow-black/40 ring-1 ring-white/10 sm:h-32 sm:w-32"
                  labelClassName="text-xl"
                />
                <div className="min-w-0 flex-1">
                  <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#8ed82c]">
                    Now Playing
                  </span>
                  <p className="mt-1 truncate text-xl font-bold text-white lg:text-2xl">{currentEntry.track.title}</p>
                  <button
                    type="button"
                    onClick={() => navigate(`/music/artist/${currentEntry.track.artistId}`)}
                    className="mt-1 rounded text-sm text-white/65 hover:text-white hover:underline cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                  >
                    {artistName(currentEntry.track.artistId)}
                  </button>
                </div>
                <div className="flex items-center gap-3 sm:flex-col sm:items-end">
                  <span className="text-sm tabular-nums text-white/55">{formatTime(currentEntry.track.duration)}</span>
                  <button
                    type="button"
                    onClick={() => navigate("/music/now-playing")}
                    className="h-10 rounded-full bg-white px-5 text-sm font-semibold text-black transition-colors hover:bg-white/90 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                  >
                    Open Now Playing
                  </button>
                </div>
              </div>
            </section>
          )}

          <section aria-label="Next up">
            <h2 className="mb-4 text-xl font-semibold text-white/90">Next Up</h2>
            {upNext.length === 0 ? (
              <p className="rounded-2xl border border-white/10 bg-white/[0.03] px-5 py-6 text-sm text-white/55">
                Nothing is queued after this track. Use "Add to Queue" or "Play Next" from any track menu.
              </p>
            ) : (
              <div className="rounded-3xl border border-white/10 bg-white/[0.03] p-2 lg:p-3">
                <div className="mt-1">
                  {upNext.map((entry) => (
                    <TrackRow
                      key={`${entry.track.id}-${entry.index}`}
                      track={entry.track}
                      index={entry.index}
                      queueIds={queue}
                      onRemove={() => removeFromQueue(entry.index)}
                      removeLabel="Remove from queue"
                    />
                  ))}
                </div>
                <p className="sr-only">
                  <button type="button" onClick={() => playQueue(queue, queueIndex)}>
                    Play current queue
                  </button>
                </p>
              </div>
            )}
          </section>
        </div>
      )}
    </main>
  );
}
