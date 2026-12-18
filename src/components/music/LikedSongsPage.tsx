import { Heart } from "lucide-react";
import type { Track } from "../../mocks/music";
import { useMusic } from "../../context/MusicContext";
import { navigate } from "../../hooks/useHashRoute";
import { formatLongDuration } from "../../lib/format";
import { ErrorState, EmptyState } from "../AsyncStates";
import { GradientArt } from "../GradientArt";
import {
  BackButton,
  LibraryActionButtons,
  MusicDetailSkeleton,
} from "./MusicPageParts";
import { TrackListHeader, TrackRow } from "./TrackRow";

export function LikedSongsPage() {
  const {
    loading,
    error,
    reload,
    tracks,
    likedTrackIds,
    playQueue,
    playShuffled,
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
  const likedTracks = likedTrackIds
    .map((id) => trackById.get(id))
    .filter((track): track is Track => Boolean(track));
  const queueIds = likedTracks.map((track) => track.id);
  const totalSeconds = likedTracks.reduce((sum, track) => sum + track.duration, 0);

  return (
    <main className="relative z-10 mx-auto min-h-screen max-w-[1400px] animate-page-enter px-4 pb-44 pt-24 sm:px-6 lg:px-16">
      <BackButton to="/music/library" label="Back to Library" />

      <div className="mt-6 flex flex-col items-center gap-6 sm:flex-row sm:items-end lg:gap-8">
        <GradientArt
          from="#7a2e6b"
          to="#1a0a24"
          icon={<Heart className="h-16 w-16 fill-white/85 text-white/85 lg:h-24 lg:w-24" />}
          className="h-44 w-44 shrink-0 rounded-2xl shadow-2xl shadow-black/50 ring-1 ring-white/10 sm:h-52 sm:w-52 lg:h-60 lg:w-60"
        />

        <div className="min-w-0 flex-1 text-center sm:text-left">
          <span className="text-[11px] font-semibold uppercase tracking-[0.24em] text-white/60">Playlist</span>
          <h1
            className="mt-1 text-3xl font-extrabold tracking-tight text-white sm:text-4xl lg:text-6xl"
            style={{ fontFamily: "var(--font-display)" }}
          >
            Liked Songs
          </h1>
          <p className="mt-3 text-sm text-white/65">
            {likedTracks.length} {likedTracks.length === 1 ? "song" : "songs"}
            {likedTracks.length > 0 ? ` • ${formatLongDuration(totalSeconds)}` : ""}
          </p>
          <LibraryActionButtons
            disabled={queueIds.length === 0}
            onPlay={() => playQueue(queueIds, 0)}
            onShuffle={() => playShuffled(queueIds)}
          />
        </div>
      </div>

      <div className="mt-10">
        {likedTracks.length === 0 ? (
          <EmptyState
            icon={Heart}
            title="Songs you like will appear here"
            description="Tap the heart on any track to save it. Your likes are stored in this browser for now."
          >
            <button
              type="button"
              onClick={() => navigate("/music/search")}
              className="mt-1 h-10 rounded-full bg-white px-5 text-sm font-semibold text-black transition-colors hover:bg-white/90 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              Find songs
            </button>
          </EmptyState>
        ) : (
          <>
            <TrackListHeader />
            <div className="mt-1">
              {likedTracks.map((track, index) => (
                <TrackRow key={track.id} track={track} index={index} queueIds={queueIds} />
              ))}
            </div>
          </>
        )}
      </div>
    </main>
  );
}
