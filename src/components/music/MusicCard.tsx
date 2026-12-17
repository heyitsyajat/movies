import { Play, UserRound } from "lucide-react";
import { GradientArt } from "../GradientArt";
import { initials } from "../../lib/format";

interface MusicCardProps {
  title: string;
  subtitle: string;
  from: string;
  to: string;
  artLabel?: string;
  /** Round art for artists */
  round?: boolean;
  onOpen: () => void;
  onPlay: () => void;
  playLabel?: string;
  /** Extra classes for the outer wrapper (for example "!w-full" in grids) */
  className?: string;
}

/**
 * Music card with the same size, spacing and hover feel as PosterCard.
 */
export function MusicCard({
  title,
  subtitle,
  from,
  to,
  artLabel,
  round = false,
  onOpen,
  onPlay,
  playLabel,
  className = "",
}: MusicCardProps) {
  return (
    <div className={`group/card relative w-[140px] flex-shrink-0 lg:w-[200px] ${className}`}>
      <div className="relative aspect-square w-full overflow-hidden rounded-xl shadow-xl shadow-black/40 ring-1 ring-white/10 transition-transform duration-300 ease-out lg:group-hover/card:-translate-y-1.5 lg:group-hover/card:scale-[1.03]">
        <button
          type="button"
          onClick={onOpen}
          aria-label={`Open ${title}`}
          className="absolute inset-0 z-10 rounded-xl cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
        >
          <GradientArt
            from={from}
            to={to}
            label={artLabel ?? initials(title)}
            icon={round ? <UserRound className="h-10 w-10 lg:h-14 lg:w-14" /> : undefined}
            className={`h-full w-full ${round ? "!rounded-full" : ""}`}
            labelClassName="text-2xl lg:text-4xl"
          />
        </button>

        <div
          className={`pointer-events-none absolute inset-0 bg-black/30 opacity-0 transition-opacity group-hover/card:opacity-100 group-focus-within/card:opacity-100 ${
            round ? "rounded-full" : ""
          }`}
        />

        <button
          type="button"
          onClick={onPlay}
          aria-label={playLabel ?? `Play ${title}`}
          className={`absolute bottom-2.5 right-2.5 z-20 flex h-10 w-10 items-center justify-center rounded-full bg-white text-black shadow-lg transition-all duration-200 hover:scale-105 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-black lg:translate-y-1 lg:opacity-0 lg:group-hover/card:translate-y-0 lg:group-hover/card:opacity-100 group-focus-within/card:translate-y-0 group-focus-within/card:opacity-100 ${
            round ? "max-lg:right-2.5" : ""
          }`}
        >
          <Play className="ml-0.5 h-4 w-4 fill-black text-black" />
        </button>
      </div>

      <div className="mt-2 px-0.5">
        <button
          type="button"
          onClick={onOpen}
          className="block w-full truncate rounded text-left text-[13px] font-medium text-white/90 hover:text-white cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white lg:text-sm"
        >
          {title}
        </button>
        <p className="mt-0.5 truncate text-[11px] text-white/55 lg:text-xs">{subtitle}</p>
      </div>
    </div>
  );
}

export function MusicCardSkeleton() {
  return (
    <div className="w-[140px] flex-shrink-0 lg:w-[200px]">
      <div className="aspect-square w-full animate-pulse rounded-xl bg-white/[0.06]" />
      <div className="mt-2.5 h-3.5 w-3/4 animate-pulse rounded bg-white/[0.06]" />
      <div className="mt-1.5 h-3 w-1/2 animate-pulse rounded bg-white/[0.05]" />
    </div>
  );
}
