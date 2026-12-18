import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, ChevronDown, ChevronUp, Check } from "lucide-react";
import { DROPDOWN_PROVIDERS, MediaItem, RowConfig } from "../mocks/catalog";
import { PosterCard, PosterSkeleton } from "./PosterCard";

interface CardActions {
  onPlayItem?: (item: MediaItem) => void;
  onToggleList?: (item: MediaItem) => void;
  onToggleLike?: (item: MediaItem) => void;
  isInList?: (id: string) => boolean;
  isLiked?: (id: string) => boolean;
}

interface Top10RowProps extends CardActions {
  items: MediaItem[];
  loading: boolean;
  onSelectItem: (item: MediaItem) => void;
}

export function Top10Row({
  items,
  loading,
  onSelectItem,
  onPlayItem,
  onToggleList,
  onToggleLike,
  isInList,
  isLiked,
}: Top10RowProps) {
  const trackRef = useRef<HTMLDivElement>(null);

  const scrollByAmount = (direction: -1 | 1) => {
    if (!trackRef.current) return;
    trackRef.current.scrollBy({
      left: direction * trackRef.current.clientWidth * 0.75,
      behavior: "smooth",
    });
  };

  return (
    <section aria-label="Top 10 on Movies today" className="relative z-10 pb-2">
      <div className="mb-1 px-4 sm:px-6 lg:px-16">
        <h2 className="text-lg font-semibold leading-7 text-white/90 drop-shadow-[0_3px_3px_rgba(0,0,0,0.12)] sm:text-xl">
          Top 10 on Movies today
        </h2>
      </div>

      <div className="group/row relative">
        <button
          type="button"
          onClick={() => scrollByAmount(-1)}
          aria-label="Scroll Top 10 left"
          className="absolute left-4 top-1/2 z-20 hidden h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full border border-white/10 bg-black/55 text-white opacity-0 backdrop-blur-md transition-opacity hover:bg-black/80 group-hover/row:opacity-100 focus-visible:opacity-100 cursor-pointer lg:flex"
        >
          <ChevronLeft className="h-6 w-6" />
        </button>

        <div
          ref={trackRef}
          className="carousel-edge-fade scrollbar-hide flex min-h-[300px] items-end gap-4 overflow-x-auto px-4 pb-10 pt-4 sm:px-6 lg:min-h-[356px] lg:px-16"
        >
          {loading
            ? Array.from({ length: 8 }, (_, idx) => (
                <div key={idx} className="flex flex-shrink-0 items-end">
                  <span
                    className="rank-numeral flex h-[210px] items-end text-[150px] select-none lg:h-[300px] lg:text-[220px]"
                    aria-hidden="true"
                  >
                    {idx + 1}
                  </span>
                  <div className="z-10 -ml-4 lg:-ml-6">
                    <PosterSkeleton />
                  </div>
                </div>
              ))
            : items.map((item, idx) => (
                <div key={item.id} className="flex flex-shrink-0 items-end">
                  <span
                    className="rank-numeral flex h-[210px] items-end text-[150px] select-none lg:h-[300px] lg:text-[220px]"
                    aria-hidden="true"
                  >
                    {idx + 1}
                  </span>
                  <PosterCard
                    item={item}
                    onSelect={onSelectItem}
                    onPlay={onPlayItem}
                    onToggleList={onToggleList}
                    onToggleLike={onToggleLike}
                    inList={isInList?.(item.id) ?? false}
                    liked={isLiked?.(item.id) ?? false}
                    className="z-10 -ml-4 lg:-ml-6"
                  />
                </div>
              ))}
        </div>

        <button
          type="button"
          onClick={() => scrollByAmount(1)}
          aria-label="Scroll Top 10 right"
          className="absolute right-4 top-1/2 z-20 hidden h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full border border-white/10 bg-black/55 text-white opacity-0 backdrop-blur-md transition-opacity hover:bg-black/80 group-hover/row:opacity-100 focus-visible:opacity-100 cursor-pointer lg:flex"
        >
          <ChevronRight className="h-6 w-6" />
        </button>
      </div>
    </section>
  );
}

interface MediaRowProps extends CardActions {
  row: RowConfig;
  selectedProvider: string;
  providerItems?: MediaItem[];
  loading: boolean;
  onChangeProvider?: (providerName: string) => void;
  onSelectItem: (item: MediaItem) => void;
  onOpenCategory?: (row: RowConfig) => void;
}

