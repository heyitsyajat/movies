import { useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  Check,
  Heart,
  Image as ImageIcon,
  Info,
  Play,
  Plus,
  Share2,
  Star,
  Clapperboard,
  X,
} from "lucide-react";
import type { MediaItem } from "../mocks/catalog";
import type { Episode } from "../mocks/extras";
import { useAsync } from "../hooks/useAsync";
import { getEpisodes, getMediaDetails, getMovieById, getRecommendations } from "../services/movies";
import { navigate } from "../hooks/useHashRoute";
import { formatRuntime, initials } from "../lib/format";
import { ErrorState, EmptyState } from "./AsyncStates";
import { GradientArt } from "./GradientArt";
import { MediaRow } from "./MediaRow";

interface TitleDetailProps {
  id: string;
  myListIds: string[];
  likedMediaIds: string[];
  onToggleList: (item: MediaItem) => void;
  onToggleLike: (item: MediaItem) => void;
}

function DetailSkeleton() {
  return (
    <main className="relative z-10 min-h-screen animate-pulse" aria-busy="true" aria-label="Loading title details">
      <div className="h-[52vh] min-h-[340px] w-full bg-white/[0.05]" />
      <div className="mx-auto -mt-40 max-w-[1400px] space-y-5 px-6 lg:px-16">
        <div className="h-20 w-48 rounded-xl bg-white/[0.08]" />
        <div className="h-12 w-2/3 max-w-xl rounded-xl bg-white/[0.08]" />
        <div className="h-5 w-1/2 max-w-md rounded bg-white/[0.06]" />
        <div className="h-12 w-72 rounded-full bg-white/[0.08]" />
        <div className="h-20 w-full max-w-2xl rounded-xl bg-white/[0.05]" />
      </div>
    </main>
  );
}

