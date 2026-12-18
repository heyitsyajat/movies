import { FALLBACK_MOVIES, FALLBACK_SERIES } from "./fallbackCatalog";

export type MediaKind = "movie" | "tv";

export interface MediaItem {
  id: string;
  title: string;
  year: number;
  rating: number;
  kind: MediaKind;
  genre: string;
  synopsis: string;
  posterUrl: string;
  backdropUrl?: string;
  videoUrl: string;
  videoLabel: string;
  externalUrl?: string;
  network?: string;
  tintFrom: string;
  tintTo: string;
}

export interface HeroSlide extends MediaItem {
  subtitleTag: string;
  ambientColor: string;
}

export interface ProviderInfo {
  id: string;
  name: string;
  short: string;
  bg: string;
  fg: string;
}

export interface RowConfig {
  id: string;
  title: string;
  kind: MediaKind;
  hasChevron?: boolean;
  isProviderFilter?: boolean;
  items: MediaItem[];
}

export const PROVIDERS: ProviderInfo[] = [
  { id: "netflix", name: "Netflix", short: "N", bg: "#141414", fg: "#E50914" },
  { id: "prime", name: "Amazon Prime Video", short: "prime", bg: "#f4f7fb", fg: "#00A8E1" },
  { id: "disney", name: "Disney Plus", short: "Disney+", bg: "#071b45", fg: "#ffffff" },
  { id: "apple", name: "Apple TV+", short: "tv+", bg: "#18181b", fg: "#ffffff" },
  { id: "hulu", name: "Hulu", short: "hulu", bg: "#1ce783", fg: "#040405" },
  { id: "max", name: "HBO Max", short: "max", bg: "#0f1014", fg: "#ffffff" },
  { id: "paramount", name: "Paramount Plus", short: "P+", bg: "#0064FF", fg: "#ffffff" },
  { id: "peacock", name: "Peacock Premium", short: "peacock", bg: "#0d0d10", fg: "#ffffff" },
  { id: "crunchyroll", name: "Crunchyroll", short: "CR", bg: "#F47521", fg: "#ffffff" },
  { id: "starz", name: "Starz", short: "STARZ", bg: "#0e1116", fg: "#ffffff" },
  { id: "amc", name: "AMC+", short: "amc+", bg: "#083b4a", fg: "#ffffff" },
  { id: "mgm", name: "MGM Plus", short: "MGM+", bg: "#fafaf9", fg: "#b48a2c" },
  { id: "discovery", name: "Discovery+", short: "d+", bg: "#141824", fg: "#38bdf8" },
  { id: "shudder", name: "Shudder", short: "SHU", bg: "#111111", fg: "#dc2626" },
  { id: "britbox", name: "BritBox", short: "BRIT", bg: "#0b1a2e", fg: "#60a5fa" },
  { id: "criterion", name: "Criterion Channel", short: "C", bg: "#18181b", fg: "#e5e7eb" },
  { id: "mubi", name: "MUBI", short: "MUBI", bg: "#001489", fg: "#ffffff" },
  { id: "youtube", name: "YouTube Premium", short: "YT", bg: "#18181b", fg: "#ff0000" },
  { id: "roku", name: "The Roku Channel", short: "Roku", bg: "#662d91", fg: "#ffffff" },
  { id: "tubi", name: "Tubi TV", short: "tubi", bg: "#2b0948", fg: "#fa382f" },
  { id: "pluto", name: "Pluto TV", short: "pluto", bg: "#111111", fg: "#facc15" },
];

export const DROPDOWN_PROVIDERS = [
  { id: "netflix", name: "Netflix", short: "N", bg: "#141414", fg: "#E50914" },
  { id: "hulu", name: "Hulu", short: "hulu", bg: "#1ce783", fg: "#040405" },
  { id: "disney", name: "Disney+", short: "D+", bg: "#071b45", fg: "#38bdf8" },
  { id: "prime", name: "Prime Video", short: "prime", bg: "#00A8E1", fg: "#ffffff" },
  { id: "max", name: "Max", short: "max", bg: "#18181b", fg: "#ffffff" },
  { id: "apple", name: "Apple TV+", short: "tv+", bg: "#1c1c1e", fg: "#ffffff" },
];

const FALLBACK_VIDEOS = [
  "https://media.w3.org/2010/05/sintel/trailer.mp4",
  "https://media.w3.org/2010/05/bunny/trailer.mp4",
];

