import { useState } from "react";
import { Disc3, Download, Heart, ListMusic, Mic2 } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { useMusic } from "../../context/MusicContext";
import { navigate } from "../../hooks/useHashRoute";
import { ErrorState, EmptyState } from "../AsyncStates";
import { MusicCard } from "./MusicCard";
import { MusicGridSkeleton, LibraryActionButtons } from "./MusicPageParts";
import { TrackListHeader, TrackRow } from "./TrackRow";

type LibraryTab = "playlists" | "albums" | "artists" | "liked" | "downloaded";

const TABS: { id: LibraryTab; label: string; icon: LucideIcon }[] = [
  { id: "playlists", label: "Playlists", icon: ListMusic },
  { id: "albums", label: "Albums", icon: Disc3 },
  { id: "artists", label: "Artists", icon: Mic2 },
  { id: "liked", label: "Liked Songs", icon: Heart },
  { id: "downloaded", label: "Downloaded", icon: Download },
];

export function MusicLibrary() {
  const [tab, setTab] = useState<LibraryTab>("playlists");
  const {
    loading,
    error,
    reload,
    tracks,
    albums,
    artists,
    playlists,
    likedTrackIds,
    playQueue,
    playShuffled,
  } = useMusic();

  const artistName = (artistId: string) => artists.find((a) => a.id === artistId)?.name ?? "Unknown artist";
  const trackById = new Map(tracks.map((track) => [track.id, track]));
  const likedTracks = likedTrackIds
    .map((id) => trackById.get(id))
    .filter((track): track is NonNullable<typeof track> => Boolean(track));
  const likedQueue = likedTracks.map((track) => track.id);

  return (
    <main className="relative z-10 mx-auto min-h-screen max-w-[1400px] animate-page-enter px-4 pb-44 pt-24 sm:px-6 sm:pt-28 lg:px-16">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white lg:text-4xl" style={{ fontFamily: "var(--font-display)" }}>
            Your Library
          </h1>
          <p className="mt-1 text-sm text-white/55">Playlists, albums, artists and songs you like.</p>
        </div>
        <button
          type="button"
          onClick={() => navigate("/music/queue")}
          className="inline-flex h-10 items-center gap-2 rounded-full bg-white/10 px-4 text-sm font-medium text-white transition-colors hover:bg-white/20 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
        >
          <ListMusic className="h-4 w-4" />
          Open Queue
        </button>
      </div>

      {/* Tabs */}
      <div
        role="tablist"
        aria-label="Library sections"
        className="scrollbar-hide mt-6 flex gap-2 overflow-x-auto pb-1"
      >
        {TABS.map((item) => {
          const active = tab === item.id;
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              id={`library-tab-${item.id}`}
              aria-selected={active}
              aria-controls={`library-panel-${item.id}`}
              onClick={() => setTab(item.id)}
              className={`inline-flex h-10 shrink-0 items-center gap-2 rounded-full px-4 text-sm font-medium transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white ${
                active
                  ? "bg-white font-semibold text-black pill-glow"
                  : "bg-white/[0.06] text-white/70 hover:bg-white/15 hover:text-white"
              }`}
            >
              <Icon className="h-4 w-4" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>

      <div
        id={`library-panel-${tab}`}
        role="tabpanel"
        aria-labelledby={`library-tab-${tab}`}
        className="mt-8"
      >
        {loading ? (
          <MusicGridSkeleton />
        ) : error ? (
          <ErrorState message={error} onRetry={reload} />
        ) : tab === "playlists" ? (
          <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 lg:gap-6">
            {playlists.map((playlist) => (
              <MusicCard
                key={playlist.id}
                title={playlist.title}
                subtitle={`Playlist • ${playlist.trackIds.length} songs`}
                from={playlist.tintFrom}
                to={playlist.tintTo}
                className="!w-full"
                onOpen={() => navigate(`/music/playlist/${playlist.id}`)}
                onPlay={() => playQueue(playlist.trackIds, 0)}
              />
            ))}
          </div>
        ) : tab === "albums" ? (
          <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 lg:gap-6">
            {albums.map((album) => (
              <MusicCard
                key={album.id}
                title={album.title}
                subtitle={`${album.year} • ${artistName(album.artistId)}`}
                from={album.tintFrom}
                to={album.tintTo}
                className="!w-full"
                onOpen={() => navigate(`/music/album/${album.id}`)}
                onPlay={() => playQueue(album.trackIds, 0)}
              />
            ))}
          </div>
        ) : tab === "artists" ? (
          <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 lg:gap-6">
            {artists.map((artist) => (
              <MusicCard
                key={artist.id}
                title={artist.name}
                subtitle="Artist"
                from={artist.tintFrom}
                to={artist.tintTo}
                round
                className="!w-full"
                onOpen={() => navigate(`/music/artist/${artist.id}`)}
                onPlay={() => {
                  const ids = tracks.filter((t) => t.artistId === artist.id).map((t) => t.id);
                  playQueue(ids, 0);
                }}
              />
            ))}
          </div>
        ) : tab === "liked" ? (
          likedTracks.length === 0 ? (
            <EmptyState
              icon={Heart}
              title="No liked songs yet"
              description="Tap the heart on any song to save it to Liked Songs."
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
              <div className="flex flex-wrap items-end justify-between gap-3">
                <p className="text-sm text-white/60">{likedTracks.length} liked songs</p>
                <LibraryActionButtons
                  onPlay={() => playQueue(likedQueue, 0)}
                  onShuffle={() => playShuffled(likedQueue)}
                />
              </div>
              <div className="mt-6">
                <TrackListHeader />
                <div className="mt-1">
                  {likedTracks.map((track, index) => (
                    <TrackRow key={track.id} track={track} index={index} queueIds={likedQueue} />
                  ))}
                </div>
              </div>
            </>
          )
        ) : (
          <EmptyState
            icon={Download}
            title="Downloads are a placeholder"
            description="Offline downloads are not available yet. When the backend is ready, downloaded albums and playlists will appear here."
          />
        )}
      </div>

      <div className="mt-10">
        <button
          type="button"
          onClick={() => navigate("/music/liked")}
          className="inline-flex items-center gap-2 rounded-full px-1 text-sm font-medium text-white/60 hover:text-white cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
        >
          <Heart className="h-4 w-4" />
          Open the full Liked Songs page
        </button>
      </div>
    </main>
  );
}