export function TitleDetail({ id, myListIds, likedMediaIds, onToggleList, onToggleLike }: TitleDetailProps) {
  const detailsRef = useRef<HTMLDivElement>(null);

  const { data, loading, error, retry } = useAsync(async () => {
    const item = await getMovieById(id);
    if (!item) return null;
    const [details, recommendations, episodes] = await Promise.all([
      getMediaDetails(id),
      getRecommendations(id),
      item.kind === "tv" ? getEpisodes(id) : Promise.resolve([] as Episode[]),
    ]);
    return { item, details, recommendations, episodes };
  }, [id]);

  const [bgError, setBgError] = useState(false);
  const [posterError, setPosterError] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [trailerOpen, setTrailerOpen] = useState(false);
  const [shareMessage, setShareMessage] = useState<string | null>(null);
  const [selectedSeason, setSelectedSeason] = useState(1);

  useEffect(() => {
    setBgError(false);
    setPosterError(false);
    setExpanded(false);
    setTrailerOpen(false);
    setShareMessage(null);
    setSelectedSeason(1);
  }, [id]);

  useEffect(() => {
    if (!trailerOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setTrailerOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [trailerOpen]);

  if (loading) return <DetailSkeleton />;

  if (error) {
    return (
      <main className="relative z-10 mx-auto min-h-screen max-w-3xl px-6 pb-24 pt-32">
        <ErrorState message={error} onRetry={retry} />
      </main>
    );
  }

  if (!data) {
    return (
      <main className="relative z-10 mx-auto min-h-screen max-w-2xl px-6 pb-24 pt-32">
        <EmptyState
          icon={Clapperboard}
          title="Title not found"
          description="This movie or show is not in the catalog. It may have moved or been removed."
        >
          <button
            type="button"
            onClick={() => navigate("/")}
            className="mt-1 h-10 rounded-full bg-white px-5 text-sm font-semibold text-black transition-colors hover:bg-white/90 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            Back to Movies Home
          </button>
        </EmptyState>
      </main>
    );
  }

  const { item, details, recommendations, episodes } = data;
  const inList = myListIds.includes(item.id);
  const liked = likedMediaIds.includes(item.id);
  const isShow = item.kind === "tv";
  const backdrop = item.backdropUrl || item.posterUrl;
  const seasons = Array.from(new Set(episodes.map((episode) => episode.season))).sort((a, b) => a - b);
  const seasonEpisodes = episodes.filter((episode) => episode.season === selectedSeason);
  const moreLikeRow = { id: `more-like-${item.id}`, title: "More Like This", kind: item.kind, items: recommendations };

  const handleBack = () => {
    if (window.history.length > 1) {
      window.history.back();
    } else {
      navigate("/");
    }
  };

  const handleShare = async () => {
    const url = window.location.href;
    try {
      if (navigator.share) {
        await navigator.share({ title: item.title, url });
        return;
      }
    } catch {
      // User cancelled the share sheet. Fall through to copying the link when possible.
    }
    try {
      await navigator.clipboard.writeText(url);
      setShareMessage("Link copied");
    } catch {
      setShareMessage("Copy this page URL from the address bar");
    }
    window.setTimeout(() => setShareMessage(null), 2500);
  };

  const firstEpisode = episodes[0];
  const handlePlay = () => {
    navigate(
      isShow && firstEpisode
        ? `/watch/${item.id}?ep=${encodeURIComponent(firstEpisode.id)}`
        : `/watch/${item.id}`
    );
  };

  return (
    <main className="relative z-10 min-h-screen animate-page-enter pb-36 lg:pb-24">
      {/* Cinematic backdrop with gradient fade into the page */}
      <div className="relative h-[62vh] min-h-[420px] max-h-[760px] w-full overflow-hidden">
        {backdrop && !bgError ? (
          <img
            src={backdrop}
            alt=""
            onError={() => setBgError(true)}
            className="h-full w-full scale-105 object-cover object-center"
          />
        ) : (
          <div
            className="h-full w-full"
            style={{
              background: `radial-gradient(ellipse 80% 80% at 65% 35%, ${item.tintFrom} 0%, ${item.tintTo} 45%, #050505 100%)`,
            }}
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-[#050505] via-[#050505]/55 to-[#050505]/15" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#050505]/90 via-[#050505]/30 to-transparent" />
      </div>

      <div className="relative z-10 mx-auto -mt-44 max-w-[1400px] px-4 sm:px-6 lg:-mt-60 lg:px-16">
        <button
          type="button"
          onClick={handleBack}
          className="inline-flex h-10 items-center gap-2 rounded-full bg-black/40 px-4 text-sm font-medium text-white ring-1 ring-white/15 backdrop-blur-md transition-colors hover:bg-black/70 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back</span>
        </button>

        <div className="mt-6 flex flex-col gap-6 lg:flex-row lg:items-end lg:gap-10">
          {/* Title logo placeholder + poster */}
          <div className="hidden w-[180px] shrink-0 lg:block">
            <div
              className="relative aspect-[2/3] w-full overflow-hidden rounded-2xl bg-white/5 shadow-2xl shadow-black/60 ring-1 ring-white/15"
              style={{ background: `linear-gradient(155deg, ${item.tintFrom} 0%, ${item.tintTo} 100%)` }}
            >
              {item.posterUrl && !posterError ? (
                <img
                  src={item.posterUrl}
                  alt={`${item.title} poster`}
                  onError={() => setPosterError(true)}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full flex-col items-center justify-center gap-2 p-4 text-center">
                  <Clapperboard className="h-8 w-8 text-white/40" />
                  <span className="text-sm font-semibold text-white/80">{item.title}</span>
                </div>
              )}
            </div>
          </div>

          <div className="min-w-0 flex-1">
            {/* Logo area placeholder for a future title treatment image */}
            <div
              className="flex h-20 w-52 flex-col items-center justify-center gap-1 rounded-xl border border-dashed border-white/25 bg-black/30 text-center backdrop-blur-sm lg:h-24 lg:w-64"
              aria-label="Title logo placeholder"
            >
              <ImageIcon className="h-5 w-5 text-white/45" />
              <span className="px-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-white/50">
                Title logo placeholder
              </span>
            </div>

            <h1
              className="mt-4 text-3xl font-extrabold tracking-tight text-white drop-shadow-[0_4px_24px_rgba(0,0,0,0.65)] sm:text-5xl lg:text-6xl"
              style={{ fontFamily: "var(--font-display)" }}
            >
              {item.title}
            </h1>

            {/* Metadata row */}
            <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-2 text-sm">
              <span className="font-bold text-[#46d369]">{details.matchScore}% Match</span>
              <span className="inline-flex items-center gap-1 font-medium text-white/90">
                <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                {item.rating.toFixed(1)}
              </span>
              <span className="text-white/80">{item.year}</span>
              <span className="text-white/80">
                {isShow
                  ? `${details.seasons ?? seasons.length} ${(details.seasons ?? seasons.length) === 1 ? "Season" : "Seasons"}`
                  : details.runtimeMin
                  ? formatRuntime(details.runtimeMin)
                  : "Movie"}
              </span>
              <span className="rounded border border-white/30 px-1.5 py-0.5 text-xs font-semibold text-white/85">
                {details.ageRating}
              </span>
              <span className="rounded bg-white/15 px-1.5 py-0.5 text-[11px] font-bold text-white/90">
                {details.quality}
              </span>
              {details.genres.map((genre) => (
                <span
                  key={genre}
                  className="rounded-full border border-white/15 bg-white/[0.06] px-3 py-1 text-xs font-medium text-white/80"
                >
                  {genre}
                </span>
              ))}
            </div>

            {/* Action buttons */}
            <div className="mt-6 flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={handlePlay}
                className="theme-btn-primary inline-flex h-12 items-center justify-center gap-2.5 rounded-full px-7 text-base font-bold shadow-xl shadow-black/25 transition-transform active:scale-95 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#050505]"
              >
                <Play className="h-5 w-5 fill-black text-black" />
                <span>Play</span>
              </button>

              <button
                type="button"
                onClick={() => setTrailerOpen(true)}
                className="hero-action-pill inline-flex h-12 items-center justify-center gap-2 rounded-full px-5 text-sm font-semibold text-white transition-colors hover:bg-white/20 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
              >
                <Clapperboard className="h-4 w-4" />
                <span>Trailer</span>
              </button>

              <button
                type="button"
                onClick={() => onToggleList(item)}
                aria-pressed={inList}
                className="hero-action-pill inline-flex h-12 items-center justify-center gap-2 rounded-full px-5 text-sm font-semibold text-white transition-colors hover:bg-white/20 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
              >
                {inList ? <Check className="h-4 w-4 text-emerald-400" /> : <Plus className="h-4 w-4" />}
                <span>{inList ? "In My List" : "Add to My List"}</span>
              </button>

              <button
                type="button"
                onClick={() => onToggleLike(item)}
                aria-pressed={liked}
                className={`inline-flex h-12 items-center justify-center gap-2 rounded-full border px-5 text-sm font-semibold transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white ${
                  liked
                    ? "border-[#e8384f]/60 bg-[#e8384f]/15 text-[#ff8a97]"
                    : "border-white/15 bg-white/10 text-white hover:bg-white/20"
                }`}
              >
                <Heart className={`h-4 w-4 ${liked ? "fill-current" : ""}`} />
                <span>{liked ? "Liked" : "Like"}</span>
              </button>

              <button
                type="button"
                onClick={handleShare}
                className="inline-flex h-12 w-12 items-center justify-center rounded-full border border-white/15 bg-white/10 text-white transition-colors hover:bg-white/20 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                aria-label="Share this title"
                title="Share"
              >
                <Share2 className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={() => detailsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" })}
                className="inline-flex h-12 items-center justify-center gap-2 rounded-full border border-white/15 bg-white/10 px-5 text-sm font-semibold text-white transition-colors hover:bg-white/20 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
              >
                <Info className="h-4 w-4" />
                <span>More Info</span>
              </button>
            </div>
            {shareMessage && (
              <p className="mt-2 text-xs text-white/70" role="status">
                {shareMessage}
              </p>
            )}

            {/* Synopsis with Read more */}
            <div className="mt-6 max-w-2xl">
              <p className={`text-sm leading-relaxed text-white/80 lg:text-base ${expanded ? "" : "line-clamp-3"}`}>
                {item.synopsis}
              </p>
              {item.synopsis.length > 150 && (
                <button
                  type="button"
                  onClick={() => setExpanded((value) => !value)}
                  aria-expanded={expanded}
                  className="mt-1 rounded text-sm font-semibold text-white/70 hover:text-white cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                >
                  {expanded ? "Read less" : "Read more"}
                </button>
              )}
            </div>
          </div>
        </div>

        <div ref={detailsRef} className="mt-12 scroll-mt-28 space-y-12">
          {/* Cast, director and writers */}
          <section aria-label="Cast and crew">
            <h2 className="text-xl font-semibold text-white/90">Cast</h2>
            <div className="scrollbar-hide mt-4 flex gap-5 overflow-x-auto pb-3">
              {details.cast.map((member, index) => (
                <div key={`${member.name}-${index}`} className="w-24 shrink-0 text-center">
                  <GradientArt
                    from={item.tintFrom}
                    to={item.tintTo}
                    label={initials(member.name)}
                    className="mx-auto h-20 w-20 rounded-full ring-1 ring-white/15 lg:h-24 lg:w-24"
                    labelClassName="text-lg"
                  />
                  <p className="mt-2 truncate text-sm font-medium text-white">{member.name}</p>
                  <p className="truncate text-xs text-white/50">{member.role}</p>
                </div>
              ))}
            </div>
            <div className="mt-4 flex flex-wrap gap-x-8 gap-y-2 text-sm">
              <p>
                <span className="text-white/50">Director: </span>
                <span className="font-medium text-white/90">{details.director}</span>
              </p>
              <p>
                <span className="text-white/50">Writers: </span>
                <span className="font-medium text-white/90">{details.writers.join(", ")}</span>
              </p>
              {item.network && (
                <p>
                  <span className="text-white/50">Network: </span>
                  <span className="font-medium text-white/90">{item.network}</span>
                </p>
              )}
            </div>
          </section>

          {/* Episodes (shows only) */}
          {isShow && (
            <section aria-label="Episodes">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-xl font-semibold text-white/90">Episodes</h2>
                {seasons.length > 1 && (
                  <div className="flex items-center gap-2">
                    <label htmlFor="season-select" className="text-sm text-white/60">
                      Season
                    </label>
                    <select
                      id="season-select"
                      value={selectedSeason}
                      onChange={(e) => setSelectedSeason(Number(e.target.value))}
                      className="h-10 rounded-full border border-white/15 bg-[#141418] px-4 text-sm font-medium text-white focus:outline-none focus:ring-2 focus:ring-white cursor-pointer"
                    >
                      {seasons.map((season) => (
                        <option key={season} value={season}>
                          Season {season}
                        </option>
                      ))}
                    </select>
                  </div>
                )}
              </div>

              {seasonEpisodes.length === 0 ? (
                <p className="mt-4 text-sm text-white/55">No episodes are listed for this season.</p>
              ) : (
                <ul className="mt-4 divide-y divide-white/[0.07] overflow-hidden rounded-3xl border border-white/10 bg-white/[0.03]">
                  {seasonEpisodes.map((episode) => (
                    <li key={episode.id}>
                      <button
                        type="button"
                        onClick={() => navigate(`/watch/${item.id}?ep=${encodeURIComponent(episode.id)}`)}
                        className="group flex w-full flex-col gap-4 p-4 text-left transition-colors hover:bg-white/[0.05] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-white sm:flex-row sm:items-center lg:p-5"
                      >
                        <div
                          className="relative flex aspect-video w-full shrink-0 items-center justify-center overflow-hidden rounded-xl ring-1 ring-white/10 sm:w-44 lg:w-52"
                          style={{
                            background: `linear-gradient(145deg, ${episode.tintFrom}, ${episode.tintTo})`,
                          }}
                        >
                          <span className="absolute left-2 top-2 rounded bg-black/55 px-1.5 py-0.5 text-[10px] font-bold text-white/85">
                            E{episode.episode}
                          </span>
                          <span className="flex h-11 w-11 items-center justify-center rounded-full bg-white/90 text-black shadow-lg transition-transform group-hover:scale-110">
                            <Play className="ml-0.5 h-4 w-4 fill-black text-black" />
                          </span>
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-baseline justify-between gap-2">
                            <h3 className="text-base font-semibold text-white">
                              {episode.episode}. {episode.title}
                            </h3>
                            <span className="text-xs text-white/50">{episode.durationMin} min</span>
                          </div>
                          <p className="mt-1.5 text-sm leading-relaxed text-white/65">{episode.synopsis}</p>
                        </div>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          )}
        </div>
      </div>

      {/* More Like This */}
      {recommendations.length > 0 && (
        <div className="relative z-10 mt-4">
          <MediaRow
            row={moreLikeRow}
            selectedProvider=""
            loading={false}
            onSelectItem={(selected) => navigate(`/title/${selected.id}`)}
            onPlayItem={(selected) =>
              navigate(
                selected.kind === "tv" ? `/watch/${selected.id}` : `/watch/${selected.id}`
              )
            }
            onToggleList={onToggleList}
            onToggleLike={onToggleLike}
            isInList={(mediaId) => myListIds.includes(mediaId)}
            isLiked={(mediaId) => likedMediaIds.includes(mediaId)}
          />
        </div>
      )}

      {/* Trailer placeholder dialog */}
      {trailerOpen && (
        <div
          className="animate-fade-in fixed inset-0 z-[95] flex items-center justify-center bg-black/80 p-4 backdrop-blur-md"
          role="dialog"
          aria-modal="true"
          aria-labelledby="trailer-title"
          onClick={() => setTrailerOpen(false)}
        >
          <div
            className="menu-panel relative w-full max-w-2xl overflow-hidden rounded-3xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setTrailerOpen(false)}
              aria-label="Close trailer"
              className="absolute right-3 top-3 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-black/60 text-white transition-colors hover:bg-black/85 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              <X className="h-4 w-4" />
            </button>
            <div
              className="flex aspect-video flex-col items-center justify-center gap-3 px-6 text-center"
              style={{ background: `linear-gradient(135deg, ${item.tintFrom}, ${item.tintTo})` }}
            >
              <span className="rounded-full border border-white/20 bg-black/30 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.2em] text-white/80">
                Trailer placeholder
              </span>
              <h2 id="trailer-title" className="text-xl font-bold text-white">
                Official trailer for {item.title}
              </h2>
              <p className="max-w-md text-sm leading-relaxed text-white/70">
                No trailer is connected yet. When the backend is ready, the trailer will stream here through
                getStreamUrl().
              </p>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
