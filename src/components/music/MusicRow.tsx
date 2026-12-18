import { useRef, type ReactNode } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { MusicCardSkeleton } from "./MusicCard";

interface MusicRowProps {
  title: string;
  children: ReactNode;
  loading?: boolean;
  skeletonCount?: number;
  onSeeAll?: () => void;
  seeAllLabel?: string;
}

/** Horizontal scroll row that matches the movie MediaRow layout. */
export function MusicRow({
  title,
  children,
  loading = false,
  skeletonCount = 6,
  onSeeAll,
  seeAllLabel = "See all",
}: MusicRowProps) {
  const trackRef = useRef<HTMLDivElement>(null);

  const scrollByAmount = (direction: -1 | 1) => {
    if (!trackRef.current) return;
    trackRef.current.scrollBy({
      left: direction * trackRef.current.clientWidth * 0.75,
      behavior: "smooth",
    });
  };

  return (
    <section aria-label={title} className="relative z-10 pb-2">
      <div className="mb-1 flex items-center justify-between gap-3 px-4 sm:px-6 lg:px-16">
        <h2 className="text-lg font-semibold leading-7 text-white/90 drop-shadow-[0_3px_3px_rgba(0,0,0,0.12)] sm:text-xl">
          {title}
        </h2>
        {onSeeAll && (
          <button
            type="button"
            onClick={onSeeAll}
            className="rounded px-1 text-xs font-semibold text-white/55 hover:text-white cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            {seeAllLabel}
          </button>
        )}
      </div>

      <div className="group/row relative">
        <button
          type="button"
          onClick={() => scrollByAmount(-1)}
          aria-label={`Scroll ${title} left`}
          className="absolute left-4 top-1/2 z-20 hidden h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full border border-white/10 bg-black/55 text-white opacity-0 backdrop-blur-md transition-opacity hover:bg-black/80 group-hover/row:opacity-100 focus-visible:opacity-100 cursor-pointer lg:flex"
        >
          <ChevronLeft className="h-6 w-6" />
        </button>

        <div
          ref={trackRef}
          className="carousel-edge-fade scrollbar-hide flex gap-4 overflow-x-auto px-4 pb-6 pt-4 sm:px-6 lg:px-16"
        >
          {loading
            ? Array.from({ length: skeletonCount }, (_, index) => <MusicCardSkeleton key={index} />)
            : children}
        </div>

        <button
          type="button"
          onClick={() => scrollByAmount(1)}
          aria-label={`Scroll ${title} right`}
          className="absolute right-4 top-1/2 z-20 hidden h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full border border-white/10 bg-black/55 text-white opacity-0 backdrop-blur-md transition-opacity hover:bg-black/80 group-hover/row:opacity-100 focus-visible:opacity-100 cursor-pointer lg:flex"
        >
          <ChevronRight className="h-6 w-6" />
        </button>
      </div>
    </section>
  );
}
