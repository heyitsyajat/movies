import { useEffect, useRef, useState } from "react";
import {
  Check,
  Disc3,
  Heart,
  ListMusic,
  ListPlus,
  Mic2,
  MoreHorizontal,
  Play,
  Plus,
  Trash2,
} from "lucide-react";
import type { Track } from "../../mocks/music";
import { useMusic } from "../../context/MusicContext";
import { navigate } from "../../hooks/useHashRoute";
import { formatTime, initials } from "../../lib/format";
import { GradientArt } from "../GradientArt";

/** Shared column template for the track list header and rows. */
export const TRACK_ROW_GRID =
  "grid grid-cols-[24px_minmax(0,1fr)_auto] items-center gap-2 sm:gap-3 sm:grid-cols-[28px_minmax(0,1fr)_auto] md:grid-cols-[32px_minmax(0,1fr)_56px_auto] lg:grid-cols-[32px_minmax(0,1.4fr)_minmax(0,1fr)_minmax(0,1fr)_56px_auto]";

interface TrackRowProps {
  track: Track;
  /** Position in the list. Also used as the queue start position. */
  index: number;
  /** The ordered list of track ids that should become the queue when this row is played. */
  queueIds?: string[];
  onRemove?: () => void;
  removeLabel?: string;
}

export function TrackListHeader() {
  return (
    <div
      className={`${TRACK_ROW_GRID} hidden border-b border-white/10 px-3 pb-2 text-[11px] font-semibold uppercase tracking-wider text-white/45 lg:grid`}
      aria-hidden="true"
    >
      <span>#</span>
      <span>Title</span>
      <span>Artist</span>
      <span>Album</span>
      <span className="text-right">Time</span>
      <span />
    </div>
  );
}