export function MediaRow({
  row,
  selectedProvider,
  providerItems,
  loading,
  onChangeProvider,
  onSelectItem,
  onOpenCategory,
  onPlayItem,
  onToggleList,
  onToggleLike,
  isInList,
  isLiked,
}: MediaRowProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const [dropdownOpen, setDropdownOpen] = useState(false);

  useEffect(() => {
    if (!dropdownOpen) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setDropdownOpen(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKey);
    };
  }, [dropdownOpen]);

  const scrollByAmount = (direction: -1 | 1) => {
    if (!trackRef.current) return;
    trackRef.current.scrollBy({
      left: direction * trackRef.current.clientWidth * 0.75,
      behavior: "smooth",
    });
  };

  const displayItems = row.isProviderFilter && providerItems ? providerItems : row.items;

  return (
    <section aria-label={row.title} className="relative z-10 pb-2">
      <div className="mb-1 flex items-center gap-1.5 px-4 sm:px-6 lg:px-16">
        {row.isProviderFilter ? (
          <div ref={dropdownRef} className="relative inline-flex flex-wrap items-center gap-2">
            <h2 className="text-lg font-semibold leading-7 text-white/90 drop-shadow-[0_3px_3px_rgba(0,0,0,0.12)] sm:text-xl">
              {row.title}
            </h2>
            <button
              type="button"
              onClick={() => setDropdownOpen((v) => !v)}
              aria-expanded={dropdownOpen}
              aria-haspopup="menu"
              className="inline-flex items-center gap-1 rounded text-lg font-semibold leading-7 text-white/90 underline decoration-[#A3AAAE] decoration-2 underline-offset-4 hover:text-white cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white sm:text-xl"
            >
              <span>{selectedProvider}</span>
              {dropdownOpen ? (
                <ChevronUp className="h-4 w-4 text-white/70" />
              ) : (
                <ChevronDown className="h-4 w-4 text-white/70" />
              )}
            </button>

            {dropdownOpen && (
              <div
                role="menu"
                aria-label={`Select provider for ${row.title}`}
                className="menu-panel absolute left-0 top-full z-50 mt-2 w-56 max-w-[calc(100vw-32px)] rounded-2xl p-1.5 sm:left-14"
              >
                {DROPDOWN_PROVIDERS.map((prov) => {
                  const active = prov.name === selectedProvider;
                  return (
                    <button
                      key={prov.id}
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        onChangeProvider?.(prov.name);
                        setDropdownOpen(false);
                      }}
                      className={`menu-item flex w-full items-center justify-between rounded-xl px-3 py-2.5 transition-colors cursor-pointer ${
                        active ? "font-medium text-white" : ""
                      }`}
                    >
                      <span className="flex items-center gap-3">
                        <span
                          className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[10px] font-extrabold"
                          style={{ backgroundColor: prov.bg, color: prov.fg }}
                        >
                          {prov.short}
                        </span>
                        <span>{prov.name}</span>
                      </span>
                      {active && <Check className="h-4 w-4 text-white" />}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        ) : row.hasChevron ? (
          <button
            type="button"
            onClick={() => onOpenCategory?.(row)}
            className="group/title inline-flex items-center gap-1.5 rounded text-lg font-semibold leading-7 text-white/90 drop-shadow-[0_3px_3px_rgba(0,0,0,0.12)] hover:text-white cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white sm:text-xl"
          >
            <h2>{row.title}</h2>
            <ChevronRight className="h-4 w-4 text-white/50 transition-all group-hover/title:translate-x-0.5 group-hover/title:text-white" />
          </button>
        ) : (
          <h2 className="text-lg font-semibold leading-7 text-white/90 drop-shadow-[0_3px_3px_rgba(0,0,0,0.12)] sm:text-xl">
            {row.title}
          </h2>
        )}
      </div>

      <div className="group/row relative">
        <button
          type="button"
          onClick={() => scrollByAmount(-1)}
          aria-label={`Scroll ${row.title} left`}
          className="absolute left-4 top-1/2 z-20 hidden h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full border border-white/10 bg-black/55 text-white opacity-0 backdrop-blur-md transition-opacity hover:bg-black/80 group-hover/row:opacity-100 focus-visible:opacity-100 cursor-pointer lg:flex"
        >
          <ChevronLeft className="h-6 w-6" />
        </button>

        <div
          ref={trackRef}
          className="carousel-edge-fade scrollbar-hide flex min-h-[300px] gap-4 overflow-x-auto px-4 pb-10 pt-4 sm:px-6 lg:min-h-[356px] lg:px-16"
        >
          {loading
            ? Array.from({ length: 8 }, (_, idx) => <PosterSkeleton key={idx} />)
            : displayItems.map((item) => (
                <PosterCard
                  key={`${row.id}-${item.id}`}
                  item={item}
                  onSelect={onSelectItem}
                  onPlay={onPlayItem}
                  onToggleList={onToggleList}
                  onToggleLike={onToggleLike}
                  inList={isInList?.(item.id) ?? false}
                  liked={isLiked?.(item.id) ?? false}
                />
              ))}
        </div>

        <button
          type="button"
          onClick={() => scrollByAmount(1)}
          aria-label={`Scroll ${row.title} right`}
          className="absolute right-4 top-1/2 z-20 hidden h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full border border-white/10 bg-black/55 text-white opacity-0 backdrop-blur-md transition-opacity hover:bg-black/80 group-hover/row:opacity-100 focus-visible:opacity-100 cursor-pointer lg:flex"
        >
          <ChevronRight className="h-6 w-6" />
        </button>
      </div>
    </section>
  );
}
