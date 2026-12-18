import { Play, Plus, Check, Info, Star, Calendar, Sparkles } from "lucide-react";
import { HeroSlide } from "../mocks/catalog";

interface HeroCarouselProps {
  slides: HeroSlide[];
  activeIndex: number;
  onChangeSlide: (index: number) => void;
  onPlay: (slide: HeroSlide) => void;
  onMoreInfo: (slide: HeroSlide) => void;
  onToggleList: (slide: HeroSlide) => void;
  isInList: (id: string) => boolean;
}

export function HeroCarousel({
  slides,
  activeIndex,
  onChangeSlide,
  onPlay,
  onMoreInfo,
  onToggleList,
  isInList,
}: HeroCarouselProps) {
  if (slides.length === 0) {
    return (
      <section className="relative w-full h-[85vh] min-h-[540px] max-h-[820px] flex items-end px-6 pb-20 lg:pb-24 lg:pl-16">
        <div className="max-w-xl w-full space-y-4">
          <div className="h-12 w-80 rounded-xl bg-white/10 animate-pulse" />
          <div className="h-5 w-48 rounded-lg bg-white/10 animate-pulse" />
          <div className="h-10 w-full rounded-lg bg-white/10 animate-pulse" />
          <div className="flex gap-3">
            <div className="h-[52px] w-32 rounded-full bg-white/15 animate-pulse" />
            <div className="h-[50px] w-32 rounded-full bg-white/10 animate-pulse" />
          </div>
        </div>
      </section>
    );
  }

  const slide = slides[activeIndex % slides.length];
  const saved = isInList(slide.id);

  return (
    <section
      aria-label="Featured Spotlight"
      className="relative w-full h-[85vh] min-h-[540px] max-h-[820px] flex items-end overflow-visible"
    >
      {/* Full-bleed extending backdrop container */}
      <div className="hero-backdrop-mask pointer-events-none absolute top-0 left-0 right-0 h-[calc(100%+20vh)] overflow-hidden">
        {slides.map((s, idx) => {
          const isCurrent = idx === activeIndex;
          const img = s.backdropUrl || s.posterUrl;
          return (
            <div
              key={s.id}
              className={`absolute inset-0 transition-opacity duration-700 ease-out ${
                isCurrent ? "opacity-100" : "opacity-0"
              }`}
              style={{
                background: `radial-gradient(ellipse 75% 65% at 62% 36%, ${s.ambientColor} 0%, #050505 85%)`,
              }}
            >
              {/* Atmospheric Full-Bleed Artwork Layer */}
              <img
                src={img}
                alt=""
                className="w-full h-full object-cover object-center scale-110 blur-2xl opacity-55"
              />
              {/* Crisp Right-Side Spotlight Poster Art */}
              <div className="hidden md:block absolute right-12 lg:right-24 top-1/2 -translate-y-1/2 w-[260px] lg:w-[320px] aspect-[2/3] rounded-2xl overflow-hidden shadow-[0_30px_90px_rgba(0,0,0,0.8)] ring-1 ring-white/15 opacity-90">
                <img
                  src={s.posterUrl}
                  alt={s.title}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />
              </div>
            </div>
          );
        })}

        {/* Scrim overlays matching the Movies look */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/25 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/35 to-transparent" />
      </div>

      {/* Hero Foreground Content */}
      <div className="relative z-10 w-full px-4 pb-20 sm:px-6 lg:pb-24 lg:pl-16 flex flex-col items-start gap-4 lg:gap-6">
        <div className="max-w-2xl flex flex-col items-start gap-3.5 sm:gap-4 lg:gap-5">
          <div className="max-h-36 lg:max-h-48 flex flex-col items-start">
            <span className="text-[11px] lg:text-xs font-semibold tracking-[0.26em] uppercase text-white/65 mb-1.5">
              {slide.subtitleTag}
            </span>
            <h1
              className="text-3xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-white drop-shadow-[0_4px_24px_rgba(0,0,0,0.65)] line-clamp-2"
              style={{ fontFamily: "var(--font-display)" }}
            >
              {slide.title}
            </h1>
          </div>

          {/* Metadata Row */}
          <div className="flex flex-wrap items-center gap-2.5 text-sm lg:text-base font-medium text-white">
            <span className="inline-flex items-center gap-1.5">
              <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
              <span>{slide.rating.toFixed(1)}</span>
            </span>
            <span className="text-white/50 text-[10px]" aria-hidden="true">
              •
            </span>
            <span className="inline-flex items-center gap-1.5 text-white/90">
              <Calendar className="w-4 h-4 text-white/70" />
              <span>{slide.year}</span>
            </span>
            <span className="text-white/50 text-[10px]" aria-hidden="true">
              •
            </span>
            <span className="inline-flex items-center gap-1.5 text-white/90">
              <Sparkles className="w-4 h-4 text-white/70" />
              <span>{slide.genre}</span>
            </span>
          </div>

          {/* 2-line Clamped Synopsis */}
          <p className="text-sm lg:text-base leading-relaxed text-white/85 line-clamp-2 max-w-xl drop-shadow">
            {slide.synopsis}
          </p>

          {/* CTA Buttons Row */}
          <div className="flex flex-wrap items-center gap-2.5 sm:gap-3 pt-1">
            <button
              type="button"
              onClick={() => onPlay(slide)}
              className="theme-btn-primary inline-flex items-center justify-center gap-2 sm:gap-2.5 h-11 sm:h-[52px] px-5 sm:px-7 rounded-full font-bold text-base sm:text-lg tracking-wide shadow-xl shadow-black/20 transition-transform active:scale-95 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              <Play className="w-4 h-4 sm:w-5 sm:h-5 fill-black text-black" />
              <span>Play</span>
            </button>

            <div className="hero-action-pill inline-flex items-center h-11 sm:h-[50px] rounded-full overflow-hidden">
              <button
                type="button"
                onClick={() => onToggleList(slide)}
                aria-label={saved ? "Remove from My List" : "Add to My List"}
                title={saved ? "In My List" : "Add to My List"}
                className="flex items-center justify-center px-4 sm:px-5 h-full text-white hover:bg-white/10 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-white"
              >
                {saved ? <Check className="w-5 h-5 text-emerald-400" /> : <Plus className="w-5 h-5" />}
              </button>
              <span className="w-px h-6 bg-white/25" aria-hidden="true" />
              <button
                type="button"
                onClick={() => onMoreInfo(slide)}
                aria-label="More Info"
                title="More Info"
                className="flex items-center justify-center px-4 sm:px-5 h-full text-white hover:bg-white/10 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-white"
              >
                <Info className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Mobile/tablet slide dots */}
          <div className="flex lg:hidden items-center gap-1.5 pt-1" role="tablist" aria-label="Hero slides mobile">
            {slides.map((s, idx) => {
              const isCurrent = idx === activeIndex;
              return (
                <button
                  key={`mob-${s.id}`}
                  type="button"
                  role="tab"
                  aria-selected={isCurrent}
                  aria-label={`Go to slide ${idx + 1}: ${s.title}`}
                  onClick={() => onChangeSlide(idx)}
                  className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white ${
                    isCurrent ? "w-6 bg-white" : "w-1.5 bg-white/45 hover:bg-white/75"
                  }`}
                />
              );
            })}
          </div>
        </div>
      </div>

      {/* Bottom-Right Slide Progress Dots */}
      <div
        className="hidden lg:flex items-center gap-2 absolute bottom-32 right-16 z-20"
        role="tablist"
        aria-label="Hero slides"
      >
        {slides.map((s, idx) => {
          const isCurrent = idx === activeIndex;
          return (
            <button
              key={s.id}
              type="button"
              role="tab"
              aria-selected={isCurrent}
              aria-label={`Go to slide ${idx + 1}: ${s.title}`}
              onClick={() => onChangeSlide(idx)}
              className={`relative h-2 rounded-full overflow-hidden transition-all duration-300 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white ${
                isCurrent ? "w-8 bg-white/30" : "w-2 bg-white/85 hover:bg-white"
              }`}
            >
              {isCurrent && (
                <span
                  key={`${s.id}-${activeIndex}`}
                  className="dot-filling absolute inset-y-0 left-0 bg-white rounded-full"
                />
              )}
            </button>
          );
        })}
      </div>
    </section>
  );
}
