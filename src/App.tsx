import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowUp, ArrowLeft, Bookmark, Music2 } from "lucide-react";
import {
  DROPDOWN_PROVIDERS,
  type MediaItem,
  type ProviderInfo,
  type RowConfig,
} from "./mocks/catalog";
import { getCatalog } from "./services/movies";
import { readUserState, addToList, toggleLike } from "./services/user";
import { useHashRoute, navigate } from "./hooks/useHashRoute";
import { useAsync } from "./hooks/useAsync";
import { MusicProvider, useMusic } from "./context/MusicContext";
import { SettingsProvider, useSettings } from "./context/SettingsContext";
import { ErrorBoundary } from "./components/ErrorBoundary";
import { Header } from "./components/Header";
import { HeroCarousel } from "./components/HeroCarousel";
import { ProviderRow } from "./components/ProviderRow";
import { MediaRow, Top10Row } from "./components/MediaRow";
import { PosterCard, PosterSkeleton } from "./components/PosterCard";
import { PixelWinterFooterArt, SnowfallOverlay } from "./components/SeasonalDecor";
import {
  AnnouncementModal,
  ChatPopover,
  SearchModal,
} from "./components/Modals";
import { DesignSystemView } from "./components/DesignSystemView";
import { SettingsPage, resolveSettingsTab } from "./components/SettingsPage";
import { MoviePlayer } from "./components/MoviePlayer";
import { TitleDetail } from "./components/TitleDetail";
import { EmptyState, ErrorState } from "./components/AsyncStates";
import { MusicMiniPlayer } from "./components/music/MusicMiniPlayer";
import { MusicHome } from "./components/music/MusicHome";
import { MusicSearch } from "./components/music/MusicSearch";
import { MusicLibrary } from "./components/music/MusicLibrary";
import { AlbumPage } from "./components/music/AlbumPage";
import { ArtistPage } from "./components/music/ArtistPage";
import { PlaylistPage } from "./components/music/PlaylistPage";
import { LikedSongsPage } from "./components/music/LikedSongsPage";
import { QueuePage } from "./components/music/QueuePage";
import { NowPlayingPage } from "./components/music/NowPlayingPage";

interface CardActionProps {
  onToggleList: (item: MediaItem) => void;
  onToggleLike: (item: MediaItem) => void;
  isInList: (id: string) => boolean;
  isLiked: (id: string) => boolean;
}

function CategoryPage({
  title,
  subtitle,
  items,
  loading,
  error,
  onRetry,
  onBack,
  actions,
}: {
  title: string;
  subtitle?: string;
  items: MediaItem[];
  loading: boolean;
  error: string | null;
  onRetry: () => void;
  onBack?: () => void;
  actions: CardActionProps;
}) {
  return (
    <main className="relative z-10 min-h-screen animate-page-enter px-4 pb-44 pt-24 sm:px-6 sm:pt-28 lg:px-16">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          {onBack && (
            <button
              type="button"
              onClick={onBack}
              aria-label="Back to home"
              className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              <ArrowLeft className="h-5 w-5" />
            </button>
          )}
          <div>
            <h1 className="text-2xl font-bold text-white lg:text-3xl" style={{ fontFamily: "var(--font-display)" }}>
              {title}
            </h1>
            {subtitle && <p className="mt-1 text-sm text-white/50">{subtitle}</p>}
          </div>
        </div>
        {!loading && !error && (
          <span className="text-xs text-white/50">
            {items.length} {items.length === 1 ? "title" : "titles"}
          </span>
        )}
      </div>

      {loading ? (
        <div
          className="grid grid-cols-2 gap-5 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 lg:gap-6"
          aria-busy="true"
          aria-label="Loading titles"
        >
          {Array.from({ length: 12 }, (_, index) => (
            <PosterSkeleton key={index} className="!w-full" />
          ))}
        </div>
      ) : error ? (
        <ErrorState message={error} onRetry={onRetry} />
      ) : items.length === 0 ? (
        <EmptyState
          icon={Bookmark}
          title={title === "My List" ? "Your list is empty" : "No titles found"}
          description={
            title === "My List"
              ? "Click + on any movie or show to save it here. Your list is stored in this browser for now."
              : "There are no titles in this section right now. Try again in a moment."
          }
        >
          <button
            type="button"
            onClick={() => navigate("/")}
            className="mt-1 h-10 cursor-pointer rounded-full bg-white px-5 text-sm font-semibold text-black transition-colors hover:bg-white/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            Browse Movies &amp; Shows
          </button>
        </EmptyState>
      ) : (
        <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 lg:gap-6">
          {items.map((item) => (
            <PosterCard
              key={item.id}
              item={item}
              onSelect={(selected) => navigate(`/title/${selected.id}`)}
              onPlay={(selected) => navigate(`/watch/${selected.id}`)}
              onToggleList={actions.onToggleList}
              onToggleLike={actions.onToggleLike}
              inList={actions.isInList(item.id)}
              liked={actions.isLiked(item.id)}
              className="!w-full"
            />
          ))}
        </div>
      )}
    </main>
  );
}