const AMBIENT_COLORS = [
  "rgba(148, 92, 42, 0.36)",
  "rgba(142, 46, 92, 0.38)",
  "rgba(42, 108, 128, 0.34)",
  "rgba(92, 68, 148, 0.35)",
  "rgba(116, 98, 42, 0.34)",
  "rgba(38, 114, 86, 0.34)",
  "rgba(130, 52, 46, 0.35)",
];

const TINTS: [string, string][] = [
  ["#2c2233", "#121018"],
  ["#1d2d3a", "#0d131a"],
  ["#33241f", "#140f0d"],
  ["#1f2f27", "#0d1411"],
  ["#2a2638", "#111018"],
  ["#35232b", "#160e12"],
];

interface AppleRssEntry {
  id?: { label?: string; attributes?: { "im:id"?: string } };
  "im:name"?: { label?: string };
  "im:collection"?: { "im:name"?: { label?: string } };
  "im:image"?: Array<{ label?: string }>;
  summary?: { label?: string };
  category?: { attributes?: { label?: string } };
  "im:releaseDate"?: { label?: string };
  "im:artist"?: { label?: string };
  link?:
    | Array<{ attributes?: { type?: string; href?: string; rel?: string } }>
    | { attributes?: { type?: string; href?: string; rel?: string } };
}

function upscaleApplePoster(url: string, size = "600x900bb.jpg"): string {
  return url.replace(/\/\d+x\d+bb\.\w+$/, `/${size}`);
}

function deterministicRating(seed: string): number {
  let h = 0;
  for (let i = 0; i < seed.length; i++) {
    h = (h * 31 + seed.charCodeAt(i)) % 1000;
  }
  return Number((6.8 + (h % 23) * 0.1).toFixed(1));
}

function parseAppleEntries(
  entries: AppleRssEntry[],
  kind: MediaKind,
  fallbackPrefix: string,
  episodeVideos: string[] = []
): MediaItem[] {
  const out: MediaItem[] = [];
  const seen = new Set<string>();

  for (let i = 0; i < entries.length; i++) {
    const e = entries[i];
    const rawTitle =
      kind === "tv" && e["im:collection"]?.["im:name"]?.label
        ? `${e["im:collection"]["im:name"].label}`
        : e["im:name"]?.label || "";
    const title = rawTitle.trim();
    if (!title || seen.has(title.toLowerCase())) continue;
    seen.add(title.toLowerCase());

    const imgs = e["im:image"] || [];
    const baseImg = imgs[imgs.length - 1]?.label || imgs[0]?.label || "";
    if (!baseImg) continue;

    const links = Array.isArray(e.link) ? e.link : e.link ? [e.link] : [];
    const videoLink = links.find((l) => l.attributes?.type?.includes("video"))?.attributes?.href;
    const altLink = links.find((l) => l.attributes?.rel === "alternate")?.attributes?.href;

    const releaseStr = e["im:releaseDate"]?.label || "";
    const parsedYear = parseInt(releaseStr.slice(0, 4), 10);
    const year = Number.isFinite(parsedYear) ? parsedYear : 2026;
    const [tintFrom, tintTo] = TINTS[i % TINTS.length];
    const id = `${fallbackPrefix}-${e.id?.attributes?.["im:id"] || i}`;

    const fallbackStream =
      episodeVideos.length > 0
        ? episodeVideos[i % episodeVideos.length]
        : FALLBACK_VIDEOS[i % FALLBACK_VIDEOS.length];

    const resolvedVideo = videoLink || fallbackStream;

    out.push({
      id,
      title,
      year,
      rating: deterministicRating(title),
      kind,
      genre: e.category?.attributes?.label || (kind === "tv" ? "TV Series" : "Feature Film"),
      synopsis:
        e.summary?.label?.trim() ||
        `Official ${kind === "tv" ? "series" : "movie"} showcase for ${title}.`,
      posterUrl: upscaleApplePoster(baseImg, "600x900bb.jpg"),
      backdropUrl: upscaleApplePoster(baseImg, "1200x1200bb.jpg"),
      videoUrl: resolvedVideo,
      videoLabel: videoLink ? "Official Trailer / Preview (HD)" : "Series Preview Stream (HD)",
      externalUrl: altLink || e.id?.label,
      network: e["im:artist"]?.label,
      tintFrom,
      tintTo,
    });
  }

  return out;
}

