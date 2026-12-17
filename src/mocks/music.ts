/**
 * Mock music catalog. No real music metadata or artwork is used.
 * Cover art is drawn from the tint colors below (see GradientArt).
 *
 * BACKEND: this whole file is replaced by GET /api/music/* responses.
 */

export interface Artist {
  id: string;
  name: string;
  bio: string;
  genres: string[];
  monthlyListeners: number;
  tintFrom: string;
  tintTo: string;
}

export interface Album {
  id: string;
  title: string;
  artistId: string;
  year: number;
  genre: string;
  description: string;
  tintFrom: string;
  tintTo: string;
  trackIds: string[];
}

export interface Track {
  id: string;
  title: string;
  artistId: string;
  albumId: string;
  /** Mock duration in seconds. The real duration is read from the audio element. */
  duration: number;
  genre: string;
  mood: string;
  tintFrom: string;
  tintTo: string;
}

export interface Playlist {
  id: string;
  title: string;
  description: string;
  curator: string;
  tintFrom: string;
  tintTo: string;
  trackIds: string[];
}

export interface MoodCategory {
  id: string;
  label: string;
  /** Search query used when the mood card is opened */
  query: string;
  tintFrom: string;
  tintTo: string;
}

export const MOCK_ARTISTS: Artist[] = [
  {
    id: "art-neon-harbor",
    name: "Neon Harbor",
    bio: "A fictional synthwave duo from a rainy coastal city. Neon Harbor makes wide-screen night-drive music with analog synths, gated drums and slow-burning melodies.",
    genres: ["Synthwave", "Electronic", "Retro"],
    monthlyListeners: 2410000,
    tintFrom: "#3b1d6e",
    tintTo: "#090818",
  },
  {
    id: "art-luna-vale",
    name: "Luna Vale",
    bio: "Luna Vale is a fictional indie pop songwriter known for warm guitars and close, quiet vocals. These mock tracks cover dreamy mornings and slow afternoons.",
    genres: ["Indie Pop", "Dream Pop"],
    monthlyListeners: 1280000,
    tintFrom: "#7a2e4f",
    tintTo: "#180a14",
  },
  {
    id: "art-atlas-theory",
    name: "Atlas Theory",
    bio: "Atlas Theory builds ambient electronic soundscapes for focus and deep work. Every mock release is long, soft and made for headphones.",
    genres: ["Ambient", "Electronic", "Focus"],
    monthlyListeners: 860000,
    tintFrom: "#12525a",
    tintTo: "#06141a",
  },
];

export const MOCK_ALBUMS: Album[] = [
  {
    id: "alb-midnight-drive",
    title: "Midnight Drive",
    artistId: "art-neon-harbor",
    year: 2025,
    genre: "Synthwave",
    description: "Four neon-soaked tracks made for empty highways after dark.",
    tintFrom: "#4c1d95",
    tintTo: "#0b0a1f",
    trackIds: ["trk-neon-skyline", "trk-chrome-hearts", "trk-midnight-drive", "trk-palm-static"],
  },
  {
    id: "alb-paper-moons",
    title: "Paper Moons",
    artistId: "art-luna-vale",
    year: 2024,
    genre: "Indie Pop",
    description: "Soft indie pop songs about slow mornings, honey tea and golden light.",
    tintFrom: "#9d3c63",
    tintTo: "#1c0b16",
    trackIds: ["trk-paper-moons", "trk-honey-rain", "trk-slow-bloom", "trk-golden-hour"],
  },
  {
    id: "alb-signal-bloom",
    title: "Signal Bloom",
    artistId: "art-atlas-theory",
    year: 2026,
    genre: "Ambient",
    description: "Long ambient pieces for focus. Put them on and let the room go quiet.",
    tintFrom: "#0f6b74",
    tintTo: "#05161c",
    trackIds: ["trk-signal-bloom", "trk-glass-orbits", "trk-deep-field"],
  },
  {
    id: "alb-afterglow-sessions",
    title: "Afterglow Sessions",
    artistId: "art-neon-harbor",
    year: 2023,
    genre: "Chill",
    description: "Slower, warmer outtakes from the Midnight Drive sessions.",
    tintFrom: "#8a3f1d",
    tintTo: "#160c0a",
    trackIds: ["trk-afterglow", "trk-coastline-84", "trk-last-light-home"],
  },
];

const ALBUM_TINTS: Record<string, [string, string]> = {
  "alb-midnight-drive": ["#4c1d95", "#0b0a1f"],
  "alb-paper-moons": ["#9d3c63", "#1c0b16"],
  "alb-signal-bloom": ["#0f6b74", "#05161c"],
  "alb-afterglow-sessions": ["#8a3f1d", "#160c0a"],
};

function makeTrack(
  id: string,
  title: string,
  artistId: string,
  albumId: string,
  duration: number,
  genre: string,
  mood: string
): Track {
  const [tintFrom, tintTo] = ALBUM_TINTS[albumId];
  return { id, title, artistId, albumId, duration, genre, mood, tintFrom, tintTo };
}

