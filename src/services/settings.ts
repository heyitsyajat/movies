export type VideoQuality = "auto" | "4k" | "1080p" | "720p";
export type AudioQuality = "lossless" | "high" | "normal";
export type SubtitlePreference = "Off" | "English";
export type RepeatPreference = "off" | "all" | "one";

export interface AppSettings {
  // Appearance
  seasonalDecor: boolean;
  flatUi: boolean;
  reducedMotion: boolean;
  ambientGlow: boolean;
  showAnnouncementOnStart: boolean;

  // Video playback
  videoQuality: VideoQuality;
  autoplayVideo: boolean;
  autoplayNextEpisode: boolean;
  defaultPlaybackSpeed: number;
  defaultSubtitles: SubtitlePreference;
  defaultVideoVolume: number;
  startVideoMuted: boolean;

  // Audio & music
  musicVolume: number;
  musicMuted: boolean;
  audioQuality: AudioQuality;
  defaultRepeat: RepeatPreference;
  defaultShuffle: boolean;
  keyboardShortcuts: boolean;
}

export const DEFAULT_SETTINGS: AppSettings = {
  seasonalDecor: true,
  flatUi: false,
  reducedMotion: false,
  ambientGlow: true,
  showAnnouncementOnStart: true,

  videoQuality: "4k",
  autoplayVideo: true,
  autoplayNextEpisode: true,
  defaultPlaybackSpeed: 1,
  defaultSubtitles: "Off",
  defaultVideoVolume: 0.8,
  startVideoMuted: false,

  musicVolume: 0.8,
  musicMuted: false,
  audioQuality: "high",
  defaultRepeat: "off",
  defaultShuffle: false,
  keyboardShortcuts: true,
};

const SETTINGS_STORAGE_KEY = "movies.settings.v1";

const VALID_VIDEO_QUALITIES = new Set<VideoQuality>(["auto", "4k", "1080p", "720p"]);
const VALID_AUDIO_QUALITIES = new Set<AudioQuality>(["lossless", "high", "normal"]);
const VALID_SUBTITLES = new Set<SubtitlePreference>(["Off", "English"]);
const VALID_REPEATS = new Set<RepeatPreference>(["off", "all", "one"]);
const VALID_SPEEDS = new Set([0.5, 0.75, 1, 1.25, 1.5, 2]);

function clampVolume(value: unknown, fallback: number): number {
  if (typeof value !== "number" || !Number.isFinite(value)) return fallback;
  return Math.min(1, Math.max(0, Math.round(value * 20) / 20));
}

export function sanitizeSettings(raw: Partial<AppSettings> | null | undefined): AppSettings {
  if (!raw || typeof raw !== "object") return { ...DEFAULT_SETTINGS };
  return {
    seasonalDecor: typeof raw.seasonalDecor === "boolean" ? raw.seasonalDecor : DEFAULT_SETTINGS.seasonalDecor,
    flatUi: typeof raw.flatUi === "boolean" ? raw.flatUi : DEFAULT_SETTINGS.flatUi,
    reducedMotion: typeof raw.reducedMotion === "boolean" ? raw.reducedMotion : DEFAULT_SETTINGS.reducedMotion,
    ambientGlow: typeof raw.ambientGlow === "boolean" ? raw.ambientGlow : DEFAULT_SETTINGS.ambientGlow,
    showAnnouncementOnStart:
      typeof raw.showAnnouncementOnStart === "boolean"
        ? raw.showAnnouncementOnStart
        : DEFAULT_SETTINGS.showAnnouncementOnStart,

    videoQuality: VALID_VIDEO_QUALITIES.has(raw.videoQuality as VideoQuality)
      ? (raw.videoQuality as VideoQuality)
      : DEFAULT_SETTINGS.videoQuality,
    autoplayVideo: typeof raw.autoplayVideo === "boolean" ? raw.autoplayVideo : DEFAULT_SETTINGS.autoplayVideo,
    autoplayNextEpisode:
      typeof raw.autoplayNextEpisode === "boolean"
        ? raw.autoplayNextEpisode
        : DEFAULT_SETTINGS.autoplayNextEpisode,
    defaultPlaybackSpeed: VALID_SPEEDS.has(Number(raw.defaultPlaybackSpeed))
      ? Number(raw.defaultPlaybackSpeed)
      : DEFAULT_SETTINGS.defaultPlaybackSpeed,
    defaultSubtitles: VALID_SUBTITLES.has(raw.defaultSubtitles as SubtitlePreference)
      ? (raw.defaultSubtitles as SubtitlePreference)
      : DEFAULT_SETTINGS.defaultSubtitles,
    defaultVideoVolume: clampVolume(raw.defaultVideoVolume, DEFAULT_SETTINGS.defaultVideoVolume),
    startVideoMuted:
      typeof raw.startVideoMuted === "boolean" ? raw.startVideoMuted : DEFAULT_SETTINGS.startVideoMuted,

    musicVolume: clampVolume(raw.musicVolume, DEFAULT_SETTINGS.musicVolume),
    musicMuted: typeof raw.musicMuted === "boolean" ? raw.musicMuted : DEFAULT_SETTINGS.musicMuted,
    audioQuality: VALID_AUDIO_QUALITIES.has(raw.audioQuality as AudioQuality)
      ? (raw.audioQuality as AudioQuality)
      : DEFAULT_SETTINGS.audioQuality,
    defaultRepeat: VALID_REPEATS.has(raw.defaultRepeat as RepeatPreference)
      ? (raw.defaultRepeat as RepeatPreference)
      : DEFAULT_SETTINGS.defaultRepeat,
    defaultShuffle:
      typeof raw.defaultShuffle === "boolean" ? raw.defaultShuffle : DEFAULT_SETTINGS.defaultShuffle,
    keyboardShortcuts:
      typeof raw.keyboardShortcuts === "boolean"
        ? raw.keyboardShortcuts
        : DEFAULT_SETTINGS.keyboardShortcuts,
  };
}

export function readSettings(): AppSettings {
  try {
    const raw = window.localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (!raw) return { ...DEFAULT_SETTINGS };
    return sanitizeSettings(JSON.parse(raw) as Partial<AppSettings>);
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

export function writeSettings(settings: AppSettings): void {
  try {
    window.localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
  } catch {
    // Storage may be full or unavailable in private browsing.
  }
}

export function getSettingsStorageBytes(): number {
  try {
    const raw = window.localStorage.getItem(SETTINGS_STORAGE_KEY);
    return raw ? new Blob([raw]).size : 0;
  } catch {
    return 0;
  }
}
