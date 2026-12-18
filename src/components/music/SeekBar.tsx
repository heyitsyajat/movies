import { useRef } from "react";
import { clamp, formatTime } from "../../lib/format";

interface SeekBarProps {
  currentTime: number;
  duration: number;
  onSeek: (seconds: number) => void;
  size?: "sm" | "lg";
  label?: string;
}

/** Clickable progress bar used by the mini player and the Now Playing page. */
export function SeekBar({ currentTime, duration, onSeek, size = "sm", label = "Seek" }: SeekBarProps) {
  const barRef = useRef<HTMLDivElement>(null);
  const percent = duration > 0 ? clamp((currentTime / duration) * 100, 0, 100) : 0;

  const seekFromPointer = (clientX: number) => {
    const rect = barRef.current?.getBoundingClientRect();
    if (!rect || rect.width <= 0 || duration <= 0) return;
    const ratio = clamp((clientX - rect.left) / rect.width, 0, 1);
    onSeek(ratio * duration);
  };

  return (
    <div
      ref={barRef}
      role="slider"
      tabIndex={0}
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={Math.round(duration)}
      aria-valuenow={Math.round(currentTime)}
      aria-valuetext={`${formatTime(currentTime)} of ${formatTime(duration)}`}
      onClick={(e) => seekFromPointer(e.clientX)}
      onKeyDown={(e) => {
        if (duration <= 0) return;
        if (e.key === "ArrowLeft") {
          e.preventDefault();
          onSeek(clamp(currentTime - 5, 0, duration));
        } else if (e.key === "ArrowRight") {
          e.preventDefault();
          onSeek(clamp(currentTime + 5, 0, duration));
        } else if (e.key === "Home") {
          e.preventDefault();
          onSeek(0);
        } else if (e.key === "End") {
          e.preventDefault();
          onSeek(duration);
        }
      }}
      className={`group/seek relative flex w-full cursor-pointer items-center rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white ${
        size === "lg" ? "h-5" : "h-3"
      }`}
    >
      <div
        className={`relative w-full overflow-hidden rounded-full bg-white/20 transition-all ${
          size === "lg" ? "h-1.5 group-hover/seek:h-2" : "h-1 group-hover/seek:h-1.5"
        }`}
      >
        <div className="absolute inset-y-0 left-0 rounded-full bg-white" style={{ width: `${percent}%` }} />
      </div>
      <span
        className={`pointer-events-none absolute top-1/2 -translate-y-1/2 rounded-full bg-white opacity-0 shadow transition-opacity group-hover/seek:opacity-100 group-focus-visible/seek:opacity-100 ${
          size === "lg" ? "h-4 w-4" : "h-3 w-3"
        }`}
        style={{ left: `calc(${percent}% - ${size === "lg" ? 8 : 6}px)` }}
        aria-hidden="true"
      />
    </div>
  );
}
