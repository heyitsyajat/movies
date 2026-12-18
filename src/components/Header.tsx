import React from "react";
import {
  Home,
  Film,
  Tv,
  Bookmark,
  Search,
  Settings,
  MessageSquare,
  Library,
  ListMusic,
} from "lucide-react";
import { navigate, type AppRoute } from "../hooks/useHashRoute";
import { MoviesLogo, HolidayStringLights, SnowCapOverlay } from "./SeasonalDecor";
import { SectionToggle, type AppSection } from "./SectionToggle";

interface HeaderProps {
  route: AppRoute;
  isScrolled: boolean;
  seasonalDecor: boolean;
  myListCount: number;
  onOpenSearch: () => void;
  onOpenSettings: () => void;
  onOpenChat: () => void;
}

interface NavItem {
  id: string;
  label: string;
  to: string;
  icon: React.ComponentType<{ className?: string }>;
}

const MOVIE_NAV: NavItem[] = [
  { id: "home", label: "Home", to: "/", icon: Home },
  { id: "movies", label: "Movies", to: "/movies", icon: Film },
  { id: "shows", label: "Shows", to: "/shows", icon: Tv },
  { id: "mylist", label: "My List", to: "/mylist", icon: Bookmark },
];

const MUSIC_NAV: NavItem[] = [
  { id: "music-home", label: "Home", to: "/music", icon: Home },
  { id: "music-search", label: "Search", to: "/music/search", icon: Search },
  { id: "music-library", label: "Library", to: "/music/library", icon: Library },
  { id: "music-queue", label: "Queue", to: "/music/queue", icon: ListMusic },
];

function getSection(route: AppRoute): AppSection {
  return route.path === "/music" || route.path.startsWith("/music/") ? "music" : "movies";
}

function getActiveId(section: AppSection, route: AppRoute): string | null {
  const path = route.path;
  if (section === "music") {
    if (path === "/music") return "music-home";
    if (path.startsWith("/music/search")) return "music-search";
    if (path.startsWith("/music/library")) return "music-library";
    if (path.startsWith("/music/queue")) return "music-queue";
    return null;
  }
  if (path === "/") return "home";
  if (path === "/movies") return "movies";
  if (path === "/shows") return "shows";
  if (path === "/mylist") return "mylist";
  return null;
}

