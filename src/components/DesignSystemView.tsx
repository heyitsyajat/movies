import { ArrowLeft, Play, Plus, Info, Check } from "lucide-react";
import tokens from "../../replica/design/tokens.json";
import { PosterCard } from "./PosterCard";
import { MediaItem } from "../mocks/catalog";

const SAMPLE_CARD: MediaItem = {
  id: "sample-design-card",
  title: "Sample Feature Film",
  year: 2026,
  rating: 8.4,
  kind: "movie",
  genre: "Sci-Fi",
  synopsis: "Sample design system card preview.",
  posterUrl: "",
  videoUrl: "https://media.w3.org/2010/05/sintel/trailer.mp4",
  videoLabel: "HD Stream",
  tintFrom: "#2c2233",
  tintTo: "#121018",
};

export function DesignSystemView({ onBack }: { onBack: () => void }) {
  const colorEntries = Object.entries(tokens.color);

  return (
    <main className="min-h-screen bg-[#050505] text-white px-4 sm:px-6 lg:px-16 pt-24 sm:pt-28 pb-36 lg:pb-24 max-w-6xl mx-auto space-y-12">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-6">
        <div>
          <span className="text-xs font-semibold uppercase tracking-[0.22em] text-[#8ed82c]">
            replica-design /design
          </span>
          <h1 className="text-3xl font-bold mt-1" style={{ fontFamily: "var(--font-display)" }}>
            Movies Design Tokens &amp; Primitives
          </h1>
          <p className="text-sm text-white/60 mt-1">
            Isolated component &amp; token verification view (17 WCAG AA/AAA checked color pairs).
          </p>
        </div>

        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 h-10 px-5 rounded-full bg-white text-black font-semibold text-sm hover:bg-white/90 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Home
        </button>
      </div>

      {/* Color Tokens */}
      <section className="space-y-4">
        <h2 className="text-xl font-semibold text-white/90">Color Roles</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
          {colorEntries.map(([name, hex]) => (
            <div
              key={name}
              className="rounded-2xl bg-white/5 border border-white/10 p-3 space-y-2"
            >
              <div
                className="w-full h-12 rounded-xl border border-white/15"
                style={{ backgroundColor: hex }}
              />
              <div className="text-xs font-semibold text-white truncate">{name}</div>
              <div className="text-[11px] font-mono text-white/55">{hex}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Button & Action Pill Primitives */}
      <section className="space-y-4">
        <h2 className="text-xl font-semibold text-white/90">Buttons &amp; Glass Controls</h2>
        <div className="flex flex-wrap items-center gap-4 p-6 rounded-3xl bg-white/5 border border-white/10">
          <button
            type="button"
            className="theme-btn-primary inline-flex items-center gap-2.5 h-[52px] px-7 rounded-full font-bold text-lg shadow-xl cursor-pointer"
          >
            <Play className="w-5 h-5 fill-black text-black" />
            <span>Play</span>
          </button>

          <div className="hero-action-pill inline-flex items-center h-[50px] rounded-full overflow-hidden">
            <span className="px-5 text-white">
              <Plus className="w-5 h-5" />
            </span>
            <span className="w-px h-6 bg-white/25" />
            <span className="px-5 text-white">
              <Info className="w-5 h-5" />
            </span>
          </div>

          <div className="menu-panel rounded-2xl p-1.5 w-48">
            <div className="menu-item flex items-center justify-between px-3 py-2 rounded-xl text-white">
              <span>Netflix</span>
              <Check className="w-4 h-4" />
            </div>
            <div className="menu-item flex items-center justify-between px-3 py-2 rounded-xl">
              <span>Hulu</span>
            </div>
          </div>
        </div>
      </section>

      {/* Card Primitive */}
      <section className="space-y-4">
        <h2 className="text-xl font-semibold text-white/90">Poster Card Primitive</h2>
        <div className="flex flex-wrap gap-6">
          <PosterCard item={SAMPLE_CARD} onSelect={() => {}} />
        </div>
      </section>
    </main>
  );
}