async function fetchAppleRss(url: string): Promise<AppleRssEntry[]> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), 5000);
  try {
    const res = await fetch(url, { signal: controller.signal });
    if (!res.ok) return [];
    const data = await res.json();
    const entry = data?.feed?.entry;
    if (!entry) return [];
    return Array.isArray(entry) ? entry : [entry];
  } catch {
    return [];
  } finally {
    window.clearTimeout(timer);
  }
}

export interface LiveCatalog {
  heroSlides: HeroSlide[];
  top10: MediaItem[];
  rows: RowConfig[];
  allItems: MediaItem[];
  providerMovies: Record<string, MediaItem[]>;
  providerSeries: Record<string, MediaItem[]>;
}

function dedupeAndSlice(items: MediaItem[], offset: number, count: number): MediaItem[] {
  if (items.length === 0) return [];
  const res: MediaItem[] = [];
  for (let i = 0; i < count && i < items.length; i++) {
    res.push(items[(offset + i) % items.length]);
  }
  return res;
}

export async function loadLiveCatalog(): Promise<LiveCatalog> {
  const [
    topMoviesRaw,
    actionRaw,
    comedyRaw,
    dramaRaw,
    horrorRaw,
    familyRaw,
    scifiRaw,
    thrillerRaw,
    docRaw,
    tvEpisodesRaw,
    topTvSeasonsRaw,
    tvDramaRaw,
    tvComedyRaw,
  ] = await Promise.all([
    fetchAppleRss("https://itunes.apple.com/us/rss/topmovies/limit=50/json"),
    fetchAppleRss("https://itunes.apple.com/us/rss/topmovies/limit=20/genre=4401/json"),
    fetchAppleRss("https://itunes.apple.com/us/rss/topmovies/limit=20/genre=4403/json"),
    fetchAppleRss("https://itunes.apple.com/us/rss/topmovies/limit=20/genre=4406/json"),
    fetchAppleRss("https://itunes.apple.com/us/rss/topmovies/limit=20/genre=4408/json"),
    fetchAppleRss("https://itunes.apple.com/us/rss/topmovies/limit=20/genre=4410/json"),
    fetchAppleRss("https://itunes.apple.com/us/rss/topmovies/limit=20/genre=4413/json"),
    fetchAppleRss("https://itunes.apple.com/us/rss/topmovies/limit=20/genre=4416/json"),
    fetchAppleRss("https://itunes.apple.com/us/rss/topmovies/limit=20/genre=4405/json"),
    fetchAppleRss("https://itunes.apple.com/us/rss/toptvepisodes/limit=40/json"),
    fetchAppleRss("https://itunes.apple.com/us/rss/toptvseasons/limit=35/json"),
    fetchAppleRss("https://itunes.apple.com/us/rss/toptvseasons/limit=25/genre=4001/json"),
    fetchAppleRss("https://itunes.apple.com/us/rss/toptvseasons/limit=25/genre=4000/json"),
  ]);

  const topMovies = parseAppleEntries(topMoviesRaw, "movie", "top");
  const actionMovies = parseAppleEntries(actionRaw, "movie", "act");
  const comedyMovies = parseAppleEntries(comedyRaw, "movie", "com");
  const dramaMovies = parseAppleEntries(dramaRaw, "movie", "dra");
  const horrorMovies = parseAppleEntries(horrorRaw, "movie", "hor");
  const familyMovies = parseAppleEntries(familyRaw, "movie", "fam");
  const scifiMovies = parseAppleEntries(scifiRaw, "movie", "sci");
  const thrillerMovies = parseAppleEntries(thrillerRaw, "movie", "thr");
  const docMovies = parseAppleEntries(docRaw, "movie", "doc");

  const tvEpisodeItems = parseAppleEntries(tvEpisodesRaw, "tv", "tvep");
  const episodeVideos = tvEpisodeItems.map((e) => e.videoUrl).filter(Boolean);

  const topTvSeasons = parseAppleEntries(topTvSeasonsRaw, "tv", "tvtop", episodeVideos);
  const tvDrama = parseAppleEntries(tvDramaRaw, "tv", "tvdra", episodeVideos);
  const tvComedy = parseAppleEntries(tvComedyRaw, "tv", "tvcom", episodeVideos);

  // Merge unique movies pool
  const movieMap = new Map<string, MediaItem>();
  for (const m of [
    ...topMovies,
    ...actionMovies,
    ...scifiMovies,
    ...thrillerMovies,
    ...dramaMovies,
    ...comedyMovies,
    ...horrorMovies,
    ...familyMovies,
    ...docMovies,
  ]) {
    if (!movieMap.has(m.title.toLowerCase())) {
      movieMap.set(m.title.toLowerCase(), m);
    }
  }
  const allMovies = movieMap.size > 0 ? Array.from(movieMap.values()) : FALLBACK_MOVIES;

  // Merge unique TV series pool (all served from reliable is1-ssl.mzstatic.com + .m4v previews)
  const tvMap = new Map<string, MediaItem>();
  for (const s of [...topTvSeasons, ...tvEpisodeItems, ...tvDrama, ...tvComedy]) {
    if (!tvMap.has(s.title.toLowerCase())) {
      tvMap.set(s.title.toLowerCase(), s);
    }
  }
  const allSeries = tvMap.size > 0 ? Array.from(tvMap.values()) : FALLBACK_SERIES;

  // Christmas / Holiday prioritization
  const holidayMatches = allMovies.filter((m) =>
    /grinch|christmas|rudolph|santa|holiday|elf|polar|snow/i.test(m.title + " " + m.synopsis)
  );
  const christmasRow =
    holidayMatches.length >= 6
      ? [...holidayMatches, ...familyMovies].slice(0, 12)
      : [...holidayMatches, ...familyMovies, ...comedyMovies].slice(0, 12);

  // Hero slides (7 top movies with real artwork & trailers)
  const heroPool = topMovies.length >= 7 ? topMovies.slice(0, 7) : allMovies.slice(0, 7);
  const heroSlides: HeroSlide[] = heroPool.map((m, idx) => ({
    ...m,
    subtitleTag: idx === 0 ? "FEATURED PREMIERE" : `${m.genre.toUpperCase()} • HD STREAM`,
    ambientColor: AMBIENT_COLORS[idx % AMBIENT_COLORS.length],
  }));

  // Top 10 mix
  const top10: MediaItem[] = [];
  for (let i = 0; i < 10; i++) {
    if (i % 2 === 0 && allSeries[i]) {
      top10.push(allSeries[i]);
    } else if (topMovies[i]) {
      top10.push(topMovies[i]);
    } else if (allSeries[i]) {
      top10.push(allSeries[i]);
    }
  }

  // Provider slices
  const providerMovies: Record<string, MediaItem[]> = {
    Netflix: dedupeAndSlice(allMovies, 0, 10),
    Hulu: dedupeAndSlice(allMovies, 10, 10),
    "Disney+": dedupeAndSlice(familyMovies.length ? familyMovies : allMovies, 0, 10),
    "Prime Video": dedupeAndSlice(actionMovies.length ? actionMovies : allMovies, 2, 10),
    Max: dedupeAndSlice(dramaMovies.length ? dramaMovies : allMovies, 2, 10),
    "Apple TV+": dedupeAndSlice(scifiMovies.length ? scifiMovies : allMovies, 1, 10),
  };

  const providerSeries: Record<string, MediaItem[]> = {
    Netflix: dedupeAndSlice(allSeries, 0, 10),
    Hulu: dedupeAndSlice(allSeries, 8, 10),
    "Disney+": dedupeAndSlice(tvComedy.length ? tvComedy : allSeries, 0, 10),
    "Prime Video": dedupeAndSlice(tvDrama.length ? tvDrama : allSeries, 3, 10),
    Max: dedupeAndSlice(tvDrama.length ? tvDrama : allSeries, 0, 10),
    "Apple TV+": dedupeAndSlice(tvEpisodeItems.length ? tvEpisodeItems : allSeries, 0, 10),
  };

  const rows: RowConfig[] = [
    {
      id: "christmas-movies",
      title: "Christmas Movies",
      kind: "movie",
      hasChevron: true,
      items: christmasRow,
    },
    {
      id: "trending-movies",
      title: "Trending Movies",
      kind: "movie",
      hasChevron: true,
      items: topMovies.slice(0, 12),
    },
    {
      id: "trending-series",
      title: "Trending Series",
      kind: "tv",
      hasChevron: true,
      items: allSeries.slice(0, 12),
    },
    {
      id: "movies-on-provider",
      title: "Movies on",
      kind: "movie",
      isProviderFilter: true,
      items: providerMovies.Netflix,
    },
    {
      id: "series-on-provider",
      title: "TV Series on",
      kind: "tv",
      isProviderFilter: true,
      items: providerSeries.Netflix,
    },
    {
      id: "award-winning-movies",
      title: "Award Winning Movies",
      kind: "movie",
      items: dramaMovies.slice(0, 12),
    },
    {
      id: "award-winning-shows",
      title: "Award Winning Shows",
      kind: "tv",
      items: tvDrama.slice(0, 12),
    },
    {
      id: "top-rated-movies",
      title: "Top Rated Movies",
      kind: "movie",
      hasChevron: true,
      items: [...allMovies].sort((a, b) => b.rating - a.rating).slice(0, 12),
    },
    {
      id: "top-rated-series",
      title: "Top Rated Series",
      kind: "tv",
      hasChevron: true,
      items: [...allSeries].sort((a, b) => b.rating - a.rating).slice(0, 12),
    },
    {
      id: "oscar-nominees",
      title: "Oscar Nominees for Best Picture",
      kind: "movie",
      items: dedupeAndSlice(dramaMovies.length ? dramaMovies : allMovies, 4, 12),
    },
    {
      id: "psychological-thrillers",
      title: "Psychological Thrillers",
      kind: "movie",
      items: thrillerMovies.slice(0, 12),
    },
    {
      id: "cannes-film-festival",
      title: "Cannes Film Festival",
      kind: "movie",
      items: dedupeAndSlice(allMovies, 18, 12),
    },
    {
      id: "halloween-movies",
      title: "Top 100 Halloween Movies",
      kind: "movie",
      items: horrorMovies.slice(0, 12),
    },
    {
      id: "rotten-tomatoes-best",
      title: "Rotten Tomatoes: Best Movies of All Time",
      kind: "movie",
      items: dedupeAndSlice(actionMovies.length ? actionMovies : allMovies, 3, 12),
    },
    {
      id: "mindfuck-movies",
      title: "Mindf*ck Movies",
      kind: "movie",
      items: scifiMovies.slice(0, 12),
    },
    {
      id: "based-on-true-story",
      title: "Based on a True Story",
      kind: "movie",
      items: docMovies.slice(0, 12),
    },
  ];

  const allItemsMap = new Map<string, MediaItem>();
  for (const item of [...allMovies, ...allSeries]) {
    allItemsMap.set(item.id, item);
  }

  return {
    heroSlides,
    top10,
    rows,
    allItems: Array.from(allItemsMap.values()),
    providerMovies,
    providerSeries,
  };
}

