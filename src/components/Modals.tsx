import { useEffect, useState } from "react";
import {
  X,
  CheckCircle2,
  VolumeX,
  Search,
  Palette,
  Snowflake,
  MessageSquare,
} from "lucide-react";
import type { MediaItem } from "../mocks/catalog";
import { searchMovies } from "../services/movies";

function useEscapeClose(open: boolean, onClose: () => void) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);
}

function PixelCozyRoomHeader() {
  return (
    <svg
      viewBox="0 0 380 180"
      className="block h-44 w-full select-none object-cover"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="roomBg" x1="0" y1="0" x2="0" y2="180" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#26133a" />
          <stop offset="65%" stopColor="#1b0f29" />
          <stop offset="100%" stopColor="#110b19" />
        </linearGradient>
        <linearGradient id="roomFade" x1="0" y1="110" x2="0" y2="180" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="rgba(17,11,25,0)" />
          <stop offset="100%" stopColor="#120e1a" />
        </linearGradient>
      </defs>
      <rect width="380" height="180" fill="url(#roomBg)" />
      <rect x="136" y="16" width="108" height="78" fill="#1e226b" />
      <rect x="136" y="16" width="108" height="78" stroke="#45276b" strokeWidth="4" />
      <rect x="158" y="28" width="2" height="10" fill="#6366f1" opacity="0.6" />
      <rect x="184" y="42" width="2" height="12" fill="#818cf8" opacity="0.5" />
      <rect x="214" y="24" width="2" height="14" fill="#6366f1" opacity="0.6" />
      <rect x="128" y="14" width="16" height="86" fill="#be84a3" />
      <rect x="236" y="14" width="16" height="86" fill="#be84a3" />
      <rect x="96" y="114" width="188" height="10" fill="#4c2345" />
      <rect x="112" y="124" width="8" height="46" fill="#32162e" />
      <rect x="260" y="124" width="8" height="46" fill="#32162e" />
      <rect x="164" y="76" width="44" height="30" rx="2" fill="#2e1b4d" stroke="#7c3aed" strokeWidth="2" />
      <rect x="168" y="80" width="36" height="22" fill="#c084fc" opacity="0.85" />
      <rect x="182" y="106" width="8" height="8" fill="#4b3266" />
      <rect x="210" y="74" width="14" height="18" rx="3" fill="#090710" />
      <rect x="212" y="68" width="10" height="8" rx="2" fill="#090710" />
      <polygon points="212,68 214,62 217,68" fill="#090710" />
      <polygon points="219,68 222,62 224,68" fill="#090710" />
      <rect x="24" y="28" width="76" height="6" fill="#3d1e4f" />
      <rect x="34" y="14" width="14" height="14" fill="#38bdf8" opacity="0.7" />
      <rect x="76" y="16" width="8" height="12" fill="#fb923c" />
      <rect x="284" y="42" width="72" height="6" fill="#3d1e4f" />
      <rect x="296" y="28" width="10" height="14" fill="#4ade80" opacity="0.75" />
      <rect x="312" y="30" width="10" height="12" fill="#f472b6" opacity="0.75" />
      <rect x="0" y="110" width="380" height="70" fill="url(#roomFade)" />
    </svg>
  );
}

export function AnnouncementModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  useEscapeClose(open, onClose);
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-labelledby="announcement-title"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-[380px] overflow-hidden rounded-3xl border border-white/15 bg-[#120e1a] shadow-[0_24px_64px_rgba(0,0,0,0.75)]"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close announcement"
          className="absolute right-3.5 top-3.5 z-20 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-black/50 text-white transition-colors hover:bg-black/75"
        >
          <X className="h-4 w-4" />
        </button>

        <PixelCozyRoomHeader />

        <div className="relative z-10 -mt-5 px-6 pb-6">
          <h2 id="announcement-title" className="mb-5 text-2xl font-bold text-white">
            Good news!
          </h2>

          <ul className="mb-6 space-y-3.5 text-sm text-white/90">
            <li className="flex items-center gap-3.5">
              <CheckCircle2 className="h-5 w-5 shrink-0 text-white/75" />
              <span>All issues are fixed</span>
            </li>
            <li className="flex items-center gap-3.5">
              <span className="inline-flex shrink-0 items-center justify-center rounded bg-white/90 px-1.5 py-0.5 text-[10px] font-extrabold leading-none text-black">
                4K
              </span>
              <span>4K streaming is back, no buffering</span>
            </li>
            <li className="flex items-center gap-3.5">
              <VolumeX className="h-5 w-5 shrink-0 text-white/75" />
              <span>Ads are disabled for now</span>
            </li>
          </ul>

          <button
            type="button"
            onClick={onClose}
            className="h-11 w-full cursor-pointer rounded-full border border-white/10 bg-white/10 text-sm font-semibold text-white transition-colors hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            Got it!
          </button>
        </div>
      </div>
    </div>
  );
}

