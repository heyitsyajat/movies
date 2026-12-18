import { Disc3 } from "lucide-react";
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

export function AlbumPage({ albumId }: { albumId: string }) {
  const { loading, error, reload, albums, artists, tracks, playQueue, playShuffled } = useMusic();

  if (loading) return <MusicDetailSkeleton />;
  if (error) {
    return (
      <main className="relative z-10 mx-auto min-h-screen max-w-3xl px-6 pb-44 pt-32">
        <ErrorState message={error} onRetry={reload} />
      </main>
    );
  }

  const album = albums.find((item) => item.id === albumId);
  if (!album) {
    return (
      <MusicNotFound
        icon={Disc3}
        title="Album not found"
        description="This album does not exist in the mock music library."
      />
    );
  }

  const artist = artists.find((item) => item.id === album.artistId);
  const trackById = new Map(tracks.map((track) => [track.id, track]));
  const albumTracks = album.trackIds
    .map((id) => trackById.get(id))
    .filter((track): track is Track => Boolean(track));
  const queueIds = albumTracks.map((track) => track.id);
  const totalSeconds = albumTracks.reduce((sum, track) => sum + track.duration, 0);

  return (
    <main className="relative z-10 mx-auto min-h-screen max-w-[1400px] animate-page-enter px-4 pb-44 pt-24 sm:px-6 lg:px-16">
      <BackButton to="/music/library" label="Back to Library" />

      <div className="mt-6 flex flex-col items-center gap-6 sm:flex-row sm:items-end lg:gap-8">
        <GradientArt
          from={album.tintFrom}
          to={album.tintTo}
          label={initials(album.title)}
          className="h-44 w-44 shrink-0 rounded-2xl shadow-2xl shadow-black/50 ring-1 ring-white/10 sm:h-52 sm:w-52 lg:h-60 lg:w-60"
          labelClassName="text-4xl lg:text-6xl"
        />

        <div className="min-w-0 flex-1 text-center sm:text-left">
          <span className="text-[11px] font-semibold uppercase tracking-[0.24em] text-white/60">Album</span>
          <h1
            className="mt-1 text-3xl font-extrabold tracking-tight text-white sm:text-4xl lg:text-6xl"
            style={{ fontFamily: "var(--font-display)" }}
          >
            {album.title}
          </h1>
          <div className="mt-3 flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-sm text-white/70 sm:justify-start">
            <button
              type="button"
              onClick={() => navigate(`/music/artist/${album.artistId}`)}
              className="rounded font-semibold text-white hover:underline cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              {artist?.name ?? "Unknown artist"}
            </button>
            <span aria-hidden="true">•</span>
            <span>{album.year}</span>
            <span aria-hidden="true">•</span>
            <span>{albumTracks.length} songs</span>
            <span aria-hidden="true">•</span>
            <span>{formatLongDuration(totalSeconds)}</span>
          </div>
          <p className="mx-auto mt-2 max-w-xl text-sm text-white/60 sm:mx-0">{album.description}</p>
          <LibraryActionButtons
            disabled={queueIds.length === 0}
            onPlay={() => playQueue(queueIds, 0)}
            onShuffle={() => playShuffled(queueIds)}
          />
        </div>
      </div>

      <div className="mt-10">
        {albumTracks.length === 0 ? (
          <EmptyState icon={Disc3} title="This album has no tracks yet" description="Tracks will appear here when they are added." />
        ) : (
          <>
            <TrackListHeader />
            <div className="mt-1">
              {albumTracks.map((track, index) => (
                <TrackRow key={track.id} track={track} index={index} queueIds={queueIds} />
              ))}
            </div>
          </>
        )}
      </div>
    </main>
  );
}