export const MOCK_TRACKS: Track[] = [
  makeTrack("trk-neon-skyline", "Neon Skyline", "art-neon-harbor", "alb-midnight-drive", 214, "Synthwave", "Night Drive"),
  makeTrack("trk-chrome-hearts", "Chrome Hearts", "art-neon-harbor", "alb-midnight-drive", 198, "Synthwave", "Night Drive"),
  makeTrack("trk-midnight-drive", "Midnight Drive", "art-neon-harbor", "alb-midnight-drive", 241, "Synthwave", "Night Drive"),
  makeTrack("trk-palm-static", "Palm Static", "art-neon-harbor", "alb-midnight-drive", 187, "Synthwave", "Party"),
  makeTrack("trk-paper-moons", "Paper Moons", "art-luna-vale", "alb-paper-moons", 205, "Indie Pop", "Chill"),
  makeTrack("trk-honey-rain", "Honey & Rain", "art-luna-vale", "alb-paper-moons", 192, "Indie Pop", "Chill"),
  makeTrack("trk-slow-bloom", "Slow Bloom", "art-luna-vale", "alb-paper-moons", 228, "Indie Pop", "Focus"),
  makeTrack("trk-golden-hour", "Golden Hour", "art-luna-vale", "alb-paper-moons", 176, "Indie Pop", "Party"),
  makeTrack("trk-signal-bloom", "Signal Bloom", "art-atlas-theory", "alb-signal-bloom", 263, "Ambient", "Focus"),
  makeTrack("trk-glass-orbits", "Glass Orbits", "art-atlas-theory", "alb-signal-bloom", 287, "Ambient", "Focus"),
  makeTrack("trk-deep-field", "Deep Field", "art-atlas-theory", "alb-signal-bloom", 251, "Ambient", "Chill"),
  makeTrack("trk-afterglow", "Afterglow", "art-neon-harbor", "alb-afterglow-sessions", 222, "Synthwave", "Chill"),
  makeTrack("trk-coastline-84", "Coastline 84", "art-neon-harbor", "alb-afterglow-sessions", 236, "Synthwave", "Party"),
  makeTrack("trk-last-light-home", "Last Light Home", "art-neon-harbor", "alb-afterglow-sessions", 208, "Synthwave", "Night Drive"),
];

export const MOCK_PLAYLISTS: Playlist[] = [
  {
    id: "pl-late-night-coding",
    title: "Late Night Coding",
    description: "Synthwave and ambient focus loops for deep work after dark.",
    curator: "Movies Editorial",
    tintFrom: "#2b1b6b",
    tintTo: "#070a1c",
    trackIds: ["trk-neon-skyline", "trk-signal-bloom", "trk-glass-orbits", "trk-midnight-drive", "trk-afterglow"],
  },
  {
    id: "pl-feel-good-mornings",
    title: "Feel-Good Mornings",
    description: "Bright indie pop and warm synths to start the day on a good note.",
    curator: "Movies Editorial",
    tintFrom: "#b4532a",
    tintTo: "#1f0d0a",
    trackIds: ["trk-golden-hour", "trk-honey-rain", "trk-paper-moons", "trk-coastline-84", "trk-palm-static"],
  },
  {
    id: "pl-rainy-day-chill",
    title: "Rainy Day Chill",
    description: "Soft, slow songs for grey afternoons and a cup of tea.",
    curator: "Movies Editorial",
    tintFrom: "#1e4f6b",
    tintTo: "#081018",
    trackIds: ["trk-paper-moons", "trk-deep-field", "trk-slow-bloom", "trk-afterglow", "trk-chrome-hearts"],
  },
];

export const MOCK_MOODS: MoodCategory[] = [
  { id: "mood-night-drive", label: "Night Drive", query: "Night Drive", tintFrom: "#3b1d6e", tintTo: "#090818" },
  { id: "mood-focus", label: "Focus", query: "Focus", tintFrom: "#0f6b74", tintTo: "#05161c" },
  { id: "mood-chill", label: "Chill", query: "Chill", tintFrom: "#1e4f6b", tintTo: "#081018" },
  { id: "mood-party", label: "Party", query: "Party", tintFrom: "#b4532a", tintTo: "#1f0d0a" },
  { id: "mood-synthwave", label: "Synthwave", query: "Synthwave", tintFrom: "#5b1f8a", tintTo: "#12061f" },
  { id: "mood-indie-pop", label: "Indie Pop", query: "Indie Pop", tintFrom: "#9d3c63", tintTo: "#1c0b16" },
  { id: "mood-ambient", label: "Ambient", query: "Ambient", tintFrom: "#12525a", tintTo: "#06141a" },
  { id: "mood-electronic", label: "Electronic", query: "Electronic", tintFrom: "#2c3a86", tintTo: "#090c1c" },
];

/** Sample audio URLs used by getStreamUrl() until a real stream backend exists. */
export const SAMPLE_AUDIO_URLS = [
  "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3",
  "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3",
  "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3",
  "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3",
  "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-5.mp3",
  "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-6.mp3",
  "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-7.mp3",
  "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-8.mp3",
];