export function SearchModal({
  open,
  onClose,
  onSelectItem,
}: {
  open: boolean;
  onClose: () => void;
  onSelectItem: (item: MediaItem) => void;
}) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<MediaItem[]>([]);
  const [searching, setSearching] = useState(false);

  useEscapeClose(open, onClose);

  useEffect(() => {
    if (!open) return;
    const q = query.trim();
    if (!q) {
      setResults([]);
      setSearching(false);
      return;
    }
    let alive = true;
    setSearching(true);
    const timer = window.setTimeout(async () => {
      const hits = await searchMovies(q);
      if (!alive) return;
      setResults(hits);
      setSearching(false);
    }, 260);
    return () => {
      alive = false;
      window.clearTimeout(timer);
    };
  }, [query, open]);

  if (!open) return null;

  const q = query.trim();

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/75 p-4 pt-20 backdrop-blur-md sm:pt-28"
      role="dialog"
      aria-modal="true"
      aria-label="Search movies and TV shows"
      onClick={onClose}
    >
      <div
        className="menu-panel w-full max-w-2xl rounded-3xl p-5 sm:p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 border-b border-white/10 pb-4">
          <Search className="h-5 w-5 shrink-0 text-white/60" />
          <input
            type="text"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search movies, TV shows, genres, or years..."
            aria-label="Search movies and TV shows"
            className="w-full bg-transparent text-base text-white placeholder:text-white/40 focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close search"
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="scrollbar-hide mt-4 max-h-80 space-y-1.5 overflow-y-auto">
          {searching ? (
            <div className="space-y-2 py-2" aria-busy="true" aria-label="Searching">
              {Array.from({ length: 4 }, (_, index) => (
                <div key={index} className="flex animate-pulse items-center gap-3 px-3.5 py-2.5">
                  <div className="h-12 w-9 rounded-md bg-white/10" />
                  <div className="flex-1 space-y-2">
                    <div className="h-3.5 w-2/3 rounded bg-white/10" />
                    <div className="h-3 w-1/2 rounded bg-white/[0.07]" />
                  </div>
                </div>
              ))}
            </div>
          ) : !q ? (
            <p className="py-10 text-center text-sm text-white/50">
              Type a movie or show name to search.
            </p>
          ) : results.length === 0 ? (
            <p className="py-10 text-center text-sm text-white/50">
              No movies or shows match &quot;{query}&quot;.
            </p>
          ) : (
            results.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onSelectItem(item);
                  onClose();
                }}
                className="flex w-full cursor-pointer items-center justify-between rounded-xl px-3.5 py-2.5 text-left transition-colors hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <img
                    src={item.posterUrl}
                    alt=""
                    className="h-12 w-9 shrink-0 rounded-md border border-white/10 bg-white/5 object-cover"
                  />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-white">{item.title}</p>
                    <p className="truncate text-xs text-white/50">
                      {item.kind === "tv" ? "Series" : "Movie"} • {item.genre} • {item.year}
                    </p>
                  </div>
                </div>
                <span className="ml-2 shrink-0 text-xs font-medium text-yellow-400">
                  ★ {item.rating.toFixed(1)}
                </span>
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

export function SettingsModal({
  open,
  onClose,
  seasonalDecor,
  onToggleSeasonal,
  flatUi,
  onToggleFlatUi,
  onOpenDesignSystem,
}: {
  open: boolean;
  onClose: () => void;
  seasonalDecor: boolean;
  onToggleSeasonal: () => void;
  flatUi: boolean;
  onToggleFlatUi: () => void;
  onOpenDesignSystem: () => void;
}) {
  useEscapeClose(open, onClose);
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-labelledby="settings-title"
      onClick={onClose}
    >
      <div
        className="menu-panel w-full max-w-md space-y-5 rounded-3xl p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <h2 id="settings-title" className="text-lg font-bold text-white">
            Settings
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close settings"
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-3">
          <label className="flex cursor-pointer items-center justify-between rounded-2xl border border-white/10 bg-white/5 p-3.5">
            <span className="flex items-center gap-3 text-sm text-white">
              <Snowflake className="h-4 w-4 text-sky-300" />
              <span>Holiday Snow &amp; Lights</span>
            </span>
            <input
              type="checkbox"
              checked={seasonalDecor}
              onChange={onToggleSeasonal}
              className="h-4 w-4 cursor-pointer accent-white"
            />
          </label>

          <label className="flex cursor-pointer items-center justify-between rounded-2xl border border-white/10 bg-white/5 p-3.5">
            <span className="flex items-center gap-3 text-sm text-white">
              <Palette className="h-4 w-4 text-white/75" />
              <span>Flat UI (Disable Glass Blur)</span>
            </span>
            <input
              type="checkbox"
              checked={flatUi}
              onChange={onToggleFlatUi}
              className="h-4 w-4 cursor-pointer accent-white"
            />
          </label>
        </div>

        <button
          type="button"
          onClick={() => {
            onClose();
            onOpenDesignSystem();
          }}
          className="h-11 w-full cursor-pointer rounded-full bg-white text-sm font-semibold text-black transition-colors hover:bg-white/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
        >
          Open Design System (/design)
        </button>
      </div>
    </div>
  );
}

export function ChatPopover({ open, onClose }: { open: boolean; onClose: () => void }) {
  useEscapeClose(open, onClose);
  if (!open) return null;

  return (
    <div
      className="menu-panel fixed left-4 right-4 top-16 z-50 space-y-3 rounded-2xl p-4 sm:left-auto sm:right-6 sm:top-20 sm:w-80 lg:right-12"
      role="dialog"
      aria-label="Movies Chat"
    >
      <div className="flex items-center justify-between">
        <span className="inline-flex items-center gap-2 text-sm font-semibold text-white">
          <MessageSquare className="h-4 w-4 text-[#8ed82c]" />
          Movies Live Feed
        </span>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close chat"
          className="flex h-6 w-6 cursor-pointer items-center justify-center rounded-full text-white/70 hover:bg-white/15"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>
      <p className="text-xs leading-relaxed text-white/70">
        Live movie &amp; series metadata loaded with working HTML5 video playback on every title.
      </p>
    </div>
  );
}
