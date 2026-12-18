import { useEffect, useRef, useState, type ChangeEvent, type ReactNode } from "react";
import {
  ArrowLeft,
  Check,
  Database,
  Download,
  ExternalLink,
  Film,
  Info,
  Keyboard,
  MonitorPlay,
  Music,
  Palette,
  RotateCcw,
  SlidersHorizontal,
  Snowflake,
  Sparkles,
  Trash2,
  Upload,
  Volume2,
  VolumeX,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { API_CONFIG } from "../config/api";
import { useMusic } from "../context/MusicContext";
import { useSettings } from "../context/SettingsContext";
import { navigate } from "../hooks/useHashRoute";
import {
  DEFAULT_SETTINGS,
  getSettingsStorageBytes,
  type AppSettings,
  type AudioQuality,
  type RepeatPreference,
  type SubtitlePreference,
  type VideoQuality,
} from "../services/settings";
import {
  clearUserStateFields,
  getUserStateStorageBytes,
  readUserState,
  replaceUserState,
  type UserState,
} from "../services/user";

export type SettingsTabId = "appearance" | "playback" | "audio" | "data" | "about";

interface SettingsTabConfig {
  id: SettingsTabId;
  label: string;
  description: string;
  icon: LucideIcon;
}

export const SETTINGS_TABS: SettingsTabConfig[] = [
  {
    id: "appearance",
    label: "Appearance",
    description: "Theme, seasonal effects, motion and startup overlay",
    icon: Palette,
  },
  {
    id: "playback",
    label: "Playback",
    description: "Video quality, autoplay, subtitles and player defaults",
    icon: MonitorPlay,
  },
  {
    id: "audio",
    label: "Audio & Music",
    description: "Audio quality, volume, repeat and keyboard shortcuts",
    icon: Music,
  },
  {
    id: "data",
    label: "Data & Storage",
    description: "Manage saved lists, backups and local browser data",
    icon: Database,
  },
  {
    id: "about",
    label: "About & Design",
    description: "Shortcuts guide, system tokens and app information",
    icon: Info,
  },
];

export function resolveSettingsTab(segment?: string | null): SettingsTabId {
  if (segment && SETTINGS_TABS.some((tab) => tab.id === segment)) {
    return segment as SettingsTabId;
  }
  return "appearance";
}

function SettingCard({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle?: string;
  children: ReactNode;
}) {
  return (
    <section className="rounded-3xl border border-white/10 bg-white/[0.03] p-5 sm:p-6">
      <div className="mb-4 border-b border-white/[0.07] pb-3.5">
        <h2 className="text-base font-semibold text-white sm:text-lg">{title}</h2>
        {subtitle && <p className="mt-1 text-xs leading-relaxed text-white/55 sm:text-sm">{subtitle}</p>}
      </div>
      <div className="space-y-3">{children}</div>
    </section>
  );
}

function ToggleRow({
  id,
  label,
  description,
  icon: Icon,
  iconClassName = "text-white/75",
  checked,
  onChange,
}: {
  id: string;
  label: string;
  description: string;
  icon?: LucideIcon;
  iconClassName?: string;
  checked: boolean;
  onChange: (next: boolean) => void;
}) {
  return (
    <div className="flex items-center justify-between gap-4 rounded-2xl border border-white/[0.08] bg-white/[0.025] px-4 py-3.5 transition-colors hover:border-white/15">
      <div className="flex min-w-0 items-start gap-3">
        {Icon && (
          <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-white/[0.06]">
            <Icon className={`h-4 w-4 ${iconClassName}`} />
          </span>
        )}
        <div className="min-w-0">
          <label htmlFor={id} className="block cursor-pointer text-sm font-medium text-white">
            {label}
          </label>
          <p className="mt-0.5 text-xs leading-relaxed text-white/55">{description}</p>
        </div>
      </div>

      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer items-center rounded-full border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#050505] ${
          checked ? "border-[#8ed82c] bg-[#8ed82c]" : "border-white/20 bg-white/10"
        }`}
      >
        <span
          className={`inline-block h-5 w-5 rounded-full bg-black shadow transition-transform ${
            checked ? "translate-x-6" : "translate-x-1 bg-white"
          }`}
        />
      </button>
    </div>
  );
}

function ChoicePills<T extends string | number>({
  label,
  description,
  options,
  value,
  onChange,
}: {
  label: string;
  description?: string;
  options: { value: T; label: string }[];
  value: T;
  onChange: (next: T) => void;
}) {
  return (
    <div className="rounded-2xl border border-white/[0.08] bg-white/[0.025] p-4">
      <div className="mb-3">
        <p className="text-sm font-medium text-white">{label}</p>
        {description && <p className="mt-0.5 text-xs text-white/55">{description}</p>}
      </div>
      <div className="flex flex-wrap gap-2" role="radiogroup" aria-label={label}>
        {options.map((opt) => {
          const active = opt.value === value;
          return (
            <button
              key={String(opt.value)}
              type="button"
              role="radio"
              aria-checked={active}
              onClick={() => onChange(opt.value)}
              className={`inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full px-3.5 text-xs font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white sm:text-sm ${
                active
                  ? "bg-white text-black pill-glow"
                  : "border border-white/10 bg-white/[0.05] text-white/70 transition-colors duration-150 hover:bg-white/15 hover:text-white"
              }`}
            >
              {active && <Check className="h-3.5 w-3.5" />}
              <span>{opt.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  return `${(bytes / 1024).toFixed(1)} KB`;
}

interface SettingsPageProps {
  activeTab: SettingsTabId;
  myListCount: number;
  likedMediaCount: number;
  onSyncUserMediaState: () => void;
  onOpenAnnouncement: () => void;
}

export function SettingsPage({
  activeTab,
  myListCount,
  likedMediaCount,
  onSyncUserMediaState,
  onOpenAnnouncement,
}: SettingsPageProps) {
  const { settings, updateSetting, resetSettings, replaceSettings } = useSettings();
  const {
    likedTrackIds,
    recentTrackIds,
    playlists,
    syncFromStorage: syncMusicStorage,
  } = useMusic();

  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [confirmAction, setConfirmAction] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const notify = (msg: string) => {
    setStatusMessage(msg);
  };

  useEffect(() => {
    if (!statusMessage) return;
    const timer = window.setTimeout(() => setStatusMessage(null), 3500);
    return () => window.clearTimeout(timer);
  }, [statusMessage]);

  useEffect(() => {
    setConfirmAction(null);
  }, [activeTab]);

  const handleSelectTab = (tabId: SettingsTabId) => {
    navigate(tabId === "appearance" ? "/settings" : `/settings/${tabId}`);
  };

  const handleExportBackup = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      app: "Movies",
      version: 1,
      settings,
      userState: readUserState(),
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `movies-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    notify("Backup exported as JSON.");
  };

  const handleImportBackup = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as {
        settings?: Partial<AppSettings>;
        userState?: Partial<UserState>;
      };
      if (!parsed || typeof parsed !== "object" || (!parsed.settings && !parsed.userState)) {
        notify("Invalid backup file format.");
        return;
      }
      if (parsed.settings) {
        replaceSettings(parsed.settings);
      }
      if (parsed.userState) {
        replaceUserState(parsed.userState);
        onSyncUserMediaState();
        syncMusicStorage();
      }
      notify("Backup imported and applied.");
    } catch {
      notify("Could not read backup file. Make sure it is valid JSON.");
    }
  };

  const runConfirmedClear = (actionKey: string, fn: () => void, message: string) => {
    if (confirmAction !== actionKey) {
      setConfirmAction(actionKey);
      return;
    }
    fn();
    setConfirmAction(null);
    notify(message);
  };

  const totalStorageBytes = getSettingsStorageBytes() + getUserStateStorageBytes();
  const activeTabMeta = SETTINGS_TABS.find((t) => t.id === activeTab) ?? SETTINGS_TABS[0];

  return (
    <main className="relative z-10 mx-auto min-h-screen max-w-6xl animate-page-enter px-4 pb-44 pt-24 sm:px-6 lg:px-12 lg:pt-28">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-6">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => navigate("/")}
            aria-label="Back to home"
            className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
          <div>
            <span className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#8ed82c]">
              Preferences
            </span>
            <h1
              className="text-2xl font-extrabold tracking-tight text-white sm:text-3xl"
              style={{ fontFamily: "var(--font-display)" }}
            >
              Settings
            </h1>
          </div>
        </div>

        <button
          type="button"
          onClick={() => runConfirmedClear("reset-settings-header", resetSettings, "All settings reset to defaults.")}
          className={`inline-flex h-10 cursor-pointer items-center gap-2 rounded-full border px-4 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white sm:text-sm ${
            confirmAction === "reset-settings-header"
              ? "border-[#e8384f]/60 bg-[#e8384f]/20 text-[#ff9aa6]"
              : "border-white/15 bg-white/[0.06] text-white/80 hover:bg-white/15 hover:text-white"
          }`}
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span>{confirmAction === "reset-settings-header" ? "Click again to confirm reset" : "Reset defaults"}</span>
        </button>
      </div>

      {/* Status banner */}
      {statusMessage && (
        <div
          role="status"
          aria-live="polite"
          className="animate-fade-in mt-5 flex items-center justify-between gap-3 rounded-2xl border border-[#8ed82c]/40 bg-[#8ed82c]/10 px-4 py-3 text-sm text-white"
        >
          <span className="flex items-center gap-2">
            <Check className="h-4 w-4 shrink-0 text-[#8ed82c]" />
            <span>{statusMessage}</span>
          </span>
          <button
            type="button"
            onClick={() => setStatusMessage(null)}
            className="text-xs font-medium text-white/70 hover:text-white cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Mobile / Tablet horizontal tabs */}
      <div
        role="tablist"
        aria-label="Settings sections"
        className="scrollbar-hide mt-6 flex gap-2 overflow-x-auto pb-2 sm:flex-wrap sm:overflow-visible lg:hidden"
      >
        {SETTINGS_TABS.map((tab) => {
          const Icon = tab.icon;
          const active = tab.id === activeTab;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              id={`settings-tab-mobile-${tab.id}`}
              aria-selected={active}
              aria-controls={`settings-panel-${tab.id}`}
              onClick={() => handleSelectTab(tab.id)}
              className={`inline-flex h-10 shrink-0 cursor-pointer items-center gap-2 rounded-full px-4 text-sm font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white ${
                active
                  ? "bg-white font-semibold text-black pill-glow"
                  : "bg-white/[0.06] text-white/70 transition-colors duration-150 hover:bg-white/15 hover:text-white"
              }`}
            >
              <Icon className="h-4 w-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Main Layout: Sidebar (lg+) + Tab Panel */}
      <div className="mt-6 grid grid-cols-1 gap-8 lg:mt-8 lg:grid-cols-[260px_minmax(0,1fr)]">
        {/* Desktop sidebar tabs */}
        <aside className="hidden lg:block">
          <nav
            role="tablist"
            aria-label="Settings sections"
            aria-orientation="vertical"
            className="sticky top-28 space-y-1.5 rounded-3xl border border-white/10 bg-white/[0.03] p-2.5"
          >
            {SETTINGS_TABS.map((tab) => {
              const Icon = tab.icon;
              const active = tab.id === activeTab;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  id={`settings-tab-desktop-${tab.id}`}
                  aria-selected={active}
                  aria-controls={`settings-panel-${tab.id}`}
                  onClick={() => handleSelectTab(tab.id)}
                  className={`flex w-full cursor-pointer items-start gap-3 rounded-2xl px-3.5 py-3 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white ${
                    active
                      ? "bg-white text-black shadow-lg"
                      : "text-white/75 transition-colors duration-150 hover:bg-white/[0.07] hover:text-white"
                  }`}
                >
                  <Icon className={`mt-0.5 h-4 w-4 shrink-0 ${active ? "text-black" : "text-white/60"}`} />
                  <span className="min-w-0">
                    <span className="block text-sm font-semibold">{tab.label}</span>
                    <span
                      className={`mt-0.5 block text-[11px] leading-snug ${
                        active ? "text-black/70" : "text-white/45"
                      }`}
                    >
                      {tab.description}
                    </span>
                  </span>
                </button>
              );
            })}
          </nav>
        </aside>

        {/* Active Panel */}
        <div
          id={`settings-panel-${activeTab}`}
          role="tabpanel"
          aria-label={activeTabMeta.label}
          className="space-y-6"
        >
          {activeTab === "appearance" && (
            <>
              <SettingCard
                title="Visual Theme & Atmosphere"
                subtitle="Customize winter accents, glass surfaces, and ambient page lighting. Saved automatically in this browser."
              >
                <ToggleRow
                  id="setting-seasonal"
                  label="Holiday Snow & Lights"
                  description="Show falling snow particles and festive string lights on navigation bars."
                  icon={Snowflake}
                  iconClassName="text-sky-300"
                  checked={settings.seasonalDecor}
                  onChange={(v) => updateSetting("seasonalDecor", v)}
                />
                <ToggleRow
                  id="setting-flat-ui"
                  label="Flat UI (Disable Glass Blur)"
                  description="Replace translucent backdrop blur panels with solid high-contrast surfaces for performance."
                  icon={Palette}
                  checked={settings.flatUi}
                  onChange={(v) => updateSetting("flatUi", v)}
                />
                <ToggleRow
                  id="setting-ambient-glow"
                  label="Ambient Hero Color Glow"
                  description="Tint the Movies home backdrop dynamically to match the featured title."
                  icon={Sparkles}
                  iconClassName="text-amber-300"
                  checked={settings.ambientGlow}
                  onChange={(v) => updateSetting("ambientGlow", v)}
                />
                <ToggleRow
                  id="setting-reduced-motion"
                  label="Reduce Motion"
                  description="Disable page entrance slides, snowfall, and indicator animations across the app."
                  icon={SlidersHorizontal}
                  checked={settings.reducedMotion}
                  onChange={(v) => updateSetting("reducedMotion", v)}
                />
              </SettingCard>

              <SettingCard
                title="Startup & Announcements"
                subtitle="Control what appears when you open Movies."
              >
                <ToggleRow
                  id="setting-announcement"
                  label="Show Startup Announcement"
                  description="Display the release status card when loading the home screen."
                  icon={Info}
                  checked={settings.showAnnouncementOnStart}
                  onChange={(v) => updateSetting("showAnnouncementOnStart", v)}
                />
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/[0.08] bg-white/[0.025] px-4 py-3.5">
                  <div>
                    <p className="text-sm font-medium text-white">Release Announcement</p>
                    <p className="text-xs text-white/55">Re-open the latest status card right now.</p>
                  </div>
                  <button
                    type="button"
                    onClick={onOpenAnnouncement}
                    className="h-9 cursor-pointer rounded-full bg-white/10 px-4 text-xs font-semibold text-white transition-colors hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                  >
                    Preview card
                  </button>
                </div>
              </SettingCard>
            </>
          )}

          {activeTab === "playback" && (
            <>
              <SettingCard
                title="Video Streaming"
                subtitle="These defaults are applied whenever you open the movie or series player."
              >
                <ChoicePills<VideoQuality>
                  label="Preferred Stream Quality"
                  description="Select target quality when streams support adaptive bitrate."
                  value={settings.videoQuality}
                  onChange={(v) => updateSetting("videoQuality", v)}
                  options={[
                    { value: "auto", label: "Auto" },
                    { value: "4k", label: "4K UHD" },
                    { value: "1080p", label: "1080p HD" },
                    { value: "720p", label: "720p" },
                  ]}
                />

                <ChoicePills<number>
                  label="Default Playback Speed"
                  value={settings.defaultPlaybackSpeed}
                  onChange={(v) => updateSetting("defaultPlaybackSpeed", v)}
                  options={[
                    { value: 0.5, label: "0.5x" },
                    { value: 0.75, label: "0.75x" },
                    { value: 1, label: "1x (Normal)" },
                    { value: 1.25, label: "1.25x" },
                    { value: 1.5, label: "1.5x" },
                    { value: 2, label: "2x" },
                  ]}
                />

                <ChoicePills<SubtitlePreference>
                  label="Default Subtitles"
                  value={settings.defaultSubtitles}
                  onChange={(v) => updateSetting("defaultSubtitles", v)}
                  options={[
                    { value: "Off", label: "Off" },
                    { value: "English", label: "English" },
                  ]}
                />
              </SettingCard>

              <SettingCard
                title="Autoplay & Volume"
                subtitle="Control how videos start and transition between episodes."
              >
                <ToggleRow
                  id="setting-autoplay-video"
                  label="Autoplay Video on Open"
                  description="Automatically begin playback when entering the player (subject to browser permissions)."
                  icon={Film}
                  checked={settings.autoplayVideo}
                  onChange={(v) => updateSetting("autoplayVideo", v)}
                />
                <ToggleRow
                  id="setting-autoplay-next"
                  label="Auto-play Next Episode"
                  description="Show the countdown card and automatically play the next episode of a series."
                  icon={MonitorPlay}
                  checked={settings.autoplayNextEpisode}
                  onChange={(v) => updateSetting("autoplayNextEpisode", v)}
                />
                <ToggleRow
                  id="setting-start-muted"
                  label="Start Video Muted"
                  description="Start movie and episode streams muted until you unmute."
                  icon={VolumeX}
                  checked={settings.startVideoMuted}
                  onChange={(v) => updateSetting("startVideoMuted", v)}
                />
                <div className="rounded-2xl border border-white/[0.08] bg-white/[0.025] p-4">
                  <div className="mb-2 flex items-center justify-between text-sm">
                    <span className="font-medium text-white">Default Video Volume</span>
                    <span className="tabular-nums text-xs font-semibold text-white/70">
                      {Math.round(settings.defaultVideoVolume * 100)}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={1}
                    step={0.05}
                    value={settings.defaultVideoVolume}
                    onChange={(e) => updateSetting("defaultVideoVolume", Number(e.target.value))}
                    aria-label="Default Video Volume"
                    className="range-slider w-full"
                  />
                </div>
              </SettingCard>
            </>
          )}

          {activeTab === "audio" && (
            <>
              <SettingCard
                title="Music Playback & Quality"
                subtitle="Preferences apply to the Music mini-player, Now Playing view, and queue."
              >
                <ChoicePills<AudioQuality>
                  label="Audio Streaming Quality"
                  description="Used when backend adaptive audio streams are connected."
                  value={settings.audioQuality}
                  onChange={(v) => updateSetting("audioQuality", v)}
                  options={[
                    { value: "lossless", label: "Lossless" },
                    { value: "high", label: "High (320 kbps)" },
                    { value: "normal", label: "Normal (160 kbps)" },
                  ]}
                />

                <ChoicePills<RepeatPreference>
                  label="Default Repeat Mode"
                  value={settings.defaultRepeat}
                  onChange={(v) => updateSetting("defaultRepeat", v)}
                  options={[
                    { value: "off", label: "Off" },
                    { value: "all", label: "Repeat All" },
                    { value: "one", label: "Repeat One" },
                  ]}
                />

                <div className="rounded-2xl border border-white/[0.08] bg-white/[0.025] p-4">
                  <div className="mb-2 flex items-center justify-between text-sm">
                    <span className="inline-flex items-center gap-2 font-medium text-white">
                      <Volume2 className="h-4 w-4 text-white/70" />
                      Music Player Volume
                    </span>
                    <span className="tabular-nums text-xs font-semibold text-white/70">
                      {settings.musicMuted ? "Muted" : `${Math.round(settings.musicVolume * 100)}%`}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={1}
                    step={0.05}
                    value={settings.musicMuted ? 0 : settings.musicVolume}
                    onChange={(e) => {
                      const val = Number(e.target.value);
                      updateSetting("musicVolume", val);
                      if (val > 0 && settings.musicMuted) updateSetting("musicMuted", false);
                    }}
                    aria-label="Music Player Volume"
                    className="range-slider w-full"
                  />
                </div>
              </SettingCard>

              <SettingCard
                title="Behavior & Controls"
                subtitle="Configure shuffle defaults and global keyboard shortcuts."
              >
                <ToggleRow
                  id="setting-default-shuffle"
                  label="Shuffle by Default"
                  description="Start new music sessions with shuffle enabled."
                  icon={Music}
                  checked={settings.defaultShuffle}
                  onChange={(v) => updateSetting("defaultShuffle", v)}
                />
                <ToggleRow
                  id="setting-shortcuts"
                  label="Keyboard Shortcuts"
                  description="Enable Space, Arrow keys, M, N, P, and / across music pages."
                  icon={Keyboard}
                  checked={settings.keyboardShortcuts}
                  onChange={(v) => updateSetting("keyboardShortcuts", v)}
                />
              </SettingCard>
            </>
          )}

          {activeTab === "data" && (
            <>
              <SettingCard
                title="Browser Storage Overview"
                subtitle="Your lists, likes, history, and preferences are persisted locally in this browser."
              >
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {[
                    { label: "My List", value: `${myListCount} ${myListCount === 1 ? "title" : "titles"}` },
                    { label: "Liked Titles", value: `${likedMediaCount} ${likedMediaCount === 1 ? "title" : "titles"}` },
                    { label: "Liked Songs", value: `${likedTrackIds.length} ${likedTrackIds.length === 1 ? "song" : "songs"}` },
                    { label: "Recently Played", value: `${recentTrackIds.length} ${recentTrackIds.length === 1 ? "track" : "tracks"}` },
                    { label: "Playlists", value: `${playlists.length} ${playlists.length === 1 ? "list" : "lists"}` },
                    { label: "Storage Used", value: formatBytes(totalStorageBytes) },
                  ].map((stat) => (
                    <div
                      key={stat.label}
                      className="rounded-2xl border border-white/[0.08] bg-white/[0.025] px-4 py-3"
                    >
                      <p className="text-[11px] font-medium uppercase tracking-wider text-white/45">
                        {stat.label}
                      </p>
                      <p className="mt-1 text-base font-bold text-white">{stat.value}</p>
                    </div>
                  ))}
                </div>

                <div className="flex flex-wrap gap-3 pt-2">
                  <button
                    type="button"
                    onClick={handleExportBackup}
                    className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-full bg-white px-5 text-xs font-semibold text-black transition-colors hover:bg-white/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white sm:text-sm"
                  >
                    <Download className="h-4 w-4" />
                    Export Backup (.json)
                  </button>
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-full border border-white/15 bg-white/[0.06] px-5 text-xs font-semibold text-white transition-colors hover:bg-white/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white sm:text-sm"
                  >
                    <Upload className="h-4 w-4" />
                    Import Backup
                  </button>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="application/json,.json"
                    onChange={handleImportBackup}
                    className="hidden"
                    aria-label="Import backup JSON file"
                  />
                </div>
              </SettingCard>

              <SettingCard
                title="Clear Saved Data"
                subtitle="Select an item twice to confirm removal. Changes take effect immediately."
              >
                {[
                  {
                    key: "clear-mylist",
                    label: "Clear My List",
                    desc: `Remove ${myListCount} saved ${myListCount === 1 ? "title" : "titles"}.`,
                    disabled: myListCount === 0,
                    action: () => {
                      clearUserStateFields(["myListIds"]);
                      onSyncUserMediaState();
                    },
                    msg: "My List cleared.",
                  },
                  {
                    key: "clear-liked-media",
                    label: "Clear Liked Movies & Shows",
                    desc: `Remove ${likedMediaCount} liked ${likedMediaCount === 1 ? "title" : "titles"}.`,
                    disabled: likedMediaCount === 0,
                    action: () => {
                      clearUserStateFields(["likedMediaIds"]);
                      onSyncUserMediaState();
                    },
                    msg: "Liked movies & shows cleared.",
                  },
                  {
                    key: "clear-liked-tracks",
                    label: "Clear Liked Songs",
                    desc: `Remove ${likedTrackIds.length} liked ${likedTrackIds.length === 1 ? "track" : "tracks"}.`,
                    disabled: likedTrackIds.length === 0,
                    action: () => {
                      clearUserStateFields(["likedTrackIds"]);
                      syncMusicStorage();
                    },
                    msg: "Liked songs cleared.",
                  },
                  {
                    key: "clear-recent",
                    label: "Clear Recently Played",
                    desc: `Remove ${recentTrackIds.length} listening history ${recentTrackIds.length === 1 ? "item" : "items"}.`,
                    disabled: recentTrackIds.length === 0,
                    action: () => {
                      clearUserStateFields(["recentTrackIds"]);
                      syncMusicStorage();
                    },
                    msg: "Recently played history cleared.",
                  },
                  {
                    key: "reset-playlists",
                    label: "Reset Custom Playlists",
                    desc: "Restore playlists to their default tracks.",
                    disabled: false,
                    action: () => {
                      clearUserStateFields(["playlists"]);
                      syncMusicStorage();
                    },
                    msg: "Playlists restored to defaults.",
                  },
                ].map((item) => {
                  const confirming = confirmAction === item.key;
                  return (
                    <div
                      key={item.key}
                      className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/[0.08] bg-white/[0.025] px-4 py-3.5"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-white">{item.label}</p>
                        <p className="text-xs text-white/55">{item.desc}</p>
                      </div>
                      <button
                        type="button"
                        disabled={item.disabled}
                        onClick={() => runConfirmedClear(item.key, item.action, item.msg)}
                        className={`inline-flex h-9 shrink-0 cursor-pointer items-center gap-1.5 rounded-full border px-4 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white disabled:cursor-not-allowed disabled:opacity-35 ${
                          confirming
                            ? "border-[#e8384f]/60 bg-[#e8384f]/20 text-[#ff9aa6]"
                            : "border-white/15 bg-white/[0.06] text-white/80 hover:bg-white/15 hover:text-white"
                        }`}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        <span>{confirming ? "Confirm?" : "Clear"}</span>
                      </button>
                    </div>
                  );
                })}
              </SettingCard>

              <SettingCard
                title="Service Configuration"
                subtitle="Configured endpoints from src/config/api.ts."
              >
                <div className="space-y-2 text-xs text-white/70">
                  <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-white/[0.03] px-3.5 py-2.5">
                    <span className="text-white/50">API Base URL</span>
                    <code className="font-mono text-white/90">{API_CONFIG.apiBaseUrl}</code>
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-white/[0.03] px-3.5 py-2.5">
                    <span className="text-white/50">Stream Base URL</span>
                    <code className="font-mono text-white/90">{API_CONFIG.streamBaseUrl}</code>
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-white/[0.03] px-3.5 py-2.5">
                    <span className="text-white/50">Default Settings Profile</span>
                    <span className="text-white/85">
                      {DEFAULT_SETTINGS.videoQuality.toUpperCase()} Video • {DEFAULT_SETTINGS.audioQuality} Audio
                    </span>
                  </div>
                </div>
              </SettingCard>
            </>
          )}

          {activeTab === "about" && (
            <>
              <SettingCard
                title="Keyboard Shortcuts"
                subtitle="Quick controls when watching movies or listening to music."
              >
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="rounded-2xl border border-white/[0.08] bg-white/[0.025] p-4">
                    <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold text-white">
                      <Film className="h-4 w-4 text-[#8ed82c]" />
                      Movie &amp; Show Player
                    </h3>
                    <dl className="space-y-2 text-xs">
                      {[
                        ["Space / K", "Play or Pause"],
                        ["J / L", "Skip back / forward 10s"],
                        ["← / →", "Seek back / forward 5s"],
                        ["↑ / ↓", "Volume up / down"],
                        ["F", "Toggle Fullscreen"],
                        ["M", "Mute / Unmute"],
                        ["Esc", "Close menu or exit player"],
                      ].map(([key, action]) => (
                        <div key={key} className="flex items-center justify-between gap-2">
                          <dt className="text-white/60">{action}</dt>
                          <dd className="rounded border border-white/15 bg-white/10 px-2 py-0.5 font-mono text-[11px] text-white">
                            {key}
                          </dd>
                        </div>
                      ))}
                    </dl>
                  </div>

                  <div className="rounded-2xl border border-white/[0.08] bg-white/[0.025] p-4">
                    <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold text-white">
                      <Music className="h-4 w-4 text-[#8ed82c]" />
                      Music Player &amp; Navigation
                    </h3>
                    <dl className="space-y-2 text-xs">
                      {[
                        ["Space", "Play or Pause track"],
                        ["← / →", "Seek back / forward 5s"],
                        ["N / P", "Next / Previous track"],
                        ["M", "Mute / Unmute"],
                        ["/", "Jump to Music Search"],
                      ].map(([key, action]) => (
                        <div key={key} className="flex items-center justify-between gap-2">
                          <dt className="text-white/60">{action}</dt>
                          <dd className="rounded border border-white/15 bg-white/10 px-2 py-0.5 font-mono text-[11px] text-white">
                            {key}
                          </dd>
                        </div>
                      ))}
                    </dl>
                  </div>
                </div>
              </SettingCard>

              <SettingCard
                title="Design System & App Info"
                subtitle="Movies streaming showcase for video and music."
              >
                <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/[0.08] bg-white/[0.025] p-4">
                  <div>
                    <p className="text-sm font-semibold text-white">Movies Design System (/design)</p>
                    <p className="mt-0.5 text-xs text-white/55">
                      Inspect color tokens, glass controls, and poster card primitives.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => navigate("/design")}
                    className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-full bg-white px-5 text-xs font-semibold text-black transition-colors hover:bg-white/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white sm:text-sm"
                  >
                    <span>Open Design System</span>
                    <ExternalLink className="h-3.5 w-3.5" />
                  </button>
                </div>

                <div className="rounded-2xl border border-white/[0.08] bg-white/[0.025] p-4 text-xs leading-relaxed text-white/60">
                  <p>
                    Movies does not host, store, or distribute any media files. All content is sourced from
                    third-party providers.
                  </p>
                  <p className="mt-2">
                    Questions or feedback:{" "}
                    <a
                      href="mailto:hello@movies.example"
                      className="text-white/85 underline underline-offset-4 hover:text-white"
                    >
                      hello@movies.example
                    </a>
                  </p>
                </div>
              </SettingCard>
            </>
          )}
        </div>
      </div>
    </main>
  );
}
