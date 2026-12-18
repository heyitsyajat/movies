import { Play, Shuffle } from "lucide-react";
import { useAsync } from "../../hooks/useAsync";
import { useMusic } from "../../context/MusicContext";
import { getMusicHome } from "../../services/music";
import { navigate } from "../../hooks/useHashRoute";
import { formatLongDuration, initials } from "../../lib/format";
import { ErrorState } from "../AsyncStates";
import { GradientArt } from "../GradientArt";
import { MusicCard } from "./MusicCard";
import { MusicRow } from "./MusicRow";

function HeroSkeleton() {
  return (
    <section
      className="relative flex h-[72vh] min-h-[480px] max-h-[700px] animate-pulse items-end px-6 pb-16 lg:pb-20 lg:pl-16"
      aria-busy="true"
      aria-label="Loading featured playlist"
    >
      <div className="w-full max-w-xl space-y-4">
        <div className="h-4 w-36 rounded bg-white/10" />
        <div className="h-12 w-80 max-w-full rounded-xl bg-white/10" />
        <div className="h-5 w-full rounded-lg bg-white/10" />
        <div className="h-10 w-64 rounded-full bg-white/10" />
        <div className="flex gap-3">
          <div className="h-[52px] w-32 rounded-full bg-white/15" />
          <div className="h-[50px] w-32 rounded-full bg-white/10" />
        </div>
      </div>
    </section>
  );
}

