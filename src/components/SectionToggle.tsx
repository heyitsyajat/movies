import { Film, Music } from "lucide-react";
import { navigate } from "../hooks/useHashRoute";

export type AppSection = "movies" | "music";

interface SectionToggleProps {
  section: AppSection;
  size?: "sm" | "md";
  className?: string;
}

/**
 * Segmented Movies | Music switch. Shown in the header on every page and in
 * the movie player top bar. Each side always leads to that section's home.
 */
export function SectionToggle({ section, size = "md", className = "" }: SectionToggleProps) {
  const itemSize = size === "sm" ? "h-8 px-3 text-xs gap-1" : "h-9 px-4 text-sm gap-1.5";
  const iconSize = size === "sm" ? "w-3.5 h-3.5" : "w-4 h-4";
  const padding = size === "sm" ? "p-0.5" : "p-1";

  const items: { id: AppSection; label: string; to: string; Icon: typeof Film }[] = [
    { id: "movies", label: "Movies", to: "/", Icon: Film },
    { id: "music", label: "Music", to: "/music", Icon: Music },
  ];

  return (
    <div
      role="group"
      aria-label="Switch between Movies and Music"
      className={`glass-header inline-flex items-center rounded-full ${padding} ${className}`}
    >
      {items.map((item) => {
        const active = section === item.id;
        const Icon = item.Icon;
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => navigate(item.to)}
            aria-pressed={active}
            aria-label={`${item.label} section`}
            className={`inline-flex items-center rounded-full font-semibold cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white ${itemSize} ${
              active
                ? "bg-white text-black pill-glow"
                : "text-white/65 transition-colors duration-150 hover:text-white hover:bg-white/10"
            }`}
          >
            <Icon className={iconSize} />
            <span>{item.label}</span>
          </button>
        );
      })}
    </div>
  );
}
