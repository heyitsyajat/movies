import { useRef } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { PROVIDERS, ProviderInfo } from "../mocks/catalog";

interface ProviderRowProps {
  selectedProviderId: string | null;
  onSelectProvider: (provider: ProviderInfo) => void;
}

export function ProviderRow({ selectedProviderId, onSelectProvider }: ProviderRowProps) {
  const trackRef = useRef<HTMLDivElement>(null);

  const scrollByAmount = (direction: -1 | 1) => {
    if (!trackRef.current) return;
    const width = trackRef.current.clientWidth;
    trackRef.current.scrollBy({ left: direction * width * 0.75, behavior: "smooth" });
  };

  return (
    <section aria-label="Browse by Provider" className="relative z-10 pt-2 pb-6">
      <div className="px-4 sm:px-6 lg:px-16 mb-1">
        <h2 className="text-lg sm:text-xl leading-7 font-semibold text-white/90 drop-shadow-[0_3px_3px_rgba(0,0,0,0.12)]">
          Browse by Provider
        </h2>
      </div>

      <div className="relative group/row">
        <button
          type="button"
          onClick={() => scrollByAmount(-1)}
          aria-label="Scroll providers left"
          className="hidden lg:flex items-center justify-center w-12 h-12 rounded-full bg-black/55 backdrop-blur-md border border-white/10 text-white opacity-0 group-hover/row:opacity-100 transition-opacity absolute left-4 top-1/2 -translate-y-1/2 z-20 hover:bg-black/80 cursor-pointer"
        >
          <ChevronLeft className="w-6 h-6" />
        </button>

        <div
          ref={trackRef}
          className="carousel-edge-fade flex items-start gap-4 sm:gap-5 lg:gap-6 overflow-x-auto pt-4 pb-6 px-4 sm:px-6 lg:px-16 scrollbar-hide"
        >
          {PROVIDERS.map((provider) => {
            const isSelected = selectedProviderId === provider.id;
            return (
              <button
                key={provider.id}
                type="button"
                onClick={() => onSelectProvider(provider)}
                className="group/tile flex-shrink-0 w-[76px] lg:w-[92px] flex flex-col items-center gap-2 text-center cursor-pointer focus-visible:outline-none"
              >
                <div
                  className={`w-16 h-16 lg:w-20 lg:h-20 rounded-2xl flex items-center justify-center transition-all duration-300 shadow-lg shadow-black/30 ${
                    isSelected
                      ? "ring-2 ring-white scale-105"
                      : "ring-1 ring-white/10 group-hover/tile:ring-white/30 group-hover/tile:scale-105"
                  }`}
                  style={{ backgroundColor: provider.bg, color: provider.fg }}
                >
                  <span className="font-extrabold tracking-tight text-sm lg:text-base px-1.5 leading-none select-none">
                    {provider.short}
                  </span>
                </div>
                <span
                  className={`text-[11px] lg:text-xs font-medium leading-tight line-clamp-2 transition-colors ${
                    isSelected ? "text-white" : "text-white/55 group-hover/tile:text-white"
                  }`}
                >
                  {provider.name}
                </span>
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => scrollByAmount(1)}
          aria-label="Scroll providers right"
          className="hidden lg:flex items-center justify-center w-12 h-12 rounded-full bg-black/55 backdrop-blur-md border border-white/10 text-white opacity-0 group-hover/row:opacity-100 transition-opacity absolute right-4 top-1/2 -translate-y-1/2 z-20 hover:bg-black/80 cursor-pointer"
        >
          <ChevronRight className="w-6 h-6" />
        </button>
      </div>
    </section>
  );
}