export function MusicHome() {
  const home = useAsync(() => getMusicHome(), []);
  const {
    tracks,
    artists,
    loading: libraryLoading,
    error: libraryError,
    reload: reloadLibrary,
    recentTrackIds,
    playQueue,
    playShuffled,
  } = useMusic();

  const loading = home.loading || libraryLoading;
  const error = libraryError ?? home.error;
  const retry = () => {
    home.retry();
    reloadLibrary();
  };

  if (error) {
    return (
      <main className="relative z-10 mx-auto min-h-screen max-w-3xl px-6 pb-44 pt-32">
        <ErrorState message={error} onRetry={retry} />
      </main>
    );
  }

  const data = home.data;
  const trackById = new Map(tracks.map((track) => [track.id, track]));
  const artistName = (artistId: string) => artists.find((a) => a.id === artistId)?.name ?? "Unknown artist";

  const recentTracks = recentTrackIds
    .map((id) => trackById.get(id))
    .filter((track): track is NonNullable<typeof track> => Boolean(track));

  return (
    <main className="relative z-10 animate-page-enter">
      {loading || !data ? (
        <HeroSkeleton />
      ) : (
        <section
          aria-label={`Featured playlist: ${data.featured.title}`}
          className="relative flex h-[72vh] min-h-[480px] max-h-[700px] items-end overflow-hidden"
        >
          <div
            className="absolute inset-0"
            style={{
              background: `radial-gradient(ellipse 80% 70% at 66% 32%, ${data.featured.tintFrom} 0%, #050505 84%)`,
            }}
          />
          <div
            className="absolute inset-0 opacity-60"
            style={{
              background: `linear-gradient(145deg, ${data.featured.tintFrom} 0%, ${data.featured.tintTo} 100%)`,
            }}
          />
          <div className="pointer-events-none absolute -top-24 right-1/4 h-96 w-96 rounded-full bg-white/10 blur-3xl" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#050505] via-black/35 to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-r from-black/85 via-black/35 to-transparent" />

          {/* Large cover art on the right, echoing the movie hero poster */}
          <div className="absolute right-12 top-1/2 hidden aspect-square w-[240px] -translate-y-1/2 rotate-2 overflow-hidden rounded-2xl opacity-95 shadow-[0_30px_90px_rgba(0,0,0,0.8)] ring-1 ring-white/15 md:block lg:right-24 lg:w-[320px]">
            <GradientArt
              from={data.featured.tintFrom}
              to={data.featured.tintTo}
              label={initials(data.featured.title)}
              className="h-full w-full"
              labelClassName="text-5xl lg:text-7xl"
            />
          </div>

          <div className="relative z-10 w-full px-4 pb-16 sm:px-6 lg:pb-20 lg:pl-16">
            <div className="flex max-w-2xl flex-col items-start gap-4 lg:gap-5">
              <span className="text-[11px] font-semibold uppercase tracking-[0.26em] text-white/65 lg:text-xs">
                Featured Playlist
              </span>
              <h1
                className="text-4xl font-extrabold tracking-tight text-white drop-shadow-[0_4px_24px_rgba(0,0,0,0.65)] sm:text-5xl lg:text-6xl"
                style={{ fontFamily: "var(--font-display)" }}
              >
                {data.featured.title}
              </h1>
              <p className="max-w-xl text-sm leading-relaxed text-white/85 lg:text-base">
                {data.featured.description}
              </p>
              <p className="text-xs text-white/60">
                {data.featured.curator} • {data.featuredTracks.length} songs •{" "}
                {formatLongDuration(data.featuredTracks.reduce((sum, track) => sum + track.duration, 0))}
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => playQueue(data.featuredTracks.map((track) => track.id), 0)}
                  className="theme-btn-primary inline-flex h-[52px] items-center justify-center gap-2.5 rounded-full px-7 text-lg font-bold tracking-wide shadow-xl shadow-black/20 transition-transform active:scale-95 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                >
                  <Play className="h-5 w-5 fill-black text-black" />
                  <span>Play</span>
                </button>
                <button
                  type="button"
                  onClick={() => playShuffled(data.featuredTracks.map((track) => track.id))}
                  className="hero-action-pill inline-flex h-[50px] items-center justify-center gap-2.5 rounded-full px-6 text-sm font-semibold text-white transition-transform active:scale-95 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                >
                  <Shuffle className="h-4 w-4" />
                  <span>Shuffle</span>
                </button>
                <button
                  type="button"
                  onClick={() => navigate(`/music/playlist/${data.featured.id}`)}
                  className="hero-action-pill inline-flex h-[50px] items-center justify-center gap-2 rounded-full px-6 text-sm font-semibold text-white transition-transform active:scale-95 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                >
                  View playlist
                </button>
              </div>
            </div>
          </div>
        </section>
      )}

      <div className="relative z-10 -mt-4 space-y-2 pb-20">
        <MusicRow title="Recently Played" loading={loading}>
          {recentTracks.length === 0 ? (
            <div className="w-full rounded-2xl border border-white/10 bg-white/[0.03] px-5 py-6 text-sm text-white/60">
              Nothing played yet. Press play on any song and it will show up here.
            </div>
          ) : (
            recentTracks.map((track, index) => (
              <MusicCard
                key={track.id}
                title={track.title}
                subtitle={artistName(track.artistId)}
                from={track.tintFrom}
                to={track.tintTo}
                onOpen={() => navigate(`/music/album/${track.albumId}`)}
                onPlay={() => playQueue(recentTracks.map((t) => t.id), index)}
              />
            ))
          )}
        </MusicRow>

        <MusicRow title="Top Picks For You" loading={loading || !data}>
          {(data?.topPicks ?? []).map((track, index) => (
            <MusicCard
              key={track.id}
              title={track.title}
              subtitle={artistName(track.artistId)}
              from={track.tintFrom}
              to={track.tintTo}
              onOpen={() => navigate(`/music/album/${track.albumId}`)}
              onPlay={() => playQueue((data?.topPicks ?? []).map((t) => t.id), index)}
            />
          ))}
        </MusicRow>

        <MusicRow title="New Releases" loading={loading || !data} onSeeAll={() => navigate("/music/library")} seeAllLabel="Open library">
          {(data?.newReleases ?? []).map((album) => (
            <MusicCard
              key={album.id}
              title={album.title}
              subtitle={`${album.year} • ${artistName(album.artistId)}`}
              from={album.tintFrom}
              to={album.tintTo}
              onOpen={() => navigate(`/music/album/${album.id}`)}
              onPlay={() => playQueue(album.trackIds, 0)}
            />
          ))}
        </MusicRow>

        <MusicRow title="Popular Playlists" loading={loading || !data} onSeeAll={() => navigate("/music/library")} seeAllLabel="Open library">
          {(data?.popularPlaylists ?? []).map((playlist) => (
            <MusicCard
              key={playlist.id}
              title={playlist.title}
              subtitle={`Playlist • ${playlist.trackIds.length} songs`}
              from={playlist.tintFrom}
              to={playlist.tintTo}
              onOpen={() => navigate(`/music/playlist/${playlist.id}`)}
              onPlay={() => playQueue(playlist.trackIds, 0)}
            />
          ))}
        </MusicRow>

        <MusicRow title="Browse by Mood or Genre" loading={loading || !data}>
          {(data?.moods ?? []).map((mood) => (
            <button
              key={mood.id}
              type="button"
              onClick={() => navigate(`/music/search?q=${encodeURIComponent(mood.query)}`)}
              aria-label={`Browse ${mood.label}`}
              className="group/mood relative aspect-square w-[140px] flex-shrink-0 overflow-hidden rounded-xl text-left shadow-xl shadow-black/40 ring-1 ring-white/10 transition-transform duration-300 cursor-pointer hover:-translate-y-1.5 hover:scale-[1.03] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white lg:w-[200px]"
            >
              <GradientArt from={mood.tintFrom} to={mood.tintTo} className="h-full w-full" />
              <span
                className="absolute inset-x-0 bottom-0 p-3 text-lg font-extrabold text-white drop-shadow lg:p-4 lg:text-2xl"
                style={{ fontFamily: "var(--font-display)" }}
              >
                {mood.label}
              </span>
            </button>
          ))}
        </MusicRow>
      </div>
    </main>
  );
}