function MusicNotFound() {
  return (
    <main className="relative z-10 mx-auto min-h-screen max-w-2xl px-6 pb-44 pt-32">
      <EmptyState
        icon={Music2}
        title="Music page not found"
        description="This music page does not exist. Go back to the Music home page and try again."
      >
        <button
          type="button"
          onClick={() => navigate("/music")}
          className="mt-1 h-10 cursor-pointer rounded-full bg-white px-5 text-sm font-semibold text-black transition-colors hover:bg-white/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
        >
          Go to Music Home
        </button>
      </EmptyState>
    </main>
  );
}

function AppShell() {
  const route = useHashRoute();
  const { currentTrack } = useMusic();
  const { settings } = useSettings();

  const { data: catalog, loading, error, retry } = useAsync(() => getCatalog(), []);
  const allCatalogItems = catalog?.allItems ?? [];
  const heroSlides = catalog?.heroSlides ?? [];

  const [heroIndex, setHeroIndex] = useState(0);
  const [isScrolled, setIsScrolled] = useState(false);
  const [showScrollTop, setShowScrollTop] = useState(false);

  const [announcementOpen, setAnnouncementOpen] = useState(
    () =>
      settings.showAnnouncementOnStart &&
      !window.location.hash.startsWith("#/design") &&
      !window.location.hash.startsWith("#/watch") &&
      !window.location.hash.startsWith("#/settings")
  );
  const [searchOpen, setSearchOpen] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);

  const seasonalDecor = settings.seasonalDecor;

  const [selectedProviderId, setSelectedProviderId] = useState<string | null>(null);
  const [moviesProvider, setMoviesProvider] = useState("Netflix");
  const [seriesProvider, setSeriesProvider] = useState("Netflix");

  const [myListIds, setMyListIds] = useState<string[]>(() => readUserState().myListIds);
  const [likedMediaIds, setLikedMediaIds] = useState<string[]>(() => readUserState().likedMediaIds);

  const syncUserMediaState = () => {
    const state = readUserState();
    setMyListIds(state.myListIds);
    setLikedMediaIds(state.likedMediaIds);
  };

  const providerSectionRef = useRef<HTMLDivElement>(null);

  const toggleMyList = (item: MediaItem) => {
    const isInList = myListIds.includes(item.id);
    setMyListIds((prev) =>
      isInList ? prev.filter((id) => id !== item.id) : [item.id, ...prev.filter((id) => id !== item.id)]
    );
    addToList(item.id, !isInList)
      .then((ids) => setMyListIds(ids))
      .catch(() => {
        // Keep the optimistic update when storage is blocked. The backend call will replace this.
      });
  };

  const toggleMediaLike = (item: MediaItem) => {
    const isLiked = likedMediaIds.includes(item.id);
    setLikedMediaIds((prev) =>
      isLiked ? prev.filter((id) => id !== item.id) : [item.id, ...prev.filter((id) => id !== item.id)]
    );
    toggleLike("media", item.id)
      .then(() => setLikedMediaIds(readUserState().likedMediaIds))
      .catch(() => {
        // Keep the optimistic update when storage is blocked.
      });
  };

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setIsScrolled(y > 24);
      setShowScrollTop(y > 400);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Reset per-page UI on route change.
  useEffect(() => {
    setSearchOpen(false);
    setChatOpen(false);
    if (!route.path.startsWith("/watch")) {
      window.scrollTo({ top: 0, behavior: "auto" });
    }
  }, [route.path]);

  // Page title per section.
  useEffect(() => {
    if (route.path === "/settings" || route.path.startsWith("/settings/")) {
      document.title = "Settings — Movies";
      return;
    }
    if (route.path === "/design") {
      document.title = "Design System — Movies";
      return;
    }
    const isMusic = route.path === "/music" || route.path.startsWith("/music/");
    document.title = isMusic ? "Music — Movies" : "Movies — Watch Movies & TV Shows";
  }, [route.path]);

  // "/" opens music search on music pages.
  useEffect(() => {
    if (!settings.keyboardShortcuts) return;
    const isMusic = route.path === "/music" || route.path.startsWith("/music/");
    if (!isMusic) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== "/" || e.metaKey || e.ctrlKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable)
      ) {
        return;
      }
      if (document.querySelector('[role="dialog"][aria-modal="true"]')) return;
      e.preventDefault();
      navigate("/music/search");
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [route.path, settings.keyboardShortcuts]);

  // Auto-rotate hero slides every 8s on the Movies home page.
  useEffect(() => {
    if (route.path !== "/" || heroSlides.length === 0) return;
    const timer = window.setInterval(() => {
      setHeroIndex((prev) => (prev + 1) % heroSlides.length);
    }, 8000);
    return () => window.clearInterval(timer);
  }, [route.path, heroIndex, heroSlides.length]);

  const activeAmbientColor = heroSlides[heroIndex]?.ambientColor || "rgba(148, 92, 42, 0.36)";

  const cardActions: CardActionProps = useMemo(
    () => ({
      onToggleList: toggleMyList,
      onToggleLike: toggleMediaLike,
      isInList: (id: string) => myListIds.includes(id),
      isLiked: (id: string) => likedMediaIds.includes(id),
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [myListIds, likedMediaIds]
  );

  const handleSelectProviderTile = (provider: ProviderInfo) => {
    setSelectedProviderId((prev) => (prev === provider.id ? null : provider.id));
    const match = DROPDOWN_PROVIDERS.find(
      (d) => d.id === provider.id || d.name.toLowerCase() === provider.name.toLowerCase()
    );
    if (match) {
      setMoviesProvider(match.name);
      setSeriesProvider(match.name);
    }
    providerSectionRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
  };

  const placeholderRowStubs: RowConfig[] = useMemo(
    () => [
      { id: "christmas-movies", title: "Christmas Movies", kind: "movie", hasChevron: true, items: [] },
      { id: "trending-movies", title: "Trending Movies", kind: "movie", hasChevron: true, items: [] },
      { id: "trending-series", title: "Trending Series", kind: "tv", hasChevron: true, items: [] },
      { id: "movies-on-provider", title: "Movies on", kind: "movie", isProviderFilter: true, items: [] },
      { id: "series-on-provider", title: "TV Series on", kind: "tv", isProviderFilter: true, items: [] },
    ],
    []
  );

  // Movie and show player is full-window: no header, footer or modals.
  if (route.segments[0] === "watch" && route.segments[1]) {
    return (
      <MoviePlayer
        id={route.segments[1]}
        epParam={route.query.get("ep")}
        onExit={(id) => navigate(`/title/${id}`)}
      />
    );
  }

  const isMusicSection = route.path === "/music" || route.path.startsWith("/music/");
  const isNowPlaying = route.path === "/music/now-playing";
  const isDesign = route.path === "/design";
  const isSettings = route.path === "/settings" || route.path.startsWith("/settings/");

  const renderMusicRoute = () => {
    const [, second, third] = route.segments;
    if (!second) return <MusicHome />;
    switch (second) {
      case "search":
        return <MusicSearch initialQuery={route.query.get("q") ?? ""} />;
      case "library":
        return <MusicLibrary />;
      case "album":
        return third ? <AlbumPage albumId={third} /> : <MusicNotFound />;
      case "artist":
        return third ? <ArtistPage artistId={third} /> : <MusicNotFound />;
      case "playlist":
        return third ? <PlaylistPage playlistId={third} /> : <MusicNotFound />;
      case "liked":
        return <LikedSongsPage />;
      case "queue":
        return <QueuePage />;
      case "now-playing":
        return <NowPlayingPage />;
      default:
        return <MusicNotFound />;
    }
  };

  const renderMoviesRoute = () => {
    if (isDesign) {
      return <DesignSystemView onBack={() => navigate("/")} />;
    }

    if (isSettings) {
      const tabParam = route.segments[1] ?? route.query.get("tab");
      return (
        <SettingsPage
          activeTab={resolveSettingsTab(tabParam)}
          myListCount={myListIds.length}
          likedMediaCount={likedMediaIds.length}
          onSyncUserMediaState={syncUserMediaState}
          onOpenAnnouncement={() => setAnnouncementOpen(true)}
        />
      );
    }

    if (route.segments[0] === "title" && route.segments[1]) {
      return (
        <TitleDetail
          id={route.segments[1]}
          myListIds={myListIds}
          likedMediaIds={likedMediaIds}
          onToggleList={toggleMyList}
          onToggleLike={toggleMediaLike}
        />
      );
    }

    if (route.segments[0] === "category" && route.segments[1]) {
      const categoryId = route.segments[1];
      const matchedRow = (catalog?.rows || []).find((r) => r.id === categoryId);
      const stubRow = placeholderRowStubs.find((r) => r.id === categoryId);
      return (
        <CategoryPage
          title={matchedRow?.title ?? stubRow?.title ?? "Category"}
          items={matchedRow?.items ?? []}
          loading={loading}
          error={error}
          onRetry={retry}
          onBack={() => navigate("/")}
          actions={cardActions}
        />
      );
    }

    if (route.path === "/movies" || route.path === "/shows" || route.path === "/mylist") {
      const title = route.path === "/movies" ? "Movies" : route.path === "/shows" ? "TV Shows" : "My List";
      const items =
        route.path === "/movies"
          ? allCatalogItems.filter((item) => item.kind === "movie")
          : route.path === "/shows"
          ? allCatalogItems.filter((item) => item.kind === "tv")
          : allCatalogItems.filter((item) => myListIds.includes(item.id));
      return (
        <CategoryPage
          title={title}
          subtitle={
            route.path === "/mylist"
              ? "Movies and shows you saved. Stored in this browser for now."
              : undefined
          }
          items={items}
          loading={loading}
          error={error}
          onRetry={retry}
          actions={cardActions}
        />
      );
    }

    if (route.path !== "/") {
      // Unknown path: send the user to the Movies home page.
      return (
        <main className="relative z-10 mx-auto min-h-screen max-w-2xl px-6 pb-44 pt-32">
          <EmptyState
            icon={Bookmark}
            title="Page not found"
            description="This page does not exist. Go back to the Movies home page."
          >
            <button
              type="button"
              onClick={() => navigate("/")}
              className="mt-1 h-10 cursor-pointer rounded-full bg-white px-5 text-sm font-semibold text-black transition-colors hover:bg-white/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              Go to Movies Home
            </button>
          </EmptyState>
        </main>
      );
    }

    const rowsToRender = catalog?.rows || placeholderRowStubs;

    return (
      <main className="relative z-10">
        <HeroCarousel
          slides={heroSlides}
          activeIndex={heroIndex}
          onChangeSlide={setHeroIndex}
          onPlay={(slide) => navigate(`/watch/${slide.id}`)}
          onMoreInfo={(slide) => navigate(`/title/${slide.id}`)}
          onToggleList={toggleMyList}
          isInList={(id) => myListIds.includes(id)}
        />

        <ProviderRow
          selectedProviderId={selectedProviderId}
          onSelectProvider={handleSelectProviderTile}
        />

        <Top10Row
          items={catalog?.top10 || []}
          loading={loading}
          onSelectItem={(item) => navigate(`/title/${item.id}`)}
          onPlayItem={(item) => navigate(`/watch/${item.id}`)}
          onToggleList={toggleMyList}
          onToggleLike={toggleMediaLike}
          isInList={(id) => myListIds.includes(id)}
          isLiked={(id) => likedMediaIds.includes(id)}
        />

        {error ? (
          <div className="px-6 py-10 lg:px-16">
            <ErrorState message={error} onRetry={retry} />
          </div>
        ) : (
          <div className="space-y-2">
            {rowsToRender.map((row) => {
              const isMoviesProv = row.id === "movies-on-provider";
              const isSeriesProv = row.id === "series-on-provider";
              const selectedProv = isMoviesProv
                ? moviesProvider
                : isSeriesProv
                ? seriesProvider
                : "Netflix";

              const providerItems = isMoviesProv
                ? catalog?.providerMovies[moviesProvider]
                : isSeriesProv
                ? catalog?.providerSeries[seriesProvider]
                : undefined;

              const node = (
                <MediaRow
                  key={row.id}
                  row={row}
                  selectedProvider={selectedProv}
                  providerItems={providerItems}
                  loading={loading}
                  onChangeProvider={
                    isMoviesProv
                      ? setMoviesProvider
                      : isSeriesProv
                      ? setSeriesProvider
                      : undefined
                  }
                  onSelectItem={(item) => navigate(`/title/${item.id}`)}
                  onPlayItem={(item) => navigate(`/watch/${item.id}`)}
                  onToggleList={toggleMyList}
                  onToggleLike={toggleMediaLike}
                  isInList={(id) => myListIds.includes(id)}
                  isLiked={(id) => likedMediaIds.includes(id)}
                  onOpenCategory={(r) => {
                    navigate(`/category/${r.id}`);
                  }}
                />
              );

              if (isMoviesProv) {
                return (
                  <div key={row.id} ref={providerSectionRef}>
                    {node}
                  </div>
                );
              }
              return node;
            })}
          </div>
        )}
      </main>
    );
  };

  const hasMiniPlayer = Boolean(currentTrack) && !isNowPlaying;

  return (
    <div className="relative min-h-screen bg-[#050505] text-white selection:bg-white/25">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[120] focus:rounded-full focus:bg-white focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-black"
      >
        Skip to content
      </a>

      {/* Ambient radial color bleed synced to the hero slide (Movies home only) */}
      {settings.ambientGlow && !isMusicSection && !isDesign && !isSettings && (
        <div
          className="pointer-events-none fixed inset-0 z-0 transition-all duration-1000"
          style={{
            background: `
              radial-gradient(ellipse 85% 55% at 50% 28%, ${activeAmbientColor} 0%, transparent 72%),
              radial-gradient(ellipse 70% 45% at 50% 78%, ${activeAmbientColor} 0%, transparent 75%)
            `,
          }}
          aria-hidden="true"
        />
      )}

      <SnowfallOverlay enabled={seasonalDecor} />

      <Header
        route={route}
        isScrolled={isScrolled}
        seasonalDecor={seasonalDecor}
        myListCount={myListIds.length}
        onOpenSearch={() => setSearchOpen(true)}
        onOpenSettings={() => navigate("/settings")}
        onOpenChat={() => setChatOpen((v) => !v)}
      />

      <div id="main-content">
        {isMusicSection ? renderMusicRoute() : renderMoviesRoute()}
      </div>

      {hasMiniPlayer && <MusicMiniPlayer />}

      {/* Footer */}
      {!isNowPlaying && (
        <footer
          className={`relative z-10 mx-auto flex max-w-7xl flex-col items-center gap-6 px-6 py-8 text-center lg:px-16 ${
            hasMiniPlayer ? "pb-44 lg:pb-32" : "pb-28 lg:pb-8"
          }`}
        >
          <PixelWinterFooterArt />
          <p className="max-w-xl text-xs leading-relaxed text-white/40">
            Movies does not host, store, or distribute any media files. All content is sourced from
            third-party providers.
          </p>
          <a
            href="mailto:hello@movies.example"
            className="text-xs text-white/30 underline underline-offset-4 transition-colors hover:text-white/60"
          >
            hello@movies.example
          </a>
        </footer>
      )}

      {/* Floating Scroll-to-Top Button */}
      {showScrollTop && (
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          aria-label="Scroll to top"
          className={`fixed right-5 z-40 flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border-2 border-[#8ed82c] bg-black/70 text-white shadow-lg backdrop-blur-md transition-transform hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white lg:right-8 ${
            hasMiniPlayer ? "bottom-40 lg:bottom-24" : "bottom-20 lg:bottom-6"
          }`}
        >
          <ArrowUp className="h-5 w-5" />
        </button>
      )}

      {/* Modals & Popovers */}
      <AnnouncementModal open={announcementOpen} onClose={() => setAnnouncementOpen(false)} />
      <SearchModal
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        onSelectItem={(item) => navigate(`/title/${item.id}`)}
      />
      <ChatPopover open={chatOpen} onClose={() => setChatOpen(false)} />
    </div>
  );
}

export function App() {
  return (
    <ErrorBoundary>
      <SettingsProvider>
        <MusicProvider>
          <AppShell />
        </MusicProvider>
      </SettingsProvider>
    </ErrorBoundary>
  );
}

export default App;