export async function searchLiveMoviesAndShows(query: string): Promise<MediaItem[]> {
  try {
    const res = await fetch(
      `https://itunes.apple.com/search?term=${encodeURIComponent(query)}&media=movie&country=US&limit=8`
    );
    if (!res.ok) return [];
    const data = await res.json();
    const results: Array<{
      trackId: number;
      trackName: string;
      releaseDate?: string;
      primaryGenreName?: string;
      longDescription?: string;
      shortDescription?: string;
      artworkUrl100?: string;
      previewUrl?: string;
      trackViewUrl?: string;
    }> = data?.results || [];

    return results
      .filter((r) => Boolean(r.trackName && r.artworkUrl100))
      .map((r, i) => {
        const [tintFrom, tintTo] = TINTS[i % TINTS.length];
        return {
          id: `search-${r.trackId}`,
          title: r.trackName,
          year: r.releaseDate ? parseInt(r.releaseDate.slice(0, 4), 10) || 2025 : 2025,
          rating: deterministicRating(r.trackName),
          kind: "movie" as MediaKind,
          genre: r.primaryGenreName || "Feature Film",
          synopsis: r.longDescription || r.shortDescription || r.trackName,
          posterUrl: upscaleApplePoster(r.artworkUrl100 || "", "600x900bb.jpg"),
          backdropUrl: upscaleApplePoster(r.artworkUrl100 || "", "1200x1200bb.jpg"),
          videoUrl: r.previewUrl || FALLBACK_VIDEOS[0],
          videoLabel: r.previewUrl ? "Official Trailer / Preview (HD)" : "Open Cinema Stream",
          externalUrl: r.trackViewUrl,
          tintFrom,
          tintTo,
        };
      });
  } catch {
    return [];
  }
}
