import type { ReactNode } from "react";

interface GradientArtProps {
  from: string;
  to: string;
  label?: string;
  icon?: ReactNode;
  /** Extra classes for the outer element (size, rounding) */
  className?: string;
  /** Extra classes for the centered label (font size) */
  labelClassName?: string;
}

/**
 * Placeholder cover art: a gradient color block with soft light shapes.
 * Used for albums, playlists, tracks, episodes and cast avatars.
 */
export function GradientArt({
  from,
  to,
  label,
  icon,
  className = "",
  labelClassName = "",
}: GradientArtProps) {
  return (
    <div
      className={`relative overflow-hidden ${className}`}
      style={{ background: `linear-gradient(145deg, ${from} 0%, ${to} 100%)` }}
      aria-hidden="true"
    >
      <div className="pointer-events-none absolute -top-1/3 -right-1/4 w-2/3 aspect-square rounded-full bg-white/15 blur-2xl" />
      <div className="pointer-events-none absolute -bottom-1/4 -left-1/4 w-1/2 aspect-square rounded-full bg-black/30 blur-2xl" />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-white/10" />
      {icon ? (
        <div className="absolute inset-0 flex items-center justify-center text-white/85">{icon}</div>
      ) : null}
      {label ? (
        <span
          className={`absolute inset-0 flex items-center justify-center px-1 text-center font-extrabold uppercase leading-none tracking-tight text-white/80 ${labelClassName}`}
          style={{ fontFamily: "var(--font-display)" }}
        >
          {label}
        </span>
      ) : null}
    </div>
  );
}
