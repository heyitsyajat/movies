import { ListMusic } from "lucide-react";
import type { Track } from "../../mocks/music";
import { useMusic } from "../../context/MusicContext";
import { navigate } from "../../hooks/useHashRoute";
import { formatLongDuration, initials } from "../../lib/format";
import { ErrorState, EmptyState } from "../AsyncStates";
import { GradientArt } from "../GradientArt";
import {
  BackButton,
  LibraryActionButtons,
  MusicDetailSkeleton,
  MusicNotFound,
} from "./MusicPageParts";
import { TrackListHeader, TrackRow } from "./TrackRow";

export function PlaylistPage({ playlistId }: { playlistId: string }) {
  const {
    loading,
    error,
    reload,
    playlists,
    tracks,
    playQueue,
    playShuffled,
    removeTrackFromPlaylist,
  } = useMusic();

  if (loading) return <MusicDetailSkeleton />;
  if (error) {
    return (
      <main className="relative z-10 mx-auto min-h-screen max-w-3xl px-6 pb-44 pt-32">
        <ErrorState message={error} onRetry={reload} />
      </main>
    );
  }

  const playlist = playlists.find((item) => item.id === playlistId);
  if (!playlist) {
    return (
      <MusicNotFound
        icon={ListMusic}
        title="Playlist not found"
        description="This playlist does not exist in the mock music library."
      />
    );
  }

  const trackById = new Map(tracks.map((track) => [track.id, track]));
  const playlistTracks = playlist.trackIds
    .map((id) => trackById.get(id))
    .filter((track): track is Track => Boolean(track));
  const queueIds = playlistTracks.map((track) => track.id);
  const totalSeconds = playlistTracks.reduce((sum, track) => sum + track.duration, 0);

  return (
    <main className="relative z-10 mx-auto min-h-screen max-w-[1400px] animate-page-enter px-4 pb-44 pt-24 sm:px-6 lg:px-16">
      <BackButton to="/music/library" label="Back to Library" />

      <div className="mt-6 flex flex-col items-center gap-6 sm:flex-row sm:items-end lg:gap-8">
        <GradientArt
          from={playlist.tintFrom}
          to={playlist.tintTo}
          label={initials(playlist.title)}
          icon={<ListMusic className="hidden" />}
          className="h-44 w-44 shrink-0 rounded-2xl shadow-2xl shadow-black/50 ring-1 ring-white/10 sm:h-52 sm:w-52 lg:h-60 lg:w-60"
          labelClassName="text-4xl lg:text-6xl"
        />

        <div className="min-w-0 flex-1 text-center sm:text-left">
          <span className="text-[11px] font-semibold uppercase tracking-[0.24em] text-white/60">Playlist</span>
          <h1
            className="mt-1 text-3xl font-extrabold tracking-tight text-white sm:text-4xl lg:text-6xl"
            style={{ fontFamily: "var(--font-display)" }}
          >
            {playlist.title}
          </h1>
          <p className="mx-auto mt-3 max-w-xl text-sm text-white/70 sm:mx-0">{playlist.description}</p>
          <p className="mt-2 text-xs text-white/55">
            {playlist.curator} • {playlistTracks.length} songs
            {playlistTracks.length > 0 ? ` • ${formatLongDuration(totalSeconds)}` : ""}
          </p>
          <LibraryActionButtons
            disabled={queueIds.length === 0}
            onPlay={() => playQueue(queueIds, 0)}
            onShuffle={() => playShuffled(queueIds)}
          />
        </div>
      </div>

      <div className="mt-10">
        {playlistTracks.length === 0 ? (
          <EmptyState
            icon={ListMusic}
            title="This playlist is empty"
            description="Search for songs and use the three-dot menu to add them to this playlist."
          >
            <button
              type="button"
              onClick={() => navigate("/music/search")}
              className="mt-1 h-10 rounded-full bg-white px-5 text-sm font-semibold text-black transition-colors hover:bg-white/90 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              Find songs to add
            </button>
          </EmptyState>
        ) : (
          <>
            <TrackListHeader />
            <div className="mt-1">
              {playlistTracks.map((track, index) => (
                <TrackRow
                  key={`${playlist.id}-${track.id}`}
                  track={track}
                  index={index}
                  queueIds={queueIds}
                  onRemove={() => removeTrackFromPlaylist(playlist.id, track.id)}
                  removeLabel="Remove from playlist"
                />
              ))}
            </div>
          </>
        )}
      </div>
    </main>
  );
}