export function Header({
  route,
  isScrolled,
  seasonalDecor,
  myListCount,
  onOpenSearch,
  onOpenSettings,
  onOpenChat,
}: HeaderProps) {
  const section = getSection(route);
  const activeId = getActiveId(section, route);
  const isSettingsActive = route.path === "/settings" || route.path.startsWith("/settings/");
  const items = section === "music" ? MUSIC_NAV : MOVIE_NAV;

  return (
    <>
      <header className="pointer-events-none fixed left-0 right-0 top-0 z-40 flex items-center justify-between px-4 py-3.5 sm:px-6 sm:py-4 lg:px-12 lg:py-6">
        {/* Top-left Logo */}
        <button
          type="button"
          onClick={() => navigate("/")}
          className="pointer-events-auto flex items-center gap-2 rounded-lg transition-transform hover:scale-105 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
          aria-label="Movies Home"
        >
          <MoviesLogo />
          <span
            className="hidden text-lg font-extrabold tracking-tight text-white sm:inline lg:text-xl"
            style={{ fontFamily: "var(--font-display)" }}
          >
            Movies
          </span>
        </button>

        {/* Top-right controls */}
        <div className="flex items-center gap-2 lg:gap-3">
          {/* Desktop floating nav pill */}
          <nav
            aria-label={section === "music" ? "Music navigation" : "Main navigation"}
            className={`pointer-events-auto relative hidden items-center rounded-full lg:flex ${
              isScrolled ? "glass-header is-scrolled px-1.5 py-1" : "glass-header px-1.5 py-1"
            }`}
          >
            {seasonalDecor && <SnowCapOverlay />}
            {seasonalDecor && <HolidayStringLights />}

            <div className="flex items-center gap-1">
              {items.map((item) => {
                const Icon = item.icon;
                const isActive = activeId === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => navigate(item.to)}
                    aria-current={isActive ? "page" : undefined}
                    className={`relative flex h-10 cursor-pointer items-center gap-2 rounded-full px-4 text-sm font-medium transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white ${
                      isActive
                        ? "pill-glow bg-white font-semibold text-black"
                        : "text-white/60 hover:text-white"
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    <span>{item.label}</span>
                    {item.id === "mylist" && myListCount > 0 && (
                      <span
                        className={`ml-0.5 rounded-full px-1.5 py-0.5 text-[11px] font-bold ${
                          isActive ? "bg-black/10 text-black" : "bg-white/15 text-white"
                        }`}
                      >
                        {myListCount}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            <span className="nav-divider mx-2" aria-hidden="true" />

            <div className="flex items-center gap-0.5 pr-1">
              {section === "movies" && (
                <button
                  type="button"
                  onClick={onOpenSearch}
                  aria-label="Search movies and TV shows"
                  className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-white/70 transition-colors hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                >
                  <Search className="h-[18px] w-[18px]" />
                </button>
              )}
              <button
                type="button"
                onClick={onOpenSettings}
                aria-label="Settings"
                aria-current={isSettingsActive ? "page" : undefined}
                className={`flex h-9 w-9 cursor-pointer items-center justify-center rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white ${
                  isSettingsActive
                    ? "bg-white text-black pill-glow"
                    : "text-white/70 hover:bg-white/10 hover:text-white"
                }`}
              >
                <Settings className="h-[18px] w-[18px]" />
              </button>
            </div>
          </nav>

          {/* Section toggle: desktop */}
          <div className="pointer-events-auto hidden lg:block">
            <SectionToggle section={section} size="md" />
          </div>

          {/* Section toggle: mobile and tablet */}
          <div className="pointer-events-auto lg:hidden">
            <SectionToggle section={section} size="sm" />
          </div>

          {/* Circular Chat Button (all viewports) */}
          <button
            type="button"
            onClick={onOpenChat}
            aria-label="Community chat and status"
            className="glass-header pointer-events-auto flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-white/75 transition-colors hover:bg-white/15 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white lg:h-10 lg:w-10"
          >
            <MessageSquare className="h-4 w-4 lg:h-[18px] lg:w-[18px]" />
          </button>
        </div>
      </header>

      {/* Mobile / tablet bottom frosted dock */}
      <nav
        aria-label={section === "music" ? "Mobile music navigation" : "Mobile navigation"}
        className="glass-header fixed bottom-3 left-1/2 z-40 flex max-w-[calc(100vw-24px)] -translate-x-1/2 items-center gap-0.5 rounded-full px-1.5 py-1.5 sm:bottom-4 sm:gap-1 sm:px-2 lg:hidden"
        style={{ background: "rgba(255, 255, 255, 0.06)", borderColor: "rgba(255, 255, 255, 0.09)" }}
      >
        {seasonalDecor && <SnowCapOverlay />}
        {seasonalDecor && (
          <span className="pointer-events-none absolute -bottom-[6px] left-4 right-4 z-10 h-[2px] rounded-full bg-gradient-to-r from-[#e8384f] via-[#facc15] to-[#38bdf8] opacity-70" aria-hidden="true" />
        )}
        {items.map((item) => {
          const Icon = item.icon;
          const isActive = activeId === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => navigate(item.to)}
              aria-label={item.label}
              aria-current={isActive ? "page" : undefined}
              className={`relative flex h-10 w-10 cursor-pointer items-center justify-center rounded-full transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white sm:w-11 ${
                isActive ? "bg-white/20 text-white" : "text-white/55 hover:text-white"
              }`}
            >
              <Icon className="h-5 w-5" />
            </button>
          );
        })}
        {section === "movies" && (
          <button
            type="button"
            onClick={onOpenSearch}
            aria-label="Search"
            className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full text-white/55 transition-colors hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white sm:w-11"
          >
            <Search className="h-5 w-5" />
          </button>
        )}
        <button
          type="button"
          onClick={onOpenSettings}
          aria-label="Settings"
          aria-current={isSettingsActive ? "page" : undefined}
          className={`flex h-10 w-10 cursor-pointer items-center justify-center rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white sm:w-11 ${
            isSettingsActive ? "bg-white/20 text-white" : "text-white/55 hover:text-white"
          }`}
        >
          <Settings className="h-5 w-5" />
        </button>
      </nav>
    </>
  );
}