export function TrackRow({ track, index, queueIds, onRemove, removeLabel = "Remove" }: TrackRowProps) {
  const {
    currentTrackId,
    isPlaying,
    playQueue,
    isTrackLiked,
    toggleLikeTrack,
    playNext,
    addToQueue,
    playlists,
    addTrackToPlaylist,
    artists,
    albums,
  } = useMusic();

  const [menuOpen, setMenuOpen] = useState(false);
  const [menuPos, setMenuPos] = useState<{ top: number; right: number } | null>(null);
  const moreButtonRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  const liked = isTrackLiked(track.id);
  const current = currentTrackId === track.id;
  const artist = artists.find((a) => a.id === track.artistId);
  const album = albums.find((a) => a.id === track.albumId);

  useEffect(() => {
    if (!menuOpen) return;
    const onPointerDown = (e: MouseEvent) => {
      const target = e.target as Node;
      if (menuRef.current?.contains(target) || moreButtonRef.current?.contains(target)) return;
      setMenuOpen(false);
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    const onViewportChange = () => setMenuOpen(false);
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    window.addEventListener("scroll", onViewportChange, true);
    window.addEventListener("resize", onViewportChange);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("scroll", onViewportChange, true);
      window.removeEventListener("resize", onViewportChange);
    };
  }, [menuOpen]);

  const toggleMenu = () => {
    if (menuOpen) {
      setMenuOpen(false);
      return;
    }
    const rect = moreButtonRef.current?.getBoundingClientRect();
    if (!rect) return;
    const estimatedHeight = 320;
    setMenuPos({
      top: Math.max(8, Math.min(rect.bottom + 6, window.innerHeight - estimatedHeight)),
      right: Math.max(8, window.innerWidth - rect.right),
    });
    setMenuOpen(true);
  };

  const closeMenu = () => setMenuOpen(false);

  const handlePlay = () => {
    const ids = queueIds && queueIds.length > 0 ? queueIds : [track.id];
    const startIndex = queueIds && queueIds.length > 0 ? Math.min(index, ids.length - 1) : 0;
    playQueue(ids, startIndex);
  };

  const menuItemClass =
    "menu-item flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white";

  return (
    <div
      className={`group ${TRACK_ROW_GRID} rounded-xl px-2 py-2 transition-colors hover:bg-white/[0.06] sm:px-3 ${
        current ? "bg-white/[0.05]" : ""
      }`}
    >
      {/* Index / play button */}
      <button
        type="button"
        onClick={handlePlay}
        aria-label={`${current && isPlaying ? "Pause" : "Play"} ${track.title}`}
        className="group/play relative flex h-7 w-7 items-center justify-center rounded-full text-sm tabular-nums text-white/60 hover:text-white cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
      >
        <span
          className={`transition-opacity group-hover/play:opacity-0 ${
            current ? "font-semibold text-[#8ed82c]" : ""
          }`}
        >
          {index + 1}
        </span>
        <Play
          className={`absolute h-4 w-4 fill-current opacity-0 transition-opacity group-hover/play:opacity-100 ${
            current ? "text-[#8ed82c]" : "text-white"
          }`}
        />
      </button>

      {/* Title + artist (artist hidden below lg, shown inline under the title) */}
      <div className="flex min-w-0 items-center gap-3">
        <GradientArt
          from={track.tintFrom}
          to={track.tintTo}
          label={initials(track.title)}
          className="h-10 w-10 shrink-0 rounded-lg"
          labelClassName="text-[10px]"
        />
        <div className="min-w-0">
          <button
            type="button"
            onClick={handlePlay}
            className={`block max-w-full truncate rounded text-left text-sm font-medium hover:underline cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white ${
              current ? "text-[#8ed82c]" : "text-white"
            }`}
          >
            {track.title}
          </button>
          <button
            type="button"
            onClick={() => navigate(`/music/artist/${track.artistId}`)}
            className="block max-w-full truncate rounded text-left text-xs text-white/55 hover:text-white hover:underline cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white lg:hidden"
          >
            {artist?.name ?? "Unknown artist"}
          </button>
        </div>
      </div>

      {/* Artist column (desktop) */}
      <div className="hidden min-w-0 lg:block">
        <button
          type="button"
          onClick={() => navigate(`/music/artist/${track.artistId}`)}
          className="block max-w-full truncate rounded text-left text-sm text-white/65 hover:text-white hover:underline cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
        >
          {artist?.name ?? "Unknown artist"}
        </button>
      </div>

      {/* Album column (desktop) */}
      <div className="hidden min-w-0 lg:block">
        <button
          type="button"
          onClick={() => navigate(`/music/album/${track.albumId}`)}
          className="block max-w-full truncate rounded text-left text-sm text-white/65 hover:text-white hover:underline cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
        >
          {album?.title ?? "Unknown album"}
        </button>
      </div>

      {/* Duration */}
      <span className="hidden text-right text-xs tabular-nums text-white/55 md:block">
        {formatTime(track.duration)}
      </span>

      {/* Like + More */}
      <div className="flex items-center justify-end gap-0.5">
        <button
          type="button"
          onClick={() => toggleLikeTrack(track.id)}
          aria-label={liked ? `Unlike ${track.title}` : `Like ${track.title}`}
          aria-pressed={liked}
          className={`flex h-8 w-8 items-center justify-center rounded-full transition-all hover:bg-white/10 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white ${
            liked
              ? "text-[#e8384f] opacity-100"
              : "text-white/60 opacity-70 hover:text-white lg:opacity-0 lg:group-hover:opacity-100 lg:focus-visible:opacity-100"
          }`}
        >
          <Heart className={`h-4 w-4 ${liked ? "fill-current" : ""}`} />
        </button>

        {onRemove && (
          <button
            type="button"
            onClick={onRemove}
            aria-label={`${removeLabel} ${track.title}`}
            title={removeLabel}
            className="flex h-8 w-8 items-center justify-center rounded-full text-white/60 transition-all hover:bg-white/10 hover:text-white cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white lg:opacity-0 lg:group-hover:opacity-100 lg:focus-visible:opacity-100"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        )}

        <button
          ref={moreButtonRef}
          type="button"
          onClick={toggleMenu}
          aria-label={`More options for ${track.title}`}
          aria-haspopup="menu"
          aria-expanded={menuOpen}
          className="flex h-8 w-8 items-center justify-center rounded-full text-white/60 transition-all hover:bg-white/10 hover:text-white cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white lg:opacity-0 lg:group-hover:opacity-100 lg:focus-visible:opacity-100"
        >
          <MoreHorizontal className="h-4 w-4" />
        </button>
      </div>

      {/* "More" menu (fixed position so it is never clipped by scroll lists) */}
      {menuOpen && menuPos && (
        <div
          ref={menuRef}
          role="menu"
          aria-label={`Options for ${track.title}`}
          style={{ position: "fixed", top: menuPos.top, right: menuPos.right }}
          className="menu-panel z-[90] max-h-[70vh] w-60 overflow-y-auto rounded-2xl p-1.5 text-white"
        >
          <button
            type="button"
            role="menuitem"
            className={menuItemClass}
            onClick={() => {
              playNext(track.id);
              closeMenu();
            }}
          >
            <ListPlus className="h-4 w-4 shrink-0 text-white/70" />
            <span>Play Next</span>
          </button>
          <button
            type="button"
            role="menuitem"
            className={menuItemClass}
            onClick={() => {
              addToQueue(track.id);
              closeMenu();
            }}
          >
            <ListMusic className="h-4 w-4 shrink-0 text-white/70" />
            <span>Add to Queue</span>
          </button>
          <button
            type="button"
            role="menuitem"
            className={menuItemClass}
            onClick={() => {
              closeMenu();
              navigate(`/music/artist/${track.artistId}`);
            }}
          >
            <Mic2 className="h-4 w-4 shrink-0 text-white/70" />
            <span>Go to Artist</span>
          </button>
          <button
            type="button"
            role="menuitem"
            className={menuItemClass}
            onClick={() => {
              closeMenu();
              navigate(`/music/album/${track.albumId}`);
            }}
          >
            <Disc3 className="h-4 w-4 shrink-0 text-white/70" />
            <span>Go to Album</span>
          </button>

          <div className="my-1.5 border-t border-white/10" />
          <p className="px-3 pb-1 pt-0.5 text-[11px] font-semibold uppercase tracking-wider text-white/45">
            Add to playlist
          </p>
          {playlists.map((playlist) => {
            const added = playlist.trackIds.includes(track.id);
            return (
              <button
                key={playlist.id}
                type="button"
                role="menuitem"
                className={menuItemClass}
                disabled={added}
                onClick={() => {
                  addTrackToPlaylist(playlist.id, track.id);
                  closeMenu();
                }}
              >
                {added ? (
                  <Check className="h-4 w-4 shrink-0 text-[#8ed82c]" />
                ) : (
                  <Plus className="h-4 w-4 shrink-0 text-white/70" />
                )}
                <span className="flex-1 truncate">{playlist.title}</span>
                {added && <span className="text-[10px] text-white/45">Added</span>}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
