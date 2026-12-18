import { useEffect, useState, type ReactNode } from "react";
import { Disc3, ListMusic, Mic2, Music2, Search, SearchX, X } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { searchMusic, type MusicSearchResults } from "../../services/music";
import { getMusicHome } from "../../services/music";
import { useAsync } from "../../hooks/useAsync";
import { useMusic } from "../../context/MusicContext";
import { navigate } from "../../hooks/useHashRoute";
import { ErrorState, EmptyState } from "../AsyncStates";
import { MusicCard } from "./MusicCard";
import { TrackListHeader, TrackRow } from "./TrackRow";

function ResultSection({
  title,
  icon: Icon,
  count,
  children,
}: {
  title: string;
  icon: LucideIcon;
  count: number;
  children: ReactNode;
}) {
  return (
    <section aria-label={`${title} results`}>
      <div className="mb-4 flex items-center gap-2">
        <Icon className="h-5 w-5 text-white/60" />
        <h2 className="text-xl font-semibold text-white/90">{title}</h2>
        <span className="text-xs text-white/45">{count}</span>
      </div>
      {children}
    </section>
  );
}

function SearchSkeleton() {
  return (
    <div className="space-y-4" aria-busy="true" aria-label="Searching">
      <div className="h-5 w-32 animate-pulse rounded bg-white/[0.07]" />
      <div className="space-y-2 rounded-3xl border border-white/10 bg-white/[0.03] p-3">
        {Array.from({ length: 5 }, (_, index) => (
          <div key={index} className="flex animate-pulse items-center gap-3 rounded-xl px-3 py-2">
            <div className="h-10 w-10 rounded-lg bg-white/[0.07]" />
            <div className="h-4 flex-1 rounded bg-white/[0.07]" />
            <div className="hidden h-4 w-32 rounded bg-white/[0.05] sm:block" />
          </div>
        ))}
      </div>
    </div>
  );
}

export function MusicSearch({ initialQuery }: { initialQuery: string }) {
  const [query, setQuery] = useState(initialQuery);
  const [results, setResults] = useState<MusicSearchResults | null>(null);
  const [searching, setSearching] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);

  const { artists, playQueue } = useMusic();
  const { data: homeData } = useAsync(() => getMusicHome(), []);

  // Keep the input in sync when the URL query changes (for example a mood chip).
  useEffect(() => {
    setQuery(initialQuery);
  }, [initialQuery]);

  useEffect(() => {
    const q = query.trim();
    // Keep the URL shareable without adding a browser history entry per keystroke.
    window.history.replaceState(null, "", `#/music/search${q ? `?q=${encodeURIComponent(q)}` : ""}`);

    if (!q) {
      setResults(null);
      setSearching(false);
      setError(null);
      return;
    }

    let alive = true;
    setSearching(true);
    setError(null);

    const timer = window.setTimeout(() => {
      searchMusic(q)
        .then((res) => {
          if (!alive) return;
          setResults(res);
          setSearching(false);
        })
        .catch((err: unknown) => {
          if (!alive) return;
          setError(err instanceof Error ? err.message : "Search failed.");
          setSearching(false);
        });
    }, 240);

    return () => {
      alive = false;
      window.clearTimeout(timer);
    };
  }, [query, attempt]);

  const q = query.trim();
  const artistName = (artistId: string) => artists.find((a) => a.id === artistId)?.name ?? "Unknown artist";
  const total = results
    ? results.tracks.length + results.albums.length + results.artists.length + results.playlists.length
    : 0;
  const moods = homeData?.moods ?? [];

  const browseChips = (
    <div className="flex flex-wrap gap-2.5">
      {moods.map((mood) => (
        <button
          key={mood.id}
          type="button"
          onClick={() => navigate(`/music/search?q=${encodeURIComponent(mood.query)}`)}
          className="rounded-full border border-white/15 bg-white/[0.06] px-4 py-2 text-sm font-medium text-white/85 transition-colors hover:bg-white/15 hover:text-white cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
        >
          {mood.label}
        </button>
      ))}
    </div>
  );

  return (
    <main className="relative z-10 mx-auto min-h-screen max-w-[1400px] animate-page-enter px-4 pb-44 pt-24 sm:px-6 sm:pt-28 lg:px-16">
      <div className="max-w-3xl">
        <h1 className="text-3xl font-bold text-white lg:text-4xl" style={{ fontFamily: "var(--font-display)" }}>
          Search music
        </h1>
        <p className="mt-1 text-sm text-white/55">Find songs, albums, artists and playlists.</p>

        <div className="relative mt-6">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-white/45" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search songs, albums, artists, playlists..."
            aria-label="Search music"
            autoFocus
            className="h-12 w-full rounded-full border border-white/15 bg-white/[0.06] pl-12 pr-12 text-base text-white placeholder:text-white/40 transition-colors focus:border-white/40 focus:outline-none focus:ring-2 focus:ring-white/30 lg:h-14"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="Clear search"
              className="absolute right-3 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-white/10 text-white/70 transition-colors hover:bg-white/20 hover:text-white cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      <div className="mt-10 space-y-10">
        {!q ? (
          <section aria-label="Browse music">
            <h2 className="mb-4 text-xl font-semibold text-white/90">Browse by mood or genre</h2>
            {browseChips}
            <p className="mt-4 text-sm text-white/50">
              Tip: press <kbd className="rounded border border-white/20 bg-white/10 px-1.5 py-0.5 text-xs">/</kbd> on
              any music page to jump to search. Or try "Midnight", "Luna Vale" or "Focus".
            </p>
          </section>
        ) : searching ? (
          <SearchSkeleton />
        ) : error ? (
          <ErrorState message={error} onRetry={() => setAttempt((value) => value + 1)} />
        ) : results && total === 0 ? (
          <EmptyState
            icon={SearchX}
            title={`No results for "${q}"`}
            description="Check the spelling, or try a genre or mood from the list below."
          >
            <div className="mt-2">{browseChips}</div>
          </EmptyState>
        ) : results ? (
          <>
            {results.tracks.length > 0 && (
              <ResultSection title="Songs" icon={Music2} count={results.tracks.length}>
                <div className="rounded-3xl border border-white/10 bg-white/[0.03] p-2 lg:p-3">
                  <TrackListHeader />
                  <div className="mt-1">
                    {results.tracks.map((track, index) => (
                      <TrackRow
                        key={track.id}
                        track={track}
                        index={index}
                        queueIds={results.tracks.map((t) => t.id)}
                      />
                    ))}
                  </div>
                </div>
              </ResultSection>
            )}

            {results.albums.length > 0 && (
              <ResultSection title="Albums" icon={Disc3} count={results.albums.length}>
                <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 lg:gap-6">
                  {results.albums.map((album) => (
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
              </ResultSection>
            )}

            {results.artists.length > 0 && (
              <ResultSection title="Artists" icon={Mic2} count={results.artists.length}>
                <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 lg:gap-6">
                  {results.artists.map((artist) => (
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
                        const ids = results.tracks.filter((t) => t.artistId === artist.id).map((t) => t.id);
                        if (ids.length > 0) playQueue(ids, 0);
                        else navigate(`/music/artist/${artist.id}`);
                      }}
                    />
                  ))}
                </div>
              </ResultSection>
            )}

            {results.playlists.length > 0 && (
              <ResultSection title="Playlists" icon={ListMusic} count={results.playlists.length}>
                <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 lg:gap-6">
                  {results.playlists.map((playlist) => (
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
              </ResultSection>
            )}
          </>
        ) : null}
      </div>
    </main>
  );
}
