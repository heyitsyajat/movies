import { Mic2 } from "lucide-react";
import { useMusic } from "../../context/MusicContext";
import { navigate } from "../../hooks/useHashRoute";
import { formatCount } from "../../lib/format";
import { ErrorState, EmptyState } from "../AsyncStates";
import { GradientArt } from "../GradientArt";
import { MusicCard } from "./MusicCard";
import { MusicRow } from "./MusicRow";
import {
  BackButton,
  LibraryActionButtons,
  MusicDetailSkeleton,
  MusicNotFound,
} from "./MusicPageParts";
import { TrackListHeader, TrackRow } from "./TrackRow";

export function ArtistPage({ artistId }: { artistId: string }) {
  const { loading, error, reload, artists, albums, tracks, playQueue, playShuffled } = useMusic();

  if (loading) return <MusicDetailSkeleton />;
  if (error) {
    return (
      <main className="relative z-10 mx-auto min-h-screen max-w-3xl px-6 pb-44 pt-32">
        <ErrorState message={error} onRetry={reload} />
      </main>
    );
  }

  const artist = artists.find((item) => item.id === artistId);
  if (!artist) {
    return (
      <MusicNotFound
        icon={Mic2}
        title="Artist not found"
        description="This artist does not exist in the mock music library."
      />
    );
  }

  const artistTracks = tracks.filter((track) => track.artistId === artist.id);
  const topSongs = artistTracks.slice(0, 5);
  const queueIds = topSongs.map((track) => track.id);
  const artistAlbums = albums.filter((album) => album.artistId === artist.id);

  return (
    <main className="relative z-10 animate-page-enter">
      <div className="relative overflow-hidden px-4 pb-8 pt-24 sm:px-6 lg:px-16">
        <div
          className="pointer-events-none absolute inset-0 opacity-50"
          style={{ background: `radial-gradient(ellipse 70% 90% at 22% 10%, ${artist.tintFrom} 0%, transparent 70%)` }}
          aria-hidden="true"
        />
        <div className="relative mx-auto max-w-[1400px]">
          <BackButton to="/music/library" label="Back to Library" />

          <div className="mt-6 flex flex-col items-center gap-6 text-center sm:flex-row sm:items-end sm:text-left lg:gap-8">
            <GradientArt
              from={artist.tintFrom}
              to={artist.tintTo}
              label={artist.name
                .split(" ")
                .map((part) => part[0])
                .join("")
                .slice(0, 2)}
              className="h-40 w-40 shrink-0 !rounded-full shadow-2xl shadow-black/50 ring-1 ring-white/15 sm:h-48 sm:w-48 lg:h-56 lg:w-56"
              labelClassName="text-4xl lg:text-5xl"
            />
            <div className="min-w-0 flex-1">
              <span className="text-[11px] font-semibold uppercase tracking-[0.24em] text-white/60">Artist</span>
              <h1
                className="mt-1 text-3xl font-extrabold tracking-tight text-white sm:text-4xl lg:text-6xl"
                style={{ fontFamily: "var(--font-display)" }}
              >
                {artist.name}
              </h1>
              <p className="mt-3 text-sm text-white/70">
                {formatCount(artist.monthlyListeners)} monthly listeners • {artist.genres.join(", ")}
              </p>
              <LibraryActionButtons
                disabled={queueIds.length === 0}
                onPlay={() => playQueue(queueIds, 0)}
                onShuffle={() => playShuffled(queueIds)}
              />
            </div>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-[1400px] space-y-10 px-4 pb-44 sm:px-6 lg:px-16">
        <section aria-label="Top songs">
          <h2 className="mb-4 text-xl font-semibold text-white/90">Top Songs</h2>
          {topSongs.length === 0 ? (
            <EmptyState icon={Mic2} title="No songs yet" description="Tracks by this artist will appear here." />
          ) : (
            <div className="rounded-3xl border border-white/10 bg-white/[0.03] p-2 lg:p-3">
              <TrackListHeader />
              <div className="mt-1">
                {topSongs.map((track, index) => (
                  <TrackRow key={track.id} track={track} index={index} queueIds={queueIds} />
                ))}
              </div>
            </div>
          )}
        </section>

        <section aria-label="Albums" className="-mx-4 sm:-mx-6 lg:-mx-16">
          <MusicRow title="Albums">
            {artistAlbums.map((album) => (
              <MusicCard
                key={album.id}
                title={album.title}
                subtitle={`${album.year} • ${album.genre}`}
                from={album.tintFrom}
                to={album.tintTo}
                onOpen={() => navigate(`/music/album/${album.id}`)}
                onPlay={() => playQueue(album.trackIds, 0)}
              />
            ))}
          </MusicRow>
        </section>

        <section aria-label="About the artist">
          <h2 className="mb-4 text-xl font-semibold text-white/90">About</h2>
          <div className="rounded-3xl border border-white/10 bg-white/[0.03] p-6 lg:p-8 max-w-4xl">
            <p className="text-base leading-relaxed text-white/80">{artist.bio}</p>
            <div className="mt-5 flex flex-wrap gap-2">
              {artist.genres.map((genre) => (
                <span
                  key={genre}
                  className="rounded-full border border-white/15 bg-white/[0.05] px-3 py-1 text-xs font-medium text-white/75"
                >
                  {genre}
                </span>
              ))}
            </div>
            <p className="mt-5 text-xs text-white/40">
              Artist bio, artwork and listener counts are mock data for now.
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}
