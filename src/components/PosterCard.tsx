import { useState } from "react";
import { Play, Star, Film, Tv, Plus, Check, Heart } from "lucide-react";
import { MediaItem } from "../mocks/catalog";

interface PosterCardProps {
  item: MediaItem;
  onSelect: (item: MediaItem) => void;
  className?: string;
  /** Quick action: start playing the title */
  onPlay?: (item: MediaItem) => void;
  /** Quick action: add or remove from My List */
  onToggleList?: (item: MediaItem) => void;
  /** Quick action: like or unlike the title */
  onToggleLike?: (item: MediaItem) => void;
  inList?: boolean;
  liked?: boolean;
}

export function PosterCard({
  item,
  onSelect,
  className = "",
  onPlay,
  onToggleList,
  onToggleLike,
  inList = false,
  liked = false,
}: PosterCardProps) {
  const [imgError, setImgError] = useState(false);
  const [imgLoaded, setImgLoaded] = useState(false);
  const Icon = item.kind === "tv" ? Tv : Film;
  const hasActions = Boolean(onPlay || onToggleList || onToggleLike);

  return (
    <div className={`group/card relative w-[140px] flex-shrink-0 text-left lg:w-[200px] ${className}`}>
      {/* 2:3 Poster Box with subtle lift on hover */}
      <div
        className="relative aspect-[2/3] w-full overflow-hidden rounded-xl bg-white/5 shadow-xl shadow-black/40 ring-1 ring-white/10 transition-all duration-300 ease-out group-focus-within/card:ring-2 group-focus-within/card:ring-white lg:group-hover/card:z-20 lg:group-hover/card:-translate-y-1.5 lg:group-hover/card:scale-[1.04] lg:group-hover/card:shadow-2xl lg:group-hover/card:ring-white/25"
        style={{
          background: `linear-gradient(155deg, ${item.tintFrom} 0%, ${item.tintTo} 100%)`,
        }}
      >
        {/* Title fallback while loading or on error */}
        {(!imgLoaded || imgError || !item.posterUrl) && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 p-4 text-center">
            <Icon className="h-7 w-7 text-white/40" />
            <p className="line-clamp-3 text-xs font-semibold text-white/75">{item.title}</p>
          </div>
        )}

        {!imgError && item.posterUrl && (
          <img
            src={item.posterUrl}
            alt=""
            loading="lazy"
            onLoad={() => setImgLoaded(true)}
            onError={() => setImgError(true)}
            className={`relative h-full w-full object-cover transition-all duration-300 lg:group-hover/card:brightness-[0.45] ${
              imgLoaded ? "opacity-100" : "opacity-0"
            }`}
          />
        )}

        {/* Main button opens the details page */}
        <button
          type="button"
          onClick={() => onSelect(item)}
          aria-label={`Open details for ${item.title}`}
          className="absolute inset-0 z-10 rounded-xl cursor-pointer focus-visible:outline-none"
        >
          <span className="sr-only">{item.title}</span>
        </button>

        {/* Expanding mini-preview with quick actions (desktop hover / keyboard focus) */}
        <div className="pointer-events-none absolute inset-0 z-20 flex flex-col justify-end bg-gradient-to-t from-black/95 via-black/50 to-transparent p-2.5 opacity-0 transition-opacity duration-300 lg:p-3 lg:group-hover/card:pointer-events-auto lg:group-hover/card:opacity-100 lg:group-focus-within/card:pointer-events-auto lg:group-focus-within/card:opacity-100">
          <p className="line-clamp-2 text-sm font-semibold leading-snug text-white drop-shadow">
            {item.title}
          </p>
          <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] text-white/85">
            <span>{item.year}</span>
            <span className="inline-flex items-center gap-1">
              <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
              {item.rating.toFixed(1)}
            </span>
            <span className="rounded border border-white/25 px-1 text-[9px] font-semibold uppercase">
              {item.kind === "tv" ? "Series" : "Film"}
            </span>
          </div>

          {hasActions && (
            <div className="mt-2.5 flex items-center gap-1.5">
              {onPlay && (
                <button
                  type="button"
                  onClick={() => onPlay(item)}
                  aria-label={`Play ${item.title}`}
                  className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-black transition-transform hover:scale-110 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                >
                  <Play className="ml-0.5 h-3.5 w-3.5 fill-black text-black" />
                </button>
              )}
              {onToggleList && (
                <button
                  type="button"
                  onClick={() => onToggleList(item)}
                  aria-label={inList ? `Remove ${item.title} from My List` : `Add ${item.title} to My List`}
                  aria-pressed={inList}
                  className="flex h-8 w-8 items-center justify-center rounded-full border border-white/25 bg-black/55 text-white transition-colors hover:bg-black/85 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                >
                  {inList ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Plus className="h-3.5 w-3.5" />}
                </button>
              )}
              {onToggleLike && (
                <button
                  type="button"
                  onClick={() => onToggleLike(item)}
                  aria-label={liked ? `Unlike ${item.title}` : `Like ${item.title}`}
                  aria-pressed={liked}
                  className={`flex h-8 w-8 items-center justify-center rounded-full border border-white/25 bg-black/55 transition-colors hover:bg-black/85 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white ${
                    liked ? "text-[#e8384f]" : "text-white"
                  }`}
                >
                  <Heart className={`h-3.5 w-3.5 ${liked ? "fill-current" : ""}`} />
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Mobile/Tablet Title & Rating Below Card (<1024px) */}
      <div className="mt-2 px-0.5 lg:hidden">
        <h3 className="truncate text-[13px] font-medium text-white/90">{item.title}</h3>
        <div className="mt-0.5 flex items-center gap-1.5 text-[11px] text-white/55">
          <Star className="h-3 w-3 fill-white/60 text-white/60" />
          <span>{item.rating.toFixed(1)}</span>
          <span>{item.year}</span>
        </div>
      </div>
    </div>
  );
}

export function PosterSkeleton({ className = "" }: { className?: string }) {
  return (
    <div
      className={`aspect-[2/3] w-[140px] flex-shrink-0 animate-pulse rounded-xl bg-white/[0.06] shadow-xl shadow-black/30 lg:w-[200px] ${className}`}
    />
  );
}
